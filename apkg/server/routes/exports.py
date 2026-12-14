"""Export API routes — generate PDFs on demand."""

from __future__ import annotations

import hashlib
from typing import Literal

from fastapi import APIRouter, Header, HTTPException, Query
from fastapi.responses import FileResponse, Response
from pydantic import BaseModel, ConfigDict

from apkg.exporters.application_dossier_exporter import ApplicationDossierExporter
from apkg.exporters.csv_exporter import FindingsCSVExporter
from apkg.exporters.diff_report_exporter import DiffReportExporter
from apkg.exporters.evidence_bundle import EvidenceBundleExporter
from apkg.exporters.interactive_html_exporter import InteractiveHTMLExporter
from apkg.exporters.junit_exporter import JUnitExporter
from apkg.exporters.sarif_exporter import SARIFExporter
from apkg.exporters.sbom_exporter import SBOMExporter
from apkg.workspace import WorkspaceManager

router = APIRouter(tags=["exports"])
_manager = WorkspaceManager()


def _with_checksum(response: Response, payload: bytes | str) -> Response:
    """Attach the SHA-256 of the body so downloads can be verified (EXP-16)."""
    if isinstance(payload, str):
        payload = payload.encode("utf-8")
    response.headers["X-Checksum-Sha256"] = hashlib.sha256(payload).hexdigest()
    return response


class ExportRequest(BaseModel):
    """Request body for PDF export.

    The model is always loaded from the persisted workspace snapshot. Accepting
    a client-supplied model would let a caller inject arbitrary HTML into the
    optional Playwright renderer and would let the PDF diverge from the
    evidence stored for the analyzed project.

    ``lang`` selects the report language (EXP-02/02b): ``es``/``en`` are
    accepted (others are a 422). ``template``/``template_name`` (EXP-04)
    select an editable report template by inline data or builtin/file
    name; it only affects the onboarding ReportLab report (section
    selection + cover overrides) and is validated before generation.
    """

    model_config = ConfigDict(extra="forbid")

    type: Literal["audit", "onboarding", "technical"] = "onboarding"
    lang: str = "es"
    template: dict | None = None
    template_name: str | None = None


class ReportRecord(BaseModel):
    """Persisted metadata for a generated PDF report."""

    id: str
    project_id: str
    project_name: str | None = None
    report_type: str
    filename: str
    size_bytes: int = 0
    created_at: str


class ReportDeleteResponse(BaseModel):
    """Result of deleting a report history record."""

    status: str = "deleted"


class PublishGitHubRequest(BaseModel):
    """Publish the project's findings summary as a GitHub release (EXP-09)."""

    model_config = ConfigDict(extra="forbid")

    repo: str
    tag: str
    title: str | None = None
    dry_run: bool = True
    api_base: str = "https://api.github.com"
    upload_base: str = "https://uploads.github.com"
    attach_evidence: bool = False


class PublishConfluenceRequest(BaseModel):
    """Publish the project's Confluence Storage Format page (EXP-09)."""

    model_config = ConfigDict(extra="forbid")

    base_url: str
    space_key: str
    title: str | None = None
    dry_run: bool = True
    email: str | None = None


