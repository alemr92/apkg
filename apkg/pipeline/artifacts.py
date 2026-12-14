"""Versioned intermediate pipeline artifacts (PIPE-08).

Historically the pipeline only persisted the final ``model.json`` (plus
rendered docs). PIPE-08 keeps the intermediate stage outputs as
*versioned artifacts* under ``<output_dir>/artifacts/``:

* ``manifest.json`` — artifact-set manifest: schema version, APKG
  version, generation time, per-stage entries with payload file,
  SHA-256, byte size, schema version of that stage, and the pipeline
  stage index that produced it.
* ``<stage>.json`` — the stage payload itself (detector, parser,
  analyzer entities, model blocks).

The manifest is the contract: consumers can tell which stage produced
what, with which schema, and whether the bytes changed (checksum)
without re-running the pipeline. Writes are atomic (tmp + replace)
and best-effort — a failure to write the manifest never breaks an
analysis that already produced a valid model.
"""

from __future__ import annotations

import hashlib
import json
import os
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ARTIFACTS_DIRNAME = "artifacts"
MANIFEST_FILENAME = "manifest.json"
ARTIFACT_SCHEMA_VERSION = "1.0"

# Pipeline stage index (matches _STAGE_KEYS in pipeline.py) per artifact.
STAGE_INDEX: dict[str, int] = {
    "detector": 3,
    "parser": 4,
    "analyzer": 5,
    "model": 6,
}

# Per-stage payload schema versions. Bump when the payload shape changes
# incompatibly; the manifest records which version each artifact used.
STAGE_SCHEMA_VERSIONS: dict[str, str] = {
    "detector": "1.0",
    "parser": "1.0",
    "analyzer": "1.0",
    "model": "1.0",
}


def _atomic_write_json(path: Path, payload: Any) -> str:
    """Write JSON atomically; return the SHA-256 of the written bytes."""
    text = json.dumps(payload, ensure_ascii=False, sort_keys=True, indent=2) + "\n"
    data = text.encode("utf-8")
    digest = hashlib.sha256(data).hexdigest()
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=str(path.parent))
    try:
        with os.fdopen(fd, "wb") as handle:
            handle.write(data)
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(tmp_name, path)
    except BaseException:
        try:
            os.unlink(tmp_name)
        except OSError:
            pass
        raise
    return digest


def write_stage_artifacts(
    output_dir: str | Path,
    *,
    apkg_version: str,
    stages: dict[str, Any],
    stage_timing: dict[str, Any] | None = None,
    resumed_stages: list[str] | None = None,
) -> dict[str, Any] | None:
    """Persist stage payloads + manifest under ``artifacts/``.

    ``stages`` maps stage name → JSON-serializable payload. Unknown
    stages are ignored. Returns the manifest dict, or ``None`` when
    nothing could be written (never raises into the pipeline).
    """
    try:
        return _write_stage_artifacts(
            Path(output_dir),
            apkg_version=apkg_version,
            stages=stages,
            stage_timing=stage_timing or {},
            resumed_stages=resumed_stages or [],
        )
    except Exception:  # pragma: no cover - artifacts must not break runs
        return None


def _write_stage_artifacts(
    output_dir: Path,
    *,
    apkg_version: str,
    stages: dict[str, Any],
    stage_timing: dict[str, Any],
    resumed_stages: list[str],
) -> dict[str, Any] | None:
    artifacts_dir = output_dir / ARTIFACTS_DIRNAME
    entries: list[dict[str, Any]] = []
    for stage in sorted(stages, key=lambda s: STAGE_INDEX.get(s, 99)):
        if stage not in STAGE_SCHEMA_VERSIONS:
            continue
        payload = stages[stage]
        try:
            json.dumps(payload)
        except (TypeError, ValueError):
            continue
        filename = f"{stage}.json"
        digest = _atomic_write_json(artifacts_dir / filename, payload)
        size = (artifacts_dir / filename).stat().st_size
        entries.append(
            {
                "stage": stage,
                "stage_index": STAGE_INDEX[stage],
                "schema_version": STAGE_SCHEMA_VERSIONS[stage],
                "file": filename,
                "sha256": digest,
                "size_bytes": size,
                "duration_seconds": stage_timing.get(stage),
                "resumed": stage in resumed_stages,
            }
        )
    if not entries:
        return None
    manifest: dict[str, Any] = {
        "schema_version": ARTIFACT_SCHEMA_VERSION,
        "apkg_version": apkg_version,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "artifacts": entries,
    }
    _atomic_write_json(artifacts_dir / MANIFEST_FILENAME, manifest)
    return manifest


def read_manifest(output_dir: str | Path) -> dict[str, Any] | None:
    """Read the artifact manifest when present and well-formed."""
    path = Path(output_dir) / ARTIFACTS_DIRNAME / MANIFEST_FILENAME
    if not path.is_file():
        return None
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return None
    return data if isinstance(data, dict) else None


def verify_artifacts(output_dir: str | Path) -> dict[str, Any]:
    """Check every manifest entry's payload checksum (PIPE-08 gate aid)."""
    manifest = read_manifest(output_dir)
    if manifest is None:
        return {"ok": False, "reason": "no manifest", "checked": 0, "mismatches": []}
    mismatches: list[str] = []
    checked = 0
    for entry in manifest.get("artifacts") or []:
        filename = str(entry.get("file") or "")
        expected = str(entry.get("sha256") or "")
        payload_path = Path(output_dir) / ARTIFACTS_DIRNAME / filename
        checked += 1
        if not payload_path.is_file():
            mismatches.append(filename)
            continue
        actual = hashlib.sha256(payload_path.read_bytes()).hexdigest()
        if actual != expected:
            mismatches.append(filename)
    return {"ok": not mismatches, "checked": checked, "mismatches": mismatches}
