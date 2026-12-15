"""Project management API routes."""

from __future__ import annotations

import hashlib
from pathlib import Path
from typing import Any

from fastapi import APIRouter, HTTPException, Query, Request, Response
from pydantic import BaseModel, ConfigDict, Field, field_validator

import re
import subprocess
from urllib.parse import urlparse

from apkg.workspace import WorkspaceManager
from apkg.workspace.audit import record_event
from ..pagination import apply_list_query
from ..path_policy import ensure_path_allowed
from ..ssrf import validate_outbound_url

router = APIRouter(tags=["projects"])
_manager = WorkspaceManager()


class SuppressionCreate(BaseModel):
    """Accept a finding with a reason and optional expiry (AN-15)."""

    finding_id: str = Field(min_length=1, max_length=512)
    reason: str = Field(min_length=1, max_length=2000)
    expires_at: str | None = None


class SuppressionResponse(BaseModel):
    """A persisted finding suppression."""

    id: str
    project_id: str
    finding_id: str
    reason: str
    expires_at: str | None = None
    created_at: str
    active: bool


class BaselineDiffResponse(BaseModel):
    """Findings diffed against the project baseline snapshot (AN-16)."""

    baseline_snapshot_id: str | None = None
    baseline_branch: str | None = None
    baseline_count: int = 0
    current_count: int = 0
    new_count: int = 0
    carried_count: int = 0
    suppressed_count: int = 0
    new_findings: list[dict[str, Any]]


class ProjectCreate(BaseModel):
    """Request body for creating a project."""

    model_config = {"json_schema_extra": {"example": {"name": "spring-rest-full", "path": "/repos/spring-rest-full"}}}

    # QA fix: empty strings used to register a nameless project pointed
    # at the server cwd (Path("").resolve()). Require non-blank values.
    name: str = Field(min_length=1, max_length=120)
    path: str = Field(min_length=1, max_length=4096)

    @field_validator("name", "path")
    @classmethod
    def _not_blank(cls, value: str) -> str:
        cleaned = (value or "").strip()
        if not cleaned:
            raise ValueError("must not be blank")
        return cleaned


class ProjectUpdate(BaseModel):
    """Request body for updating a project's metadata."""

    name: str = Field(min_length=1, max_length=120)


class ProjectImportUrlRequest(BaseModel):
    """Clone an HTTPS git repository into the workspace and register it."""

    model_config = ConfigDict(extra="forbid")

    url: str = Field(min_length=8, max_length=2048)
    name: str | None = Field(default=None, max_length=120)
    depth: int = Field(default=1, ge=1, le=50)


class BulkAnalyzeRequest(BaseModel):
    """Queue analysis for several projects in one call."""

    model_config = ConfigDict(extra="forbid")

    project_ids: list[str] = Field(min_length=1, max_length=100)


class ProjectResponse(BaseModel):
    """Response for a single project."""

    model_config = {
        "json_schema_extra": {
            "example": {
                "id": "a1b2c3d4",
                "name": "spring-rest-full",
                "path": "/repos/spring-rest-full",
                "score": 82.0,
                "grade": "B",
                "classes_count": 37,
                "endpoints_count": 14,
                "smells_count": 3,
                "last_analysis_at": "2026-12-12T10:00:00+00:00",
                "created_at": "2026-12-12T09:00:00+00:00",
                "updated_at": "2026-12-12T10:00:00+00:00",
                "has_model": True,
            }
        }
    }

    id: str
    name: str
    path: str
    score: float | None = None
    grade: str | None = None
    classes_count: int = 0
    endpoints_count: int = 0
    smells_count: int = 0
    last_analysis_at: str | None = None
    created_at: str
    updated_at: str
    has_model: bool = False
    keep_snapshots: int = 0
    max_snapshot_mb: int = 0
    language: str | None = None
    tags: list[str] = []

    model_config = ConfigDict(extra="allow")


class PortfolioTrend(BaseModel):
    """Delta between the two most recent snapshots of a project."""

    from_analyzed_at: str
    to_analyzed_at: str
    score_delta: float | None = None
    smells_delta: int | None = None
    classes_delta: int | None = None
    endpoints_delta: int | None = None


