"""Workspace backup/restore API (WS-07).

Delegates to the same checksummed helpers the CLI uses
(``export_workspace_backup`` / ``restore_workspace_backup``). Safety rules:

* download: streams the ZIP with ``X-Checksum-Sha256`` (like every export);
* restore: **never** targets the running workspace home — the destination
  must be an explicit, different directory (``?target=` or form field),
  and checksums inside the archive are verified before any file is
  written. Uploads are size-capped.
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

from apkg.server.hardening import export_workspace_backup, restore_workspace_backup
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