@router.post(
    "/projects/{project_id}/export",
    response_class=FileResponse,
    responses={
        200: {
            "description": "Generated PDF report",
            "content": {"application/pdf": {"schema": {"type": "string", "format": "binary"}}},
        }
    },
)
def export_pdf(
    project_id: str,
    body: ExportRequest,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
):
    """Generate a PDF report for a project.

    ``Idempotency-Key`` (API-07): a retry with the same key and payload
    returns the already-generated file without regenerating; the same key
    with a different payload is a 409.
    """
    from apkg.server.idempotency import fingerprint_payload, normalize_key

    try:
        idem_key = normalize_key(idempotency_key)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    idem_fingerprint = (
        fingerprint_payload(
            {
                "type": body.type,
                "lang": body.lang,
                "template": body.template,
                "template_name": body.template_name,
            }
        )
        if idem_key
        else None
    )
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    model = _manager.load_model(project_id)
    if not model:
        raise HTTPException(status_code=404, detail="No analysis available. Run analysis first.")

    # Generate PDF based on type
    exports_dir = _manager.get_workspace_path(project_id) / "exports"
    exports_dir.mkdir(parents=True, exist_ok=True)

    from apkg.exporters.report_locale import normalize_report_language, pdf_lang_metadata

    try:
        language = normalize_report_language(body.lang)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    # EXP-04: resolve/validate the template before any generation so a bad
    # template is a 422, never a silently-shortened report.
    resolved_template: dict | None = None
    if body.template is not None or body.template_name is not None:
        from apkg.exporters.report_template import ReportTemplateError, resolve_template

        try:
            resolved_template = resolve_template(
                body.template_name, inline=body.template
            )
        except ReportTemplateError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc

    filename = f"{body.type}_report.pdf"
    output_path = exports_dir / filename

    # API-07 replay: same key + same payload returns the existing file.
    if idem_key:
        prior = _manager.find_report_by_idempotency_key(project_id, idem_key)
        if prior is not None:
            if prior.get("idempotency_fingerprint") != idem_fingerprint:
                raise HTTPException(
                    status_code=409,
                    detail="Idempotency-Key already used with a different payload",
                )
            prior_path = exports_dir / str(prior.get("filename") or filename)
            if prior_path.is_file():
                payload = prior_path.read_bytes()
                return _with_checksum(
                    FileResponse(
                        path=str(prior_path),
                        filename=str(prior.get("filename") or filename),
                        media_type="application/pdf",
                        headers={"Content-Language": language},
                    ),
                    payload,
                )

    # PDF27-02: audit reports carry the real delta vs the project
    # baseline when one exists (WS-06); otherwise the exporter declares
    # absence instead of inventing a trend.
    if body.type == "audit":
        try:
            baseline = _manager.get_baseline_snapshot(project_id)
            if baseline is not None:
                current_snapshots = _manager.list_snapshots(project_id, limit=1)
                current = current_snapshots[0] if current_snapshots else None
                if current is not None and current.id != baseline.id:
                    model = {
                        **model,
                        "_baseline_trend": _manager.compare_snapshots(baseline, current),
                    }
        except Exception:  # noqa: BLE001 - trend is enrichment, never fatal
            pass

    try:
        pdf_bytes = pdf_lang_metadata(
            _generate_pdf(model, body.type, language, template=resolved_template),
            language,
        )
        output_path.write_bytes(pdf_bytes)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")

    _manager.add_report_record(
        project_id,
        body.type,
        filename,
        len(pdf_bytes),
        idempotency_key=idem_key,
        idempotency_fingerprint=idem_fingerprint,
    )

    return _with_checksum(
        FileResponse(
            path=str(output_path),
            filename=filename,
            media_type="application/pdf",
            headers={"Content-Language": language},
        ),
        pdf_bytes,
    )


@router.get("/reports", response_model=list[ReportRecord])
def list_reports(
    project_id: str | None = None,
    limit: int = Query(100, ge=1, le=1000),
    offset: int = Query(0, ge=0),
):
    """List persisted PDF report metadata, newest first (API-08)."""
    return _manager.list_reports(project_id=project_id, limit=limit, offset=offset)