class PortfolioProject(BaseModel):
    """Latest real metrics for a project plus its snapshot trend."""

    id: str
    name: str
    path: str
    score: float | None = None
    grade: str | None = None
    classes_count: int = 0
    endpoints_count: int = 0
    smells_count: int = 0
    last_analysis_at: str | None = None
    snapshot_count: int = 0
    has_model: bool = False
    trend: PortfolioTrend | None = None


class PortfolioTotals(BaseModel):
    """Aggregated real metrics across the registered projects."""

    projects: int = 0
    analyzed_projects: int = 0
    snapshots: int = 0
    score_average: float | None = None
    classes: int = 0
    endpoints: int = 0
    smells: int = 0


class PortfolioResponse(BaseModel):
    """Portfolio overview used by the cross-project comparison page."""

    projects: list[PortfolioProject]
    totals: PortfolioTotals


class RetentionUpdate(BaseModel):
    """Snapshot retention policy: 0 keeps unlimited (count and/or size, WS-05)."""

    keep_snapshots: int = Field(ge=0, le=100000)
    max_snapshot_mb: int | None = Field(default=None, ge=0, le=102400)


class PruneRequest(BaseModel):
    """Optional override for a manual prune."""

    keep: int | None = Field(default=None, ge=0, le=100000)


class DeleteStatusResponse(BaseModel):
    """Generic deletion status response."""

    status: str = "deleted"


class HistoryEntryResponse(BaseModel):
    """Single analysis history entry."""

    model_config = ConfigDict(extra="allow")

    timestamp: str | None = None
    score: float | None = None
    grade: str | None = None
    classes_count: int = 0
    endpoints_count: int = 0
    duration_seconds: float | None = None


class TimelineEntryResponse(BaseModel):
    """Snapshot timeline entry."""

    model_config = ConfigDict(extra="allow")

    analyzed_at: str
    score: float | None = None
    grade: str | None = None
    classes_count: int = 0
    endpoints_count: int = 0
    smells_count: int = 0
    complexity_score: float | None = None
    coupling_score: float | None = None
    maintainability_score: float | None = None
    cohesion_score: float | None = None
    layers: dict[str, Any] | None = None


class SnapshotResponse(BaseModel):
    """Persisted workspace snapshot."""

    model_config = ConfigDict(extra="allow")

    id: str
    project_id: str
    analyzed_at: str
    score: float | None = None
    grade: str | None = None
    classes_count: int = 0
    endpoints_count: int = 0
    smells_count: int = 0
    entities_count: int = 0
    relations_count: int = 0
    cycles_count: int = 0
    hotspots_count: int = 0
    is_baseline: bool = False


class SnapshotDelta(BaseModel):
    """Numeric delta between two snapshots."""

    model_config = ConfigDict(extra="allow")

    delta: float
    trend: str
    pct_change: float | None = None


class SnapshotRef(BaseModel):
    """Snapshot reference in a comparison response."""

    id: str
    analyzed_at: str


class SnapshotCompareResponse(BaseModel):
    """Comparison diff between two snapshots."""

    model_config = ConfigDict(extra="allow")

    score: SnapshotDelta
    classes_count: SnapshotDelta
    endpoints_count: SnapshotDelta
    smells_count: SnapshotDelta
    entities_count: SnapshotDelta
    relations_count: SnapshotDelta
    cycles_count: SnapshotDelta
    hotspots_count: SnapshotDelta
    dimensions: dict[str, SnapshotDelta]
    # AN-10 endpoint breaking classification; null for legacy snapshots.
    api_changes: dict[str, Any] | None = None
    # WS-04 semantic finding diff (new/resolved/carried grouped); null legacy.
    findings_diff: dict[str, Any] | None = None


class PruneResponse(BaseModel):
    """Result of pruning old snapshots."""

    deleted: int
    remaining: int
    keep: int


class SourceSnippetResponse(BaseModel):
    """Bounded source code snippet."""

    path: str
    start_line: int
    end_line: int
    total_lines: int
    lines: list[str]


class DirectoryEntry(BaseModel):
    """Directory entry returned by filesystem browser."""

    name: str
    path: str
    is_repo: bool = False


class BrowseFilesystemResponse(BaseModel):
    """Filesystem directory listing."""

    current_path: str
    parent_path: str | None = None
    directories: list[DirectoryEntry]


