"""Workspace backup/restore + portable import/export API (WS-07, WS-08).

Delegates to the same checksummed helpers the CLI uses
(``export_workspace_backup`` / ``restore_workspace_backup`` for the minimal
backup; ``export_workspace_bundle`` / ``import_workspace_bundle`` for the
portable bundle that also carries each project's on-disk model). Safety
rules:

* download: streams the ZIP with ``X-Checksum-Sha256`` (like every export);
* restore/import: **never** targets the running workspace home — the
  destination must be an explicit, different directory (``?target=` or form
  field), and checksums inside the archive are verified before any file
  is written. Uploads are size-capped.
"""

from __future__ import annotations

import hashlib
import io
import tempfile
import zipfile
from pathlib import Path

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import Response
from pydantic import BaseModel

from apkg.server.hardening import (
    export_workspace_backup,
    export_workspace_bundle,
    import_workspace_bundle,
    restore_workspace_backup,
)
from apkg.workspace import WorkspaceManager
from apkg.workspace.audit import record_event

router = APIRouter(tags=["backup"])
_manager = WorkspaceManager()

MAX_UPLOAD_BYTES = 256 * 1024 * 1024


class RestoreResponse(BaseModel):
    """Restore outcome."""

    restored: list[str]
    target: str
    archive_sha256: str


def _with_checksum(response: Response, payload: bytes) -> Response:
    response.headers["X-Checksum-Sha256"] = hashlib.sha256(payload).hexdigest()
    return response


@router.get(
    "/workspace/backup",
    response_class=Response,
    responses={
        200: {
            "description": "Checksummed workspace backup ZIP",
            "content": {"application/zip": {"schema": {"type": "string", "format": "binary"}}},
        }
    },
)
def download_workspace_backup():
    """Download a checksummed ZIP of the active workspace (projects.db + key)."""
    home = _manager.home
    if not (home / "projects.db").exists():
        raise HTTPException(status_code=404, detail="Workspace database not found")

    with tempfile.TemporaryDirectory(prefix="apkg-backup-") as tmp:
        dest = Path(tmp) / "apkg-backup.zip"
        result = export_workspace_backup(home, dest)
        payload = dest.read_bytes()

    record_event("workspace.backup.downloaded", home=home)
    return _with_checksum(
        Response(
            content=payload,
            media_type="application/zip",
            headers={
                "Content-Disposition": 'attachment; filename="apkg-backup.zip"',
                "X-Backup-Sha256": result["archive_sha256"],
            },
        ),
        payload,
    )


@router.post("/workspace/restore", response_model=RestoreResponse)
async def restore_workspace(
    archive: UploadFile = File(...),
    target: str = Form(..., description="Destination APKG home (must differ from the active home)"),
):
    """Restore a backup ZIP into ``target`` after SHA-256 verification.

    Refuses to overwrite the running workspace: point ``target`` at a new
    directory, then restart/point APKG_HOME at it.
    """
    target_path = Path(target).expanduser().resolve()
    active_home = _manager.home.resolve()
    if target_path == active_home:
        raise HTTPException(
            status_code=409,
            detail=(
                "Refusing to restore over the active workspace. "
                "Choose a different target directory, then restart APKG with APKG_HOME=<target>."
            ),
        )

    data = await archive.read()
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Backup archive exceeds the size limit")
    if not zipfile.is_zipfile(io.BytesIO(data)):
        raise HTTPException(status_code=422, detail="Uploaded file is not a ZIP archive")

    archive_sha256 = hashlib.sha256(data).hexdigest()
    with tempfile.TemporaryDirectory(prefix="apkg-restore-") as tmp:
        archive_path = Path(tmp) / "backup.zip"
        archive_path.write_bytes(data)
        try:
            result = restore_workspace_backup(archive_path, target_path)
        except ValueError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc
        except zipfile.BadZipFile as exc:
            raise HTTPException(status_code=422, detail=f"Invalid backup archive: {exc}") from exc

    record_event(
        "workspace.restore.completed",
        detail=f"target={target_path} restored={','.join(result['restored'])}",
        home=active_home,
    )
    return {
        "restored": result["restored"],
        "target": result["target"],
        "archive_sha256": archive_sha256,
    }


