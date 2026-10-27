"""Optional filesystem allowlist for API paths.

The default single-user deployment accepts any local directory. When
``APKG_ALLOWED_ROOTS`` is set, project registration and Git endpoints only
accept paths inside one of the configured roots. This keeps an exposed API
from being able to read or analyze arbitrary files on the host.
"""
from __future__ import annotations

import os
import re
from pathlib import Path

from fastapi import HTTPException


def allowed_roots() -> list[Path]:
    """Return the configured roots, or an empty list when unrestricted."""
    raw = os.environ.get("APKG_ALLOWED_ROOTS", "").strip()
    if not raw:
        return []
    return [
        Path(part.strip()).expanduser().resolve()
        for part in re.split(r"[;,]", raw)
        if part.strip()
    ]


def ensure_path_allowed(raw_path: str) -> Path:
    """Resolve a user-supplied path and enforce ``APKG_ALLOWED_ROOTS``."""
    path = Path(raw_path).expanduser().resolve()
    roots = allowed_roots()
    if roots and not any(path == root or root in path.parents for root in roots):
        raise HTTPException(
            status_code=403,
            detail="Path is outside APKG_ALLOWED_ROOTS",
        )
    return path