@router.get("/projects", response_model=list[ProjectResponse])
def list_projects(
    limit: int = Query(100, ge=1, le=1000),
    offset: int = Query(0, ge=0),
    sort: str | None = Query(None),
    q: str | None = Query(None),
    tag: str | None = Query(None, description="Only projects carrying this tag (WS-02)"),
):
    """List registered projects with pagination, sorting, search and tag filter."""
    projects = _manager.list_projects(tag=tag)
    result = []
    for p in projects:
        has_model = _manager.get_model_path(p.id).exists()
        result.append(
            ProjectResponse(
                **p.to_dict(),
                has_model=has_model,
            )
        )
    return apply_list_query(
        result,
        limit=limit,
        offset=offset,
        sort=sort,
        q=q,
        search_fields=("name", "path", "id", "language"),
    )


class ProjectTagsUpdate(BaseModel):
    """Replace a project's full tag set (WS-02)."""

    tags: list[str] = Field(default_factory=list, max_length=50)


class ProjectTagCreate(BaseModel):
    """Add one tag to a project (WS-02)."""

    tag: str = Field(min_length=1, max_length=80)


class SearchHitResponse(BaseModel):
    """One full-text search hit (WS-01)."""

    project_id: str
    kind: str
    ref_id: str
    title: str
    body: str
    rank: float | None = None


class SearchResponse(BaseModel):
    """Global search results over projects and findings."""

    query: str
    hits: list[SearchHitResponse]


@router.get("/search", response_model=SearchResponse)
def global_search(
    q: str = Query(..., min_length=1, description="Search terms (prefix per token)"),
    limit: int = Query(20, ge=1, le=100),
):
    """Full-text search across projects and findings (WS-01, FTS5)."""
    return {"query": q, "hits": _manager.search(q, limit=limit)}


@router.get("/portfolio", response_model=PortfolioResponse)
def get_portfolio():
    """Cross-project overview built from the latest real snapshots."""
    projects = _manager.list_projects()
    entries: list[PortfolioProject] = []
    totals = PortfolioTotals(projects=len(projects))

    scores: list[float] = []
    for p in projects:
        snapshot_count = _manager.count_snapshots(p.id)
        recent = _manager.get_snapshots(p.id, limit=2)
        trend: PortfolioTrend | None = None
        if len(recent) >= 2:
            latest, previous = recent[0], recent[1]
            trend = PortfolioTrend(
                from_analyzed_at=previous.analyzed_at,
                to_analyzed_at=latest.analyzed_at,
                score_delta=(
                    round((latest.score or 0) - (previous.score or 0), 2)
                    if latest.score is not None and previous.score is not None
                    else None
                ),
                smells_delta=latest.smells_count - previous.smells_count,
                classes_delta=latest.classes_count - previous.classes_count,
                endpoints_delta=latest.endpoints_count - previous.endpoints_count,
            )

        has_model = _manager.get_model_path(p.id).exists()
        latest = recent[0] if recent else None
        score = latest.score if latest else p.score
        grade = latest.grade if latest else p.grade
        classes_count = latest.classes_count if latest else p.classes_count
        endpoints_count = latest.endpoints_count if latest else p.endpoints_count
        smells_count = latest.smells_count if latest else p.smells_count
        last_analysis_at = latest.analyzed_at if latest else p.last_analysis_at

        entries.append(
            PortfolioProject(
                id=p.id,
                name=p.name,
                path=p.path,
                score=score,
                grade=grade,
                classes_count=classes_count,
                endpoints_count=endpoints_count,
                smells_count=smells_count,
                last_analysis_at=last_analysis_at,
                snapshot_count=snapshot_count,
                has_model=has_model,
                trend=trend,
            )
        )

        totals.snapshots += snapshot_count
        if snapshot_count:
            totals.analyzed_projects += 1
        totals.classes += classes_count
        totals.endpoints += endpoints_count
        totals.smells += smells_count
        if score is not None:
            scores.append(float(score))

    if scores:
        totals.score_average = round(sum(scores) / len(scores), 1)

    return PortfolioResponse(projects=entries, totals=totals)


