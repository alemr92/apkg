"""Vulnerability scanning routes."""
from __future__ import annotations

from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict

from apkg.workspace import WorkspaceManager
from apkg.analysis.vuln_scanner import VulnScanner


router = APIRouter(tags=["vulnerabilities"])
_manager = WorkspaceManager()


class VulnScanRequest(BaseModel):
    scanner: str = "auto"  # "trivy", "osv", or "auto"


class VulnScanResponse(BaseModel):
    """Vulnerability scan result."""
    model_config = ConfigDict(extra="allow")


@router.post("/projects/{project_id}/vulnerabilities/scan", response_model=VulnScanResponse)
def scan_vulnerabilities(project_id: str, body: VulnScanRequest):
    """Scan project for known vulnerabilities."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(404, "Project not found")
    project_path = Path(project.path)
    scanner = VulnScanner()
    if body.scanner == "trivy":
        result = scanner.scan_trivy(project_path)
    elif body.scanner == "osv":
        result = scanner.scan_osv(project_path)
    else:
        result = scanner.scan(project_path)
    return result
