"""CycloneDX SBOM exporter (AN-07 / EXP-08 / SEC-10).

Builds a CycloneDX 1.5 JSON bill of materials from the dependency
lockfiles that actually exist in the analyzed tree:

* Python — ``requirements.lock`` (pip-compile pins with hashes) or
  ``requirements.txt`` when no lock is present. Versions and SHA-256
  hashes come from those files; licenses are *not* invented.
* npm — ``package-lock.json`` (lockfileVersion 3): every resolved
  package under ``packages`` becomes a component.

What the lockfiles do not contain (licenses, suppliers, authors) is
omitted rather than fabricated — a SBOM that invents metadata is worse
than one that honestly lacks it. Deterministic output: components are
sorted, no timestamps are embedded, and repeated exports of the same
tree are byte-identical.
"""

from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path
from typing import Any

CYCLONEDX_SPEC_VERSION = "1.5"

_PIN_RE = re.compile(r"^([A-Za-z0-9_.-]+)==([^\s;\\]+)")
_HASH_RE = re.compile(r"--hash=sha256:([0-9a-f]{64})")
_NPM_SPEC_RE = re.compile(r"^node_modules/(.+)$")


def _parse_requirements(path: Path) -> list[dict[str, Any]]:
    """Parse ``name==version`` pins (with trailing hash lines) from a lock."""
    components: list[dict[str, Any]] = []
    current: dict[str, Any] | None = None
    for raw_line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        line = raw_line.strip()
        pin = _PIN_RE.match(line)
        if pin:
            if current is not None:
                components.append(current)
            current = {
                "name": pin.group(1),
                "version": pin.group(2).rstrip("\\"),
                "hashes": [],
            }
            continue
        hash_match = _HASH_RE.search(line)
        if hash_match and current is not None:
            current["hashes"].append(hash_match.group(1))
    if current is not None:
        components.append(current)
    return components


def _python_components(root: Path) -> tuple[list[dict[str, Any]], str | None]:
    for candidate in ("requirements.lock", "requirements.txt"):
        lock = root / candidate
        if lock.is_file():
            return _parse_requirements(lock), candidate
    return [], None


def _npm_components_from_lock(lock: Path) -> list[dict[str, Any]]:
    try:
        data = json.loads(lock.read_text(encoding="utf-8", errors="replace"))
    except (ValueError, OSError):
        return []
    components: list[dict[str, Any]] = []
    packages = data.get("packages") or {}
    for path_key, meta in packages.items():
        if not _NPM_SPEC_RE.match(path_key or "") or not isinstance(meta, dict):
            continue
        # Nested installs (pkg/node_modules/dep) resolve to the innermost
        # package name; the outer path is not part of the identity.
        name = (path_key or "").rsplit("node_modules/", 1)[-1]
        version = str(meta.get("version") or "")
        if not name or not version:
            continue
        component: dict[str, Any] = {
            "name": name,
            "version": version,
            "scope": "required" if not meta.get("dev") else "optional",
        }
        integrity = str(meta.get("integrity") or "")
        if integrity.startswith("sha512-"):
            component["hashes"] = [{"alg": "SHA-512", "content": integrity.removeprefix("sha512-")}]
        components.append(component)
    return components


def _npm_components(root: Path) -> tuple[list[dict[str, Any]], str | None]:
    # The dashboard lives in dashboard-ui/ in this repo; probe both the
    # analyzed root and that conventional subdir (never a recursive scan).
    # An empty stub lock at the root must not shadow the real one, so the
    # candidate with the most resolved packages wins (ties: root first).
    candidates = [root / "package-lock.json", root / "dashboard-ui" / "package-lock.json"]
    best: tuple[list[dict[str, Any]], str | None] = ([], None)
    for lock in candidates:
        if not lock.is_file():
            continue
        parsed = _npm_components_from_lock(lock)
        label = lock.relative_to(root).as_posix() if lock.is_relative_to(root) else lock.name
        if len(parsed) > len(best[0]):
            best = (parsed, label)
    if best[1] is None:
        existing = [c for c in candidates if c.is_file()]
        if existing:
            first = existing[0]
            label = first.relative_to(root).as_posix() if first.is_relative_to(root) else first.name
            return [], label
        return [], None
    return best


def _pypi_component(raw: dict[str, Any]) -> dict[str, Any]:
    component: dict[str, Any] = {
        "type": "library",
        "bom-ref": f"pkg:pypi/{raw['name'].lower()}@{raw['version']}",
        "name": raw["name"],
        "version": raw["version"],
        "purl": f"pkg:pypi/{raw['name'].lower()}@{raw['version']}",
    }
    hashes = raw.get("hashes") or []
    if hashes:
        component["hashes"] = [{"alg": "SHA-256", "content": digest} for digest in hashes]
    return component


def _npm_component(raw: dict[str, Any]) -> dict[str, Any]:
    # Scoped names (@scope/name) need URL-escaping in the purl namespace.
    name = raw["name"]
    if name.startswith("@") and "/" in name:
        scope, _, rest = name[1:].partition("/")
        purl_name = f"%40{scope}/{rest}"
    else:
        purl_name = name
    purl = f"pkg:npm/{purl_name}@{raw['version']}"
    component: dict[str, Any] = {
        "type": "library",
        "bom-ref": purl,
        "name": name,
        "version": raw["version"],
        "purl": purl,
        "scope": raw.get("scope", "required"),
    }
    if raw.get("hashes"):
        component["hashes"] = raw["hashes"]
    return component


def build_sbom(root: Path, *, project_name: str = "apkg") -> dict[str, Any]:
    """Build the CycloneDX document for the tree at ``root`` (deterministic)."""
    root = Path(root)
    python_raw, python_source = _python_components(root)
    npm_raw, npm_source = _npm_components(root)

    components = [_pypi_component(c) for c in python_raw]
    components += [_npm_component(c) for c in npm_raw]
    components.sort(key=lambda c: (c["purl"], c["version"]))

    sources = [s for s in (python_source, npm_source) if s]
    digest = hashlib.sha256(json.dumps(sources, sort_keys=True).encode("utf-8")).hexdigest()
    return {
        "bomFormat": "CycloneDX",
        "specVersion": CYCLONEDX_SPEC_VERSION,
        "serialNumber": f"urn:uuid:{digest[:8]}-{digest[8:12]}-{digest[12:16]}-{digest[16:20]}-{digest[20:32]}",
        "version": 1,
        "metadata": {
            "component": {
                "type": "application",
                "bom-ref": f"pkg:generic/{project_name}@1",
                "name": project_name,
            },
            "properties": [
                {"name": "apkg:sbom-sources", "value": ",".join(sources) or "none"},
                {"name": "apkg:python-components", "value": str(len(python_raw))},
                {"name": "apkg:npm-components", "value": str(len(npm_raw))},
            ],
        },
        "components": components,
    }


class SBOMExporter:
    """Export a CycloneDX SBOM for an analyzed project path."""

    def export(self, project_path: str | Path, *, project_name: str = "") -> bytes:
        root = Path(project_path)
        name = project_name or root.name or "apkg"
        document = build_sbom(root, project_name=name)
        return (json.dumps(document, indent=2, sort_keys=False) + "\n").encode("utf-8")
