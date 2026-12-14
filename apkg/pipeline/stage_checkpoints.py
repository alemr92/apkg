"""Per-stage checkpoints for resumable pipeline runs (PIPE-03).

Each completed pipeline stage can persist its output under
``<output_dir>/stage_checkpoints/<stage>.json`` together with a signature
of the inputs it consumed (repo file signatures + stage parameters). On
a later run with the same ``output_dir`` — e.g. a worker retry after a
transient failure (PIPE-14) or a restart (PIPE-01) — a stage whose
checkpoint signature still matches the current repo state is reused
verbatim instead of being recomputed, and the run resumes at the first
stage without a valid checkpoint.

Safety rules:

* A checkpoint is only trusted when its stored repo signature equals the
  signature computed from the *current* scanned files. Any file change
  invalidates every checkpoint (conservative, deterministic).
* Checkpoints are JSON-serializable payloads only; non-serializable
  outputs are skipped (the stage simply recomputes).
* Writes are atomic (tmp + replace), matching the workspace helpers.
* ``enable_stage_checkpoints=False`` (or no ``output_dir``) disables the
  feature entirely — the historic behavior is unchanged.
"""

from __future__ import annotations

import hashlib
import json
import os
import tempfile
from pathlib import Path
from typing import Any

CHECKPOINT_DIRNAME = "stage_checkpoints"
CHECKPOINT_SCHEMA = "1.0"


def repo_signature(files: list[Path]) -> str:
    """Deterministic signature over (path, size, sha256[:16]) of ``files``."""
    digest = hashlib.sha256()
    for path in files:
        try:
            data = path.read_bytes()
        except OSError:
            data = b""
        digest.update(str(path).encode("utf-8", "surrogatepass"))
        digest.update(b"\0")
        digest.update(len(data).to_bytes(8, "big"))
        digest.update(hashlib.sha256(data).digest()[:16])
    return digest.hexdigest()


class StageCheckpointStore:
    """JSON checkpoint files for pipeline stages under one output dir."""

    def __init__(self, output_dir: str | Path) -> None:
        self._dir = Path(output_dir) / CHECKPOINT_DIRNAME

    @property
    def directory(self) -> Path:
        return self._dir

    def _path(self, stage: str) -> Path:
        safe = "".join(c if c.isalnum() or c in "-_" else "_" for c in stage)
        return self._dir / f"{safe}.json"

    def save(self, stage: str, payload: Any, signature: str) -> bool:
        """Persist ``payload`` for ``stage``; False when not serializable."""
        try:
            text = json.dumps(
                {
                    "schema_version": CHECKPOINT_SCHEMA,
                    "stage": stage,
                    "signature": signature,
                    "payload": payload,
                },
                ensure_ascii=False,
                sort_keys=True,
            )
        except (TypeError, ValueError):
            return False
        try:
            self._dir.mkdir(parents=True, exist_ok=True)
            fd, tmp_name = tempfile.mkstemp(
                prefix=f".{stage}.", suffix=".tmp", dir=str(self._dir)
            )
            with os.fdopen(fd, "w", encoding="utf-8", newline="") as handle:
                handle.write(text)
                handle.flush()
                os.fsync(handle.fileno())
            os.replace(tmp_name, self._path(stage))
        except OSError:
            return False
        return True

    def load(self, stage: str, signature: str) -> Any | None:
        """Return the checkpoint payload when its signature still matches."""
        path = self._path(stage)
        if not path.is_file():
            return None
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            return None
        if not isinstance(data, dict):
            return None
        if data.get("schema_version") != CHECKPOINT_SCHEMA:
            return None
        if data.get("signature") != signature:
            return None
        return data.get("payload")

    def clear(self) -> None:
        """Remove all checkpoints (used when a run completes cleanly)."""
        try:
            for path in self._dir.glob("*.json"):
                path.unlink()
        except OSError:
            pass
