"""Export API routes — generate PDFs on demand."""
from __future__ import annotations

from pathlib import Path
from typing import Literal

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel

from apkg.workspace import WorkspaceManager
from typing import Any, Optional

router = APIRouter(tags=["exports"])
_manager = WorkspaceManager()


class ExportRequest(BaseModel):
    """Request body for PDF export."""
    type: Literal["audit", "onboarding", "technical"] = "onboarding"
    model: Optional[dict[str, Any]] = None


@router.post("/projects/{project_id}/export")
def export_pdf(project_id: str, body: ExportRequest):
    """Generate a PDF report for a project."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Use model from request if provided, otherwise load from workspace
    model = body.model or _manager.load_model(project_id)
    if not model:
        raise HTTPException(status_code=404, detail="No analysis available. Run analysis first.")

    # Generate PDF based on type
    exports_dir = _manager.get_workspace_path(project_id) / "exports"
    exports_dir.mkdir(parents=True, exist_ok=True)

    filename = f"{body.type}_report.pdf"
    output_path = exports_dir / filename

    try:
        pdf_bytes = _generate_pdf(model, body.type)
        output_path.write_bytes(pdf_bytes)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")

    return FileResponse(
        path=str(output_path),
        filename=filename,
        media_type="application/pdf",
    )


def _generate_pdf(model: dict, report_type: str) -> bytes:
    """Generate PDF bytes for the given report type."""
    if report_type == "audit":
        from apkg.exporters.pdf_audit_report_exporter import PDFAuditReportExporter
        return PDFAuditReportExporter().export(model)
    elif report_type == "onboarding":
        from apkg.exporters.pdf_onboarding_report_exporter import PDFOnboardingReportExporter
        return PDFOnboardingReportExporter().export(model)
    elif report_type == "technical":
        from apkg.exporters.pdf_technical_report_exporter import PDFTechnicalReportExporter
        return PDFTechnicalReportExporter().export(model)
    else:
        raise ValueError(f"Unknown report type: {report_type}")