@router.get(
    "/projects/{project_id}/export/sarif",
    response_class=Response,
    responses={
        200: {
            "description": "SARIF 2.1.0 report",
            "content": {"application/sarif+json": {"schema": {"type": "object"}}},
        }
    },
)
def export_sarif(project_id: str, baseline: bool = False):
    """Export findings as SARIF 2.1.0, optionally baseline-aware (EXP-05).

    With ``?baseline=true`` results carry ``baselineState`` (new/unchanged)
    against the project's baseline snapshot, and actively suppressed
    findings are emitted with SARIF ``suppressions`` instead of disappearing.
    Without a baseline snapshot the flag degrades to plain export (no
    ``baselineState``), never to invented states.
    """
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    model = _manager.load_model(project_id)
    if not model:
        raise HTTPException(status_code=404, detail="No analysis available. Run analysis first.")

    baseline_findings = None
    suppressions = None
    if baseline:
        from apkg.exporters.findings import collect_model_findings

        suppressions = _manager.list_suppressions(project_id)
        baseline_snapshot = _manager.get_baseline_snapshot(project_id)
        if baseline_snapshot is not None:
            baseline_model = _manager.load_snapshot_model(project_id, baseline_snapshot.id)
            if baseline_model:
                baseline_findings = collect_model_findings(baseline_model)

    payload = SARIFExporter().export(model, baseline_findings=baseline_findings, suppressions=suppressions)
    return _with_checksum(
        Response(
            content=payload,
            media_type="application/sarif+json",
            headers={"Content-Disposition": f'attachment; filename="{project_id}.sarif.json"'},
        ),
        payload,
    )


@router.get(
    "/projects/{project_id}/export/dossier",
    response_class=Response,
    responses={
        200: {
            "description": "Application architectural dossier",
            "content": {
                "text/markdown": {"schema": {"type": "string"}},
                "text/html": {"schema": {"type": "string"}},
            },
        }
    },
)
def export_application_dossier(
    project_id: str,
    app: str = "",
    format: Literal["markdown", "html"] = "markdown",
):
    """Export an architectural dossier filtered for a specific application or context."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    model = _manager.load_model(project_id)
    if not model:
        raise HTTPException(status_code=404, detail="No analysis available. Run analysis first.")

    exporter = ApplicationDossierExporter()
    app_label = app.strip() or project_id
    if format == "html":
        content = exporter.export_html(model, app_label)
        return _with_checksum(
            Response(
                content=content,
                media_type="text/html; charset=utf-8",
                headers={"Content-Disposition": f'attachment; filename="{app_label}-dossier.html"'},
            ),
            content,
        )
    content = exporter.export_markdown(model, app_label)
    return _with_checksum(
        Response(
            content=content,
            media_type="text/markdown; charset=utf-8",
            headers={"Content-Disposition": f'attachment; filename="{app_label}-dossier.md"'},
        ),
        content,
    )


@router.get(
    "/projects/{project_id}/export/html-interactive",
    response_class=Response,
    responses={
        200: {
            "description": "Standalone interactive HTML report",
            "content": {"text/html": {"schema": {"type": "string"}}},
        }
    },
)
def export_interactive_html(project_id: str):
    """Export a standalone interactive HTML report with dark/light toggle and live filter."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    model = _manager.load_model(project_id)
    if not model:
        raise HTTPException(status_code=404, detail="No analysis available. Run analysis first.")

    html = InteractiveHTMLExporter().export(model)
    return _with_checksum(
        Response(
            content=html,
            media_type="text/html; charset=utf-8",
            headers={"Content-Disposition": f'attachment; filename="{project_id}-interactive.html"'},
        ),
        html,
    )


@router.get(
    "/projects/{project_id}/export/findings.csv",
    response_class=Response,
    responses={
        200: {
            "description": "Findings exported as deterministic CSV",
            "content": {"text/csv": {"schema": {"type": "string"}}},
        }
    },
)
def export_findings_csv(project_id: str, bom: bool = False):
    """Export smells, vulnerabilities, dead code and duplication as CSV (RP-15).

    Column contract EXP-06 (append-only, see ``exporters.csv_exporter``);
    ``?bom=true`` prepends a UTF-8 BOM for Excel.
    """
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    model = _manager.load_model(project_id)
    if not model:
        raise HTTPException(status_code=404, detail="No analysis available. Run analysis first.")

    payload = FindingsCSVExporter(bom=bom).export(model)
    return _with_checksum(
        Response(
            content=payload,
            media_type="text/csv; charset=utf-8",
            headers={"Content-Disposition": f'attachment; filename="{project_id}-findings.csv"'},
        ),
        payload,
    )