@router.post("/projects", response_model=ProjectResponse, status_code=201)
def create_project(body: ProjectCreate):
    """Register a new project."""
    # Validate path exists and is inside the optional allowlist.
    project_path = ensure_path_allowed(body.path)
    if not project_path.exists():
        raise HTTPException(status_code=400, detail=f"Path does not exist: {body.path}")
    if not project_path.is_dir():
        raise HTTPException(status_code=400, detail=f"Path is not a directory: {body.path}")

    project = _manager.register_project(body.name, body.path)
    has_model = _manager.get_model_path(project.id).exists()

    return ProjectResponse(**project.to_dict(), has_model=has_model)


def _repo_dir_name(url: str) -> str:
    path = urlparse(url).path.rstrip("/")
    base = path.rsplit("/", 1)[-1] if path else "repo"
    base = base[:-4] if base.endswith(".git") else base
    base = re.sub(r"[^A-Za-z0-9._-]", "-", base).strip(".-") or "repo"
    return base[:80]


@router.post("/projects/import-url", response_model=ProjectResponse, status_code=201)
def import_project_from_url(body: ProjectImportUrlRequest):
    """Clone an HTTPS repository into the workspace and register it.

    SSRF-guarded (SEC-05): HTTPS only, public host, no embedded
    credentials. The clone runs with a bounded depth/timeout and lands
    under ``<home>/imports/<repo>`` so registration stays inside the
    workspace. The name defaults to the repository directory name.
    """
    if not validate_outbound_url(body.url):
        raise HTTPException(status_code=400, detail="Repository URL refused by SSRF policy")
    imports_root = (_manager.home / "imports").resolve()
    target = imports_root / _repo_dir_name(body.url)
    element = ensure_path_allowed(str(target))
    if element.exists() and (not element.is_dir() or any(element.iterdir())):
        raise HTTPException(status_code=409, detail=f"Import target already exists: {target.name}")
    imports_root.mkdir(parents=True, exist_ok=True)
    try:
        proc = subprocess.run(
            ["git", "clone", "--depth", str(body.depth), body.url, str(target)],
            capture_output=True,
            text=True,
            timeout=600,
            check=False,
        )
    except (OSError, subprocess.TimeoutExpired) as exc:
        raise HTTPException(status_code=502, detail=f"Git clone could not run: {exc}") from exc
    if proc.returncode != 0:
        raise HTTPException(
            status_code=502,
            detail=f"Git clone failed: {(proc.stderr or proc.stdout or '').strip()[-500:]}",
        )
    name = (body.name or "").strip() or target.name
    project = _manager.register_project(name, str(target))
    record_event("project.imported_from_url", project_id=project.id, home=_manager.home)
    has_model = _manager.get_model_path(project.id).exists()
    return ProjectResponse(**project.to_dict(), has_model=has_model)


@router.post("/projects/analyze-bulk")
async def analyze_projects_bulk(body: BulkAnalyzeRequest):
    """Queue analysis jobs for several projects (one per project).

    Reuses the same worker queue + per-project lock as the single
    trigger; already-running projects are reported, never duplicated.
    """
    from apkg.server.app import worker_manager
    from apkg.worker.job_queue import JobPriority

    results: list[dict[str, Any]] = []
    for project_id in body.project_ids:
        project = _manager.get_project(project_id)
        if not project:
            results.append({"project_id": project_id, "status": "not_found"})
            continue
        existing = worker_manager.queue.find_active_for_project("analysis", project_id)
        if existing is not None:
            results.append(
                {"project_id": project_id, "status": "already_running", "job_id": existing.id}
            )
            continue
        try:
            job_id = await worker_manager.submit(
                job_type="analysis",
                params={"project_id": project_id, "path": project.path},
                priority=JobPriority.NORMAL,
                deduplicate=True,
            )
        except Exception as exc:  # noqa: BLE001 - per-project isolation
            results.append({"project_id": project_id, "status": "failed", "error": str(exc)})
            continue
        if job_id is None:
            results.append({"project_id": project_id, "status": "already_running"})
        else:
            results.append({"project_id": project_id, "status": "queued", "job_id": job_id})
    return {"results": results}


@router.get("/projects/{project_id}", response_model=ProjectResponse)
def get_project(project_id: str):
    """Get a project by ID."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    has_model = _manager.get_model_path(project.id).exists()
    return ProjectResponse(**project.to_dict(), has_model=has_model)


@router.patch("/projects/{project_id}", response_model=ProjectResponse)
def update_project(project_id: str, body: ProjectUpdate):
    """Rename a registered project."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if not _manager.rename_project(project_id, body.name):
        raise HTTPException(status_code=400, detail="Project name cannot be empty")

    updated = _manager.get_project(project_id)
    has_model = _manager.get_model_path(project_id).exists()
    record_event("project.renamed", project_id=project_id, home=_manager.home)
    return ProjectResponse(**updated.to_dict(), has_model=has_model)