class ImportResponse(BaseModel):
    """Portable bundle import outcome (WS-08)."""

    restored: list[str]
    target: str
    archive_sha256: str
    projects: int
    apkg_version: str | None = None
    schema_version: int | None = None


@router.get(
    "/workspace/export",
    response_class=Response,
    responses={
        200: {
            "description": "Portable checksummed workspace bundle ZIP (WS-08)",
            "content": {"application/zip": {"schema": {"type": "string", "format": "binary"}}},
        }
    },
)
def download_workspace_bundle():
    """Download the portable bundle: DB + key + per-project model payloads.

    Unlike the minimal backup, the bundle includes each project's
    ``model.json``/``summary.json``/``metadata.json`` so the target opens
    with analysis data intact. Regenerable artifacts (PDFs, parse caches)
    are excluded and named in ``manifest.json``.
    """
    home = _manager.home
    if not (home / "projects.db").exists():
        raise HTTPException(status_code=404, detail="Workspace database not found")

    with tempfile.TemporaryDirectory(prefix="apkg-bundle-") as tmp:
        dest = Path(tmp) / "apkg-workspace-bundle.zip"
        result = export_workspace_bundle(home, dest)
        payload = dest.read_bytes()

    record_event("workspace.bundle.exported", home=home)
    return _with_checksum(
        Response(
            content=payload,
            media_type="application/zip",
            headers={
                "Content-Disposition": 'attachment; filename="apkg-workspace-bundle.zip"',
                "X-Backup-Sha256": result["archive_sha256"],
                "X-Workspace-Projects": str(result["projects"]),
            },
        ),
        payload,
    )


@router.post("/workspace/import", response_model=ImportResponse)
async def import_workspace(
    archive: UploadFile = File(...),
    target: str = Form(..., description="Destination APKG home (must differ from the active home)"),
):
    """Import a portable WS-08 bundle into ``target`` after verification.

    Same safety contract as restore: refuses the active home (409),
    size-capped upload (413), non-ZIP or checksum/format failures are
    422 and nothing is written before verification passes.
    """
    target_path = Path(target).expanduser().resolve()
    active_home = _manager.home.resolve()
    if target_path == active_home:
        raise HTTPException(
            status_code=409,
            detail=(
                "Refusing to import over the active workspace. "
                "Choose a different target directory, then restart APKG with APKG_HOME=<target>."
            ),
        )

    data = await archive.read()
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Bundle archive exceeds the size limit")
    if not zipfile.is_zipfile(io.BytesIO(data)):
        raise HTTPException(status_code=422, detail="Uploaded file is not a ZIP archive")

    archive_sha256 = hashlib.sha256(data).hexdigest()
    with tempfile.TemporaryDirectory(prefix="apkg-import-") as tmp:
        archive_path = Path(tmp) / "bundle.zip"
        archive_path.write_bytes(data)
        try:
            result = import_workspace_bundle(archive_path, target_path)
        except ValueError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc
        except zipfile.BadZipFile as exc:
            raise HTTPException(status_code=422, detail=f"Invalid bundle archive: {exc}") from exc

    manifest = result.get("manifest") or {}
    record_event(
        "workspace.bundle.imported",
        detail=f"target={target_path} restored={len(result['restored'])} projects={len(manifest.get('project_ids') or [])}",
        home=active_home,
    )
    return {
        "restored": result["restored"],
        "target": result["target"],
        "archive_sha256": archive_sha256,
        "projects": len(manifest.get("project_ids") or []),
        "apkg_version": manifest.get("apkg_version"),
        "schema_version": manifest.get("schema_version"),
    }