@router.get(
    "/projects/{project_id}/export/junit.xml",
    response_class=Response,
    responses={
        200: {
            "description": "Findings exported as JUnit XML for CI test reporters",
            "content": {"application/xml": {"schema": {"type": "string"}}},
        }
    },
)
def export_findings_junit(project_id: str):
    """Export findings as JUnit XML; high/critical findings fail the build (EXP-07)."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    model = _manager.load_model(project_id)
    if not model:
        raise HTTPException(status_code=404, detail="No analysis available. Run analysis first.")

    payload = JUnitExporter().export(model)
    return _with_checksum(
        Response(
            content=payload,
            media_type="application/xml; charset=utf-8",
            headers={"Content-Disposition": f'attachment; filename="{project_id}-junit.xml"'},
        ),
        payload,
    )


@router.get(
    "/projects/{project_id}/export/sbom.cyclonedx.json",
    response_class=Response,
    responses={
        200: {
            "description": "CycloneDX SBOM built from the project's dependency lockfiles (AN-07)",
            "content": {"application/json": {"schema": {"type": "object"}}},
        }
    },
)
def export_project_sbom(project_id: str):
    """Export a CycloneDX 1.5 SBOM from the project's real lockfiles.

    Python pins come from ``requirements.lock``/``requirements.txt`` and
    npm packages from ``package-lock.json`` under the analyzed path.
    Licenses/suppliers are omitted — the lockfiles do not carry them and
    the SBOM never invents metadata. Output is deterministic.
    """
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    payload = SBOMExporter().export(project.path, project_name=project.name)
    return _with_checksum(
        Response(
            content=payload,
            media_type="application/json; charset=utf-8",
            headers={"Content-Disposition": f'attachment; filename="{project_id}-sbom.cyclonedx.json"'},
        ),
        payload,
    )


@router.get(
    "/projects/{project_id}/export/diff",
    response_class=Response,
    responses={
        200: {
            "description": "Snapshot diff report (Markdown or HTML)",
            "content": {
                "text/markdown": {"schema": {"type": "string"}},
                "text/html": {"schema": {"type": "string"}},
            },
        }
    },
)
def export_snapshot_diff(
    project_id: str,
    from_id: str,
    to_id: str,
    format: Literal["markdown", "html"] = "markdown",
):
    """Export the diff between two snapshots as a deliverable report (EXP-10).

    Composes the numeric snapshot comparison (score/metrics/API breaking
    changes) with the finding-level baseline diff (new vs carried, after
    suppressions) into one document.
    """
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    snap_a = _manager.get_snapshot(from_id)
    snap_b = _manager.get_snapshot(to_id)
    if not snap_a or not snap_b:
        raise HTTPException(status_code=404, detail="One or both snapshots not found")
    if snap_a.project_id != project_id or snap_b.project_id != project_id:
        raise HTTPException(status_code=404, detail="Snapshots must belong to the same project")

    comparison = _manager.compare_snapshots(snap_a, snap_b)

    # Finding-level diff of the "to" model against the "from" model.
    from apkg.analysis.suppressions import apply_suppressions, diff_against_baseline
    from apkg.exporters.findings import collect_model_findings

    baseline_diff = None
    model_a = _manager.load_snapshot_model(project_id, snap_a.id)
    model_b = _manager.load_snapshot_model(project_id, snap_b.id)
    if model_a is not None and model_b is not None:
        current = collect_model_findings(model_b)
        visible, suppressed = apply_suppressions(current, _manager.list_suppressions(project_id))
        baseline_diff = diff_against_baseline(visible, collect_model_findings(model_a))
        baseline_diff["suppressed_count"] = len(suppressed)

    exporter = DiffReportExporter()
    title = f"Snapshot diff — {project.name}"
    if format == "html":
        payload = exporter.export_html(comparison, baseline_diff=baseline_diff, title=title)
        return _with_checksum(
            Response(
                content=payload,
                media_type="text/html; charset=utf-8",
                headers={"Content-Disposition": f'attachment; filename="{project_id}-diff.html"'},
            ),
            payload,
        )
    payload = exporter.export_markdown(comparison, baseline_diff=baseline_diff, title=title)
    return _with_checksum(
        Response(
            content=payload,
            media_type="text/markdown; charset=utf-8",
            headers={"Content-Disposition": f'attachment; filename="{project_id}-diff.md"'},
        ),
        payload,
    )


@router.get(
    "/projects/{project_id}/export/evidence.zip",
    response_class=Response,
    responses={
        200: {
            "description": "Evidence bundle ZIP (model, CSV, SARIF, JUnit, SHA256SUMS)",
            "content": {"application/zip": {"schema": {"type": "string", "format": "binary"}}},
        }
    },
)
def export_evidence_bundle(project_id: str, baseline: bool = False):
    """Download model + findings formats as one verifiable ZIP (EXP-13).

    ``?baseline=true`` produces the same baseline-aware SARIF as
    ``/export/sarif?baseline=true`` inside the bundle.
    """
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    model = _manager.load_model(project_id)
    if not model:
        raise HTTPException(status_code=404, detail="No analysis available. Run analysis first.")

    baseline_findings = None
    suppressions = None
    if baseline:
        from apkg.exporters.findings import collect_model_findings

        suppressions = _manager.list_suppressions(project_id)
        baseline_snapshot = _manager.get_baseline_snapshot(project_id)
        if baseline_snapshot is not None:
            baseline_model = _manager.load_snapshot_model(project_id, baseline_snapshot.id)
            if baseline_model:
                baseline_findings = collect_model_findings(baseline_model)

    payload = EvidenceBundleExporter().build(
        model,
        project_id=project_id,
        baseline_findings=baseline_findings,
        suppressions=suppressions,
    )
    return _with_checksum(
        Response(
            content=payload,
            media_type="application/zip",
            headers={"Content-Disposition": f'attachment; filename="{project_id}-evidence.zip"'},
        ),
        payload,
    )


@router.get(
    "/projects/{project_id}/export/{report_type}",
    response_class=FileResponse,
    responses={
        200: {
            "description": "Generated PDF report",
            "content": {"application/pdf": {"schema": {"type": "string", "format": "binary"}}},
        }
    },
)
def download_report(
    project_id: str,
    report_type: Literal["audit", "onboarding", "technical"],
):
    """Download the last generated PDF without creating a new history entry."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    filename = f"{report_type}_report.pdf"
    output_path = _manager.get_workspace_path(project_id) / "exports" / filename
    if not output_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Report has not been generated yet.",
        )
    from apkg.exporters.report_locale import declared_pdf_language

    payload = output_path.read_bytes()
    language = declared_pdf_language(payload) or "es"
    return _with_checksum(
        FileResponse(
            path=str(output_path),
            filename=filename,
            media_type="application/pdf",
            headers={"Content-Language": language},
        ),
        payload,
    )