@router.delete("/projects/{project_id}", response_model=DeleteStatusResponse)
def delete_project(project_id: str):
    """Delete a project and its workspace."""
    success = _manager.delete_project(project_id)
    if not success:
        raise HTTPException(status_code=404, detail="Project not found")
    record_event("project.deleted", project_id=project_id, home=_manager.home)
    return {"status": "deleted"}


@router.get(
    "/projects/{project_id}/model",
    response_class=Response,
    responses={
        200: {
            "description": "Full analysis model JSON",
            "content": {"application/json": {"schema": {"type": "object"}}},
        }
    },
)
def get_project_model(project_id: str, request: Request):
    """Get the analysis model for a project, optionally in UI-lite form.

    The response carries a content-derived ``ETag`` so the dashboard can send
    ``If-None-Match`` and receive ``304`` instead of re-downloading an
    unchanged multi-megabyte model on every navigation.

    ``?variant=ui`` (PERF-04) returns the compressed payload the dashboard
    actually consumes: the universal contract bundle (duplicated method and
    field catalogs), the flat method/field catalogs and the per-class
    call-graph payloads are dropped because the UI derives everything it
    renders from ``universal.classes``, ``entities`` and the analysis blocks.
    The full model remains available without the parameter and every block
    dropped from the lite variant stays on disk in ``model.json``.
    """
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    variant = request.query_params.get("variant", "full")
    if variant not in {"full", "ui"}:
        raise HTTPException(
            status_code=422,
            detail=f"Unknown model variant {variant!r}; expected 'full' or 'ui'",
        )

    # If the model is in the in-memory cache, serialize it directly.
    # Otherwise, read the file from disk to avoid loads/dumps overhead.
    if project_id in _manager._model_cache:
        import json

        cached_model = _manager._model_cache[project_id]
        if variant == "ui":
            cached_model = _ui_lite_model(cached_model if isinstance(cached_model, dict) else {})
        content = json.dumps(cached_model, default=str).encode("utf-8")
    else:
        path = _manager.get_model_path(project_id)
        if not path.exists():
            raise HTTPException(status_code=404, detail="No analysis available. Run analysis first.")
        content = path.read_bytes()
        if variant == "ui":
            import json

            model_doc = json.loads(content.decode("utf-8"))
            content = json.dumps(_ui_lite_model(model_doc), default=str).encode("utf-8")

    etag = f'"{hashlib.sha256(content).hexdigest()}"'
    if request.headers.get("if-none-match") == etag:
        return Response(status_code=304, headers={"ETag": etag})

    return Response(
        content=content,
        media_type="application/json",
        headers={
            "ETag": etag,
            "Cache-Control": "private, no-cache",
            "X-APKG-Model-Variant": variant,
        },
    )


def _ui_lite_model(model: dict) -> dict:
    """Return the compressed UI payload derived from a full model document.

    Pure and non-mutating: the input document (cache or on-disk ``model.json``)
    is left untouched so the full variant and other consumers keep seeing
    every block. ``universal.contracts`` (a bundle that duplicates the method
    and field catalogs), ``universal.methods``/``universal.fields`` and each
    class's ``call_graph`` payload are removed; ``universal.classes`` and
    ``entities`` (which already embed methods and fields per class) are kept
    verbatim. All analysis blocks the dashboard renders from
    (``architecture_analysis``, ``smell_analysis``, ``summary``, ...) pass
    through unchanged.
    """
    universal = model.get("universal")
    if not isinstance(universal, dict):
        return model

    lite_universal = {
        key: value
        for key, value in universal.items()
        if key not in {"contracts", "methods", "fields"}
    }
    classes = lite_universal.get("classes")
    if isinstance(classes, list):
        lite_universal["classes"] = [
            (
                {k: v for k, v in item.items() if k != "call_graph"}
                if isinstance(item, dict)
                else item
            )
            for item in classes
        ]

    lite = dict(model)
    lite["universal"] = lite_universal
    return lite


