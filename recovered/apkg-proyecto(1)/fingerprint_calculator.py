from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass
from typing import Any


def _canonicalize(obj: Any) -> Any:
    """
    Convert obj into a canonical JSON-serializable structure:
    - dicts: keys sorted, values canonicalized
    - lists: canonicalize items then sort by their JSON representation
    """
    if obj is None or isinstance(obj, (str, int, float, bool)):
        return obj

    if isinstance(obj, dict):
        return {k: _canonicalize(obj[k]) for k in sorted(obj.keys())}

    if isinstance(obj, (list, tuple)):
        items = [_canonicalize(x) for x in obj]
        items.sort(key=lambda x: json.dumps(x, sort_keys=True, separators=(",", ":"), ensure_ascii=False))
        return items

    # Fallback: string representation
    return str(obj)


def _sha256_hex(payload: Any) -> str:
    canon = _canonicalize(payload)
    data = json.dumps(canon, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    return hashlib.sha256(data).hexdigest()


@dataclass(frozen=True, slots=True)
class FingerprintCalculator:
    """
    Compute reproducible SHA-256 fingerprints for APKG outputs.
    """

    def calculate(
        self,
        *,
        repo_files: list[str],
        entities: list[dict[str, Any]],
        endpoints: list[str],
    ) -> dict[str, str]:
        repo_fp = _sha256_hex({"files": repo_files})
        entities_fp = _sha256_hex({"entities": entities})
        endpoints_fp = _sha256_hex({"routes": endpoints})
        return {"repo_hash": repo_fp, "entities_hash": entities_fp, "endpoints_hash": endpoints_fp}