@router.delete("/reports/{report_id}", response_model=ReportDeleteResponse)
def delete_report(report_id: str):
    """Delete a report history record (the PDF file is left untouched)."""
    if not _manager.delete_report(report_id):
        raise HTTPException(status_code=404, detail="Report not found")
    return {"status": "deleted"}


def _generate_pdf(
    model: dict,
    report_type: str,
    language: str = "es",
    *,
    template: dict | None = None,
) -> bytes:
    """Generate PDF bytes for the given report type and language (EXP-02b).

    ``template`` (EXP-04) only affects the onboarding report; audit and
    technical ignore it (their section sets are fixed by their readers).
    """
    from apkg.exporters.report_locale import pdf_language_context

    with pdf_language_context(language):
        if report_type == "audit":
            from apkg.exporters.pdf_audit_report_exporter import PDFAuditReportExporter

            return PDFAuditReportExporter().export(model, language=language)
        elif report_type == "onboarding":
            from apkg.exporters.pdf_onboarding_report_exporter import PDFOnboardingReportExporter

            return PDFOnboardingReportExporter().export(
                model, language=language, template=template
            )
        elif report_type == "technical":
            from apkg.exporters.pdf_technical_report_exporter import PDFTechnicalReportExporter

            return PDFTechnicalReportExporter().export(model, language=language)
        else:
            raise ValueError(f"Unknown report type: {report_type}")