# ─── Project tags / collections (WS-02) ────────────────────────────────


@router.get("/projects/{project_id}/tags", response_model=list[str])
def list_project_tags(project_id: str):
    """List a project's tags, sorted alphabetically."""
    if not _manager.get_project(project_id):
        raise HTTPException(status_code=404, detail="Project not found")
    return _manager.list_project_tags(project_id)


@router.put("/projects/{project_id}/tags", response_model=list[str])
def set_project_tags(project_id: str, body: ProjectTagsUpdate):
    """Replace a project's tags with the given normalized set."""
    if not _manager.get_project(project_id):
        raise HTTPException(status_code=404, detail="Project not found")
    return _manager.set_project_tags(project_id, body.tags)


@router.post("/projects/{project_id}/tags", response_model=list[str], status_code=201)
def add_project_tag(project_id: str, body: ProjectTagCreate):
    """Add one tag (idempotent) and return the resulting tag set."""
    if not _manager.get_project(project_id):
        raise HTTPException(status_code=404, detail="Project not found")
    try:
        return _manager.add_project_tag(project_id, body.tag)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.delete(
    "/projects/{project_id}/tags/{tag:path}",
    response_model=DeleteStatusResponse,
)
def delete_project_tag(project_id: str, tag: str):
    """Remove one tag from a project."""
    if not _manager.get_project(project_id):
        raise HTTPException(status_code=404, detail="Project not found")
    if not _manager.remove_project_tag(project_id, tag):
        raise HTTPException(status_code=404, detail="Tag not found for this project")
    return {"status": "deleted"}


@router.get("/projects/{project_id}/history", response_model=list[HistoryEntryResponse])
def get_project_history(
    project_id: str,
    limit: int = Query(20, ge=1, le=1000),
    offset: int = Query(0, ge=0),
):
    """Get analysis history for a project, newest first (API-08)."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    entries = _manager.get_history(project_id, limit=limit + offset)
    return entries[offset : offset + limit]


# ─── Snapshot / Timeline endpoints ────────────────────────────────────


@router.get("/projects/{project_id}/timeline", response_model=list[TimelineEntryResponse])
def get_project_timeline(project_id: str, dimensions: bool = False):
    """Get snapshot timeline for dashboard consumption."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    return _manager.get_snapshot_timeline(project_id, dimensions=dimensions)


@router.get("/projects/{project_id}/snapshots", response_model=list[SnapshotResponse])
def list_project_snapshots(
    project_id: str,
    limit: int = Query(50, ge=1, le=1000),
    offset: int = Query(0, ge=0),
):
    """List snapshots for a project, newest first (API-08)."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    snapshots = _manager.get_snapshots(project_id, limit=limit, offset=offset)
    return [s.to_dict() for s in snapshots]


@router.get("/projects/{project_id}/snapshots/compare", response_model=SnapshotCompareResponse)
def compare_project_snapshots(
    project_id: str,
    from_id: str,
    to_id: str,
):
    """Compare two snapshots of the same project."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    a = _manager.get_snapshot(from_id)
    b = _manager.get_snapshot(to_id)
    if not a or not b:
        raise HTTPException(status_code=404, detail="One or both snapshots not found")
    if a.project_id != project_id or b.project_id != project_id:
        raise HTTPException(status_code=404, detail="Snapshots must belong to the same project")

    return _manager.compare_snapshots(a, b)


@router.get("/projects/{project_id}/snapshots/{snapshot_id}", response_model=SnapshotResponse)
def get_project_snapshot(project_id: str, snapshot_id: str):
    """Get a single snapshot."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    snapshot = _manager.get_snapshot(snapshot_id)
    if not snapshot:
        raise HTTPException(status_code=404, detail="Snapshot not found")

    if snapshot.project_id != project_id:
        raise HTTPException(status_code=404, detail="Snapshot not found for this project")

    return snapshot.to_dict()


@router.put("/projects/{project_id}/retention", response_model=ProjectResponse)
def update_project_retention(project_id: str, body: RetentionUpdate):
    """Set how many snapshots (and total MB) the project keeps (0 = unlimited)."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    _manager.update_project_retention(project_id, body.keep_snapshots, max_snapshot_mb=body.max_snapshot_mb)
    _manager.enforce_retention(project_id)
    updated = _manager.get_project(project_id)
    has_model = _manager.get_model_path(project_id).exists()
    return ProjectResponse(**updated.to_dict(), has_model=has_model)