# ─── EXP-09: outbound publication (dry-run by default) ───────────────────
#
# Tokens arrive per-request via the ``X-APKG-Publish-Token`` header and are
# never persisted. ``dry_run`` defaults to True: the response carries the
# exact payload that would be sent. Publishing requires the token header
# plus a base URL that passes the SSRF guard (inside the publisher).


def _load_project_model_or_404(project_id: str) -> tuple[Any, str]:
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    model = _manager.load_model(project_id)
    if not model:
        raise HTTPException(status_code=404, detail="No analysis available. Run analysis first.")
    return model, project.name or project_id


@router.post("/projects/{project_id}/publish/github")
def publish_project_github(
    project_id: str,
    body: PublishGitHubRequest,
    publish_token: str | None = Header(default=None, alias="X-APKG-Publish-Token"),
):
    """Create a GitHub release from the project's evidence (EXP-09).

    Body is a deterministic Markdown summary of the findings. With
    ``attach_evidence=True`` (and a real publish) the evidence ZIP is
    uploaded to the fresh release as an asset.
    """
    from apkg.exporters.findings import collect_model_findings
    from apkg.publishers import publish_github_asset, publish_github_release

    model, project_name = _load_project_model_or_404(project_id)
    findings = collect_model_findings(model)
    by_severity: dict[str, int] = {}
    for finding in findings:
        key = str(finding.get("severity") or "unknown").lower()
        by_severity[key] = by_severity.get(key, 0) + 1
    lines = [
        f"## APKG report — {project_name}",
        "",
        f"- Findings: {len(findings)}",
    ]
    for severity in sorted(by_severity):
        lines.append(f"- {severity}: {by_severity[severity]}")
    release_body = "\n".join(lines) + "\n"

    try:
        result = publish_github_release(
            body.repo,
            tag=body.tag,
            name=body.title or f"APKG report {body.tag}",
            body=release_body,
            token=publish_token,
            dry_run=body.dry_run,
            api_base=body.api_base,
            upload_base=body.upload_base,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    if body.attach_evidence and not body.dry_run and result.get("published"):
        release = result.get("release") or {}
        release_id = release.get("id")
        if release_id is not None:
            bundle = EvidenceBundleExporter().export(model, project_id=project_id)
            asset = publish_github_asset(
                body.repo,
                release_id,
                "apkg-evidence.zip",
                bundle,
                token=publish_token,
                dry_run=False,
                upload_base=body.upload_base,
            )
            result["asset"] = asset
    return result


@router.post("/projects/{project_id}/publish/confluence")
def publish_project_confluence(
    project_id: str,
    body: PublishConfluenceRequest,
    publish_token: str | None = Header(default=None, alias="X-APKG-Publish-Token"),
):
    """Create a Confluence page from the Storage Format exporter (EXP-09)."""
    from apkg.exporters.confluence_exporter import ConfluenceExporter
    from apkg.publishers import publish_confluence_page

    model, project_name = _load_project_model_or_404(project_id)
    storage = ConfluenceExporter().export(model)
    try:
        return publish_confluence_page(
            body.base_url,
            space_key=body.space_key,
            title=body.title or f"APKG architecture — {project_name}",
            body_storage_format=storage,
            token=publish_token,
            email=body.email,
            dry_run=body.dry_run,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