@router.post("/projects/{project_id}/snapshots/prune", response_model=PruneResponse)
def prune_project_snapshots(project_id: str, body: PruneRequest | None = None):
    """Delete old snapshots while preserving baselines and the newest ones."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    keep = body.keep if body and body.keep is not None else project.keep_snapshots
    if keep <= 0:
        raise HTTPException(
            status_code=400,
            detail="No retention policy configured. Set keep_snapshots or pass keep.",
        )

    deleted = _manager.prune_snapshots(project_id, keep)
    return {
        "deleted": deleted,
        "remaining": _manager.count_snapshots(project_id),
        "keep": keep,
    }


@router.post("/projects/{project_id}/snapshots/{snapshot_id}/baseline", response_model=SnapshotResponse)
def set_snapshot_baseline(
    project_id: str,
    snapshot_id: str,
    branch: str | None = Query(None, description="Baseline scope: branch name, or empty for global (WS-06)"),
):
    """Mark a snapshot as baseline (global, or for one branch with ?branch=)."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    snapshot = _manager.set_baseline(project_id, snapshot_id, branch=branch)
    if not snapshot:
        raise HTTPException(status_code=404, detail="Snapshot not found for this project")
    return snapshot.to_dict()


@router.delete("/projects/{project_id}/snapshots/{snapshot_id}/baseline", response_model=SnapshotResponse)
def clear_snapshot_baseline(project_id: str, snapshot_id: str):
    """Remove the baseline flag from a snapshot."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    snapshot = _manager.clear_baseline(project_id, snapshot_id)
    if not snapshot:
        raise HTTPException(status_code=404, detail="Snapshot not found for this project")
    return snapshot.to_dict()


# ─── Finding suppressions + baseline diff (AN-15/AN-16) ────────────────


@router.get(
    "/projects/{project_id}/suppressions",
    response_model=list[SuppressionResponse],
)
def list_suppressions(project_id: str):
    """List suppressions for a project, each flagged active/expired."""
    if not _manager.get_project(project_id):
        raise HTTPException(status_code=404, detail="Project not found")

    from apkg.analysis.suppressions import is_suppression_active

    return [{**record, "active": is_suppression_active(record)} for record in _manager.list_suppressions(project_id)]


@router.post(
    "/projects/{project_id}/suppressions",
    response_model=SuppressionResponse,
    status_code=201,
)
def create_suppression(project_id: str, body: SuppressionCreate):
    """Accept a finding (by deterministic finding_id) with reason + expiry."""
    if not _manager.get_project(project_id):
        raise HTTPException(status_code=404, detail="Project not found")

    from apkg.analysis.suppressions import is_suppression_active

    try:
        record = _manager.add_suppression(project_id, body.finding_id, body.reason, body.expires_at)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return {**record, "active": is_suppression_active(record)}


@router.delete(
    "/projects/{project_id}/suppressions/{finding_id:path}",
    response_model=DeleteStatusResponse,
)
def delete_suppression(project_id: str, finding_id: str):
    """Remove a suppression so the finding becomes visible again."""
    if not _manager.get_project(project_id):
        raise HTTPException(status_code=404, detail="Project not found")
    if not _manager.delete_suppression(project_id, finding_id):
        raise HTTPException(status_code=404, detail="Suppression not found")
    return {"status": "deleted"}


@router.get(
    "/projects/{project_id}/baseline-diff",
    response_model=BaselineDiffResponse,
)
def get_baseline_diff(
    project_id: str,
    branch: str | None = Query(None, description="Baseline branch; falls back to global (WS-06)"),
):
    """Diff current-model findings against the baseline snapshot (AN-16).

    Returns findings absent from the baseline model ("new"), having
    applied active suppressions first so accepted debt stays hidden.
    """
    if not _manager.get_project(project_id):
        raise HTTPException(status_code=404, detail="Project not found")

    current_model = _manager.load_model(project_id)
    if not current_model:
        raise HTTPException(status_code=404, detail="No analysis available. Run analysis first.")

    from apkg.analysis.suppressions import apply_suppressions, diff_against_baseline
    from apkg.exporters.findings import collect_model_findings

    current_findings = collect_model_findings(current_model)
    visible, suppressed = apply_suppressions(current_findings, _manager.list_suppressions(project_id))

    baseline = _manager.get_baseline_snapshot(project_id, branch=branch)
    baseline_findings: list[dict[str, Any]] = []
    if baseline is not None:
        baseline_model = _manager.load_snapshot_model(project_id, baseline.id)
        if baseline_model:
            baseline_findings = collect_model_findings(baseline_model)

    diff = diff_against_baseline(visible, baseline_findings)
    return {
        "baseline_snapshot_id": baseline.id if baseline else None,
        "baseline_branch": (baseline.baseline_branch if baseline else None) or branch,
        "baseline_count": diff["baseline_count"],
        "current_count": len(visible),
        "new_count": diff["new_count"],
        "carried_count": diff["carried_count"],
        "suppressed_count": len(suppressed),
        "new_findings": diff["new_findings"],
    }


@router.get("/projects/{project_id}/source", response_model=SourceSnippetResponse)
def get_project_source_snippet(
    project_id: str,
    path: str,
    start_line: int = 1,
    end_line: int = 120,
):
    """Read a bounded source-code snippet inside the registered project root."""
    from pathlib import Path

    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    root = Path(project.path).resolve()
    raw_path = Path(path)
    candidate = raw_path.resolve() if raw_path.is_absolute() else (root / raw_path).resolve()

    try:
        rel = candidate.relative_to(root)
    except ValueError as exc:
        raise HTTPException(status_code=403, detail="Path outside project root") from exc

    if not candidate.is_file():
        raise HTTPException(status_code=404, detail="Source file not found")

    safe_start = max(1, start_line)
    safe_end = min(safe_start + 199, max(safe_start, end_line))
    all_lines = candidate.read_text(encoding="utf-8", errors="replace").splitlines()
    slice_lines = all_lines[safe_start - 1 : safe_end]

    return {
        "path": rel.as_posix(),
        "start_line": safe_start,
        "end_line": safe_start + len(slice_lines) - 1 if slice_lines else safe_start,
        "total_lines": len(all_lines),
        "lines": slice_lines,
    }


@router.get("/filesystem/browse", response_model=BrowseFilesystemResponse)
def browse_filesystem(path: str = ""):
    """List subdirectories on the local host to let the browser UI pick a project folder.

    API-12: when ``APKG_ALLOWED_ROOTS`` is configured the browsed path must
    live under an allowed root (same policy as project registration), and a
    display cap bounds how many entries one call can return regardless.
    """
    import os
    from pathlib import Path

    from ..path_policy import allowed_roots

    max_entries = 200
    roots = allowed_roots()
    if roots and path.strip():
        target = Path(path).expanduser().resolve()
        if not any(target == root or root in target.parents for root in roots):
            raise HTTPException(
                status_code=403,
                detail="Path is outside APKG_ALLOWED_ROOTS",
            )

    if not path.strip():
        roots: list[dict[str, object]] = []
        if os.name == "nt":
            import string

            for letter in string.ascii_uppercase:
                drive = Path(f"{letter}:\\")
                if drive.exists():
                    roots.append({"name": f"{letter}:\\", "path": str(drive), "is_repo": False})
        else:
            roots.append({"name": "/", "path": "/", "is_repo": False})
        home = Path.home()
        return {
            "current_path": str(home),
            "parent_path": str(home.parent) if home.parent != home else None,
            "directories": roots,
        }

    target = Path(path).expanduser().resolve()
    if not target.exists() or not target.is_dir():
        raise HTTPException(status_code=404, detail="Directory not found")

    repo_markers = {".git", "pom.xml", "build.gradle", "package.json", "pyproject.toml"}
    dirs: list[dict[str, object]] = []
    try:
        for entry in sorted(target.iterdir(), key=lambda p: p.name.lower()):
            if not entry.is_dir():
                continue
            if entry.name.startswith(".") or entry.name in {"node_modules", "__pycache__", "dist", "target", "build"}:
                continue
            is_repo = any((entry / marker).exists() for marker in repo_markers)
            dirs.append({"name": entry.name, "path": str(entry), "is_repo": is_repo})
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail="Permission denied") from exc

    parent = str(target.parent) if target.parent != target else None
    return {
        "current_path": str(target),
        "parent_path": parent,
        "directories": dirs[:max_entries],
    }
