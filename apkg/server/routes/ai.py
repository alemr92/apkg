"""API routes for AI Assistant, Portfolio metrics, Git Churn hotspots, and Telemetry."""
from __future__ import annotations

import difflib
import json
import os
import re
import urllib.request
import urllib.error
from datetime import datetime, timezone
from typing import Any
from pathlib import Path
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from apkg.workspace import WorkspaceManager
from apkg.workspace.audit import record_event

router = APIRouter(tags=["ai"])
_manager = WorkspaceManager()


class ChatRequest(BaseModel):
    query: str


class TracePayload(BaseModel):
    span_name: str
    controller: str
    duration_ms: float
    timestamp: str | None = None


@router.post("/projects/{project_id}/ai/chat")
def chat_assistant(project_id: str, body: ChatRequest) -> dict[str, Any]:
    """Provide a contextual AI chat response based on the project model and smells."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    model = _manager.load_model(project_id)
    if not model:
        raise HTTPException(status_code=400, detail="Project must be analyzed first")

    # Load API token if configured
    openai_token = _manager.get_credential("openai_token")
    # INT27-07: the response always discloses how it was produced.
    fallback_reason = "no-provider-configured"
    
    query = body.query.strip()
    query_lower = query.lower()

    # Compile project context summary
    universal = model.get("universal", {})
    classes = universal.get("classes", [])
    endpoints = model.get("endpoints", [])
    arch = model.get("architecture_analysis", {})
    smells = arch.get("smells", {}).get("detected", [])
    score = arch.get("score", {}).get("overall", 0)

    # 1. If OpenAI API Token is configured, make real API request
    if openai_token:
        context_prompt = (
            f"You are an expert software architect analyzing the project '{project.name}'.\n"
            f"Static Analysis Summary:\n"
            f"- Architecture Health Score: {score}/100\n"
            f"- Number of Classes: {len(classes)}\n"
            f"- Endpoints: {len(endpoints)}\n"
            f"- Detected Smells: {len(smells)}\n\n"
            f"List of major smells:\n"
        )
        for s in smells[:5]:
            context_prompt += f"- [{s.get('severity')}] {s.get('entity')}: {s.get('description')}\n"

        context_prompt += f"\nUser Query: {query}\n\nProvide a professional, markdown-formatted answer explaining the issues or recommendations."

        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {openai_token}"
        }
        payload = {
            "model": "gpt-4o-mini",
            "messages": [
                {"role": "system", "content": "You are a professional software architect."},
                {"role": "user", "content": context_prompt}
            ],
            "temperature": 0.2
        }

        req = urllib.request.Request(
            "https://api.openai.com/v1/chat/completions",
            data=json.dumps(payload).encode("utf-8"),
            headers=headers
        )

        try:
            with urllib.request.urlopen(req, timeout=10) as response:
                res_data = json.loads(response.read().decode("utf-8"))
                answer = res_data["choices"][0]["message"]["content"]
                return {"answer": answer, "mode": "openai", "mode_reason": "provider-responded"}
        except Exception as exc:  # noqa: BLE001 - disclosed below, never silent
            fallback_reason = f"provider-error: {type(exc).__name__}"
        else:
            fallback_reason = "provider-unavailable"

    # 2. Deterministic Fallback Mode
    # Answer questions about specific classes or generic architectural questions
    answer = ""
    if "smell" in query_lower or "riesgo" in query_lower or "problem" in query_lower:
        answer = f"### Análisis de Smells de Arquitectura para **{project.name}**\n\n"
        if not smells:
            answer += "¡Felicidades! No se han detectado smells críticos en la arquitectura actual."
        else:
            answer += f"Se han detectado {len(smells)} smells. Aquí tienes los más importantes:\n\n"
            for s in smells[:3]:
                answer += (
                    f"#### ⚠️ {s.get('entity')} ({s.get('type')})\n"
                    f"- **Severidad:** {s.get('severity').upper()}\n"
                    f"- **Descripción:** {s.get('description')}\n"
                    f"- **Recomendación:** {s.get('recommendation')}\n\n"
                )
    elif "circular" in query_lower or "ciclo" in query_lower:
        graph = arch.get("graph", {})
        cycles = graph.get("cycles", [])
        if not cycles:
            answer = "### Dependencias Circulares\n\nNo se han detectado ciclos de dependencia circular en el grafo de componentes. ¡La estructura es limpia!"
        else:
            answer = f"### Ciclos de Dependencia Detectados ({len(cycles)})\n\n"
            for c in cycles[:3]:
                path_str = " → ".join(c)
                answer += f"- **Ciclo:** `{path_str}`\n  *Recomendación*: Introduce una capa de abstracción (DIP) o eventos asíncronos para romper el acoplamiento bidireccional.\n"
    elif "score" in query_lower or "salud" in query_lower:
        answer = (
            f"### Puntuación de Salud Arquitectónica: **{score}/100**\n\n"
            f"- **Clases Analizadas:** {len(classes)}\n"
            f"- **Endpoints Activos:** {len(endpoints)}\n"
            f"Recomendaciones principales para mejorar el score:\n"
        )
        for sug in arch.get("recommendations", [])[:3]:
            answer += f"- {sug}\n"
    else:
        # Match class names if user asked about a specific class
        matched_class = None
        for c in classes:
            if c.get("name").lower() in query_lower:
                matched_class = c
                break

        if matched_class:
            c_name = matched_class.get("name")
            c_type = matched_class.get("stereotype", "component")
            c_file = matched_class.get("file", "")
            c_metrics = matched_class.get("graph_metrics", {})
            answer = (
                f"### Detalle Arquitectónico de **{c_name}**\n\n"
                f"- **Estereotipo:** `{c_type}`\n"
                f"- **Archivo:** `{c_file}`\n"
                f"- **Métricas del Grafo:**\n"
                f"  * Conexiones entrantes (Fan-In): {c_metrics.get('in_degree', 0)}\n"
                f"  * Conexiones salientes (Fan-Out): {c_metrics.get('out_degree', 0)}\n"
                f"  * Centralidad: {c_metrics.get('degree_centrality', 0)}\n"
            )
            if c_metrics.get("is_hotspot"):
                answer += "\n⚠️ **Nota:** Esta entidad está clasificada como un **Hotspot** debido a su alta centralidad y acoplamiento."
        else:
            answer = (
                f"Hola. Soy tu Asistente de Arquitectura para **{project.name}**.\n\n"
                f"Puedo ayudarte a analizar la estructura y calidad del código. Prueba a preguntarme sobre:\n"
                f"- *¿Cuáles son los principales smells de la aplicación?*\n"
                f"- *¿Hay dependencias circulares?*\n"
                f"- *Explicación del score de salud actual.*\n"
                f"- *Preguntas sobre clases concretas del código.*"
            )

    return {"answer": answer, "mode": "local-fallback", "mode_reason": fallback_reason}


# ─── v3.1 Portfolio Intelligence ─────────────────────────────────────────

@router.get("/portfolio/summary")
def get_portfolio_summary() -> dict[str, Any]:
    """Get aggregated multi-project portfolio metrics."""
    projects = _manager.list_projects()
    if not projects:
        return {
            "average_score": 0.0,
            "total_projects": 0,
            "total_classes": 0,
            "total_smells": 0,
            "critical_projects": []
        }

    total_score = 0.0
    total_classes = 0
    total_smells = 0
    scored_projects_count = 0
    critical_projects = []

    for p in projects:
        total_classes += p.classes_count
        total_smells += p.smells_count
        if p.score is not None:
            total_score += p.score
            scored_projects_count += 1
            if p.score < 50:
                critical_projects.append({
                    "id": p.id,
                    "name": p.name,
                    "score": p.score,
                    "grade": p.grade
                })

    avg_score = round(total_score / scored_projects_count, 1) if scored_projects_count > 0 else 0.0

    return {
        "average_score": avg_score,
        "total_projects": len(projects),
        "total_classes": total_classes,
        "total_smells": total_smells,
        "critical_projects": critical_projects
    }


# ─── v3.2 Git Churn Hotspots ─────────────────────────────────────────────

@router.get("/projects/{project_id}/git/hotspots")
def get_git_hotspots(project_id: str) -> dict[str, Any]:
    """Identify hotspots by crossing Git churn with static coupling metrics."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    model = _manager.load_model(project_id)
    if not model:
        raise HTTPException(status_code=400, detail="Project must be analyzed first")

    # Load git info
    git_info = model.get("git", {})
    if not git_info or not isinstance(git_info, dict):
        return {"hotspots": []}

    recent_commits = git_info.get("recent_commits", [])
    if not recent_commits:
        # Older snapshots predate the recent_commits field. Compute a bounded
        # history on demand instead of returning a misleading empty result.
        try:
            from git import Repo
            from apkg.git_integration.git_info import GitInfo

            repo = Repo(project.path)
            try:
                recent_commits = GitInfo(repo).get_recent_commits(max_count=50)
            finally:
                repo.close()
        except Exception:
            recent_commits = []

    # Extract file churn/commit count from git details. Git reports forward
    # slashes while model paths may use the host separator.
    commits_by_file: dict[str, int] = {}
    for commit in recent_commits:
        for file in commit.get("files", []):
            key = str(file).replace("\\", "/")
            commits_by_file[key] = commits_by_file.get(key, 0) + 1

    universal = model.get("universal", {})
    classes = universal.get("classes", [])

    hotspots = []
    for c in classes:
        c_file = str(c.get("file", "")).replace("\\", "/")
        # Get commit count for file. Accept suffix matches so a model path
        # scoped to the analyzed root still matches repository-relative paths.
        churn = commits_by_file.get(c_file, 0)
        if churn == 0 and c_file:
            churn = sum(count for path, count in commits_by_file.items() if path.endswith(c_file) or c_file.endswith(path))
        c_metrics = c.get("graph_metrics", {})
        coupling = c_metrics.get("degree_centrality", 0.0)

        # Hotspot score = Churn * Coupling
        hotspot_score = round(churn * coupling, 2)
        if churn > 0:
            hotspots.append({
                "class_name": c.get("name"),
                "file": c_file,
                "commits_count": churn,
                "coupling": coupling,
                "hotspot_score": hotspot_score
            })

    # Sort descending by hotspot score
    hotspots.sort(key=lambda x: x["hotspot_score"], reverse=True)

    return {"hotspots": hotspots[:10]}


# ─── v4.0 Runtime Telemetry Ingestion & Dead Endpoints ────────────────────

# In-memory traces storage (since we don't persist traces in SQLite for mock demo telemetry)
_ingested_traces: dict[str, list[dict[str, Any]]] = {}


@router.post("/projects/{project_id}/telemetry/traces")
def ingest_traces(project_id: str, traces: list[TracePayload]) -> dict[str, Any]:
    """Ingest runtime OpenTelemetry traces for endpoint invocation analysis."""
    if project_id not in _ingested_traces:
        _ingested_traces[project_id] = []
        
    for trace in traces:
        _ingested_traces[project_id].append(trace.model_dump())
        
    return {"status": "success", "count": len(traces)}


@router.get("/projects/{project_id}/telemetry/dead-endpoints")
def get_dead_endpoints(project_id: str) -> dict[str, Any]:
    """Identify unused/dead endpoints by comparing static routes vs trace telemetry."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    model = _manager.load_model(project_id)
    if not model:
        raise HTTPException(status_code=400, detail="Project must be analyzed first")

    # Static endpoints from parser model
    endpoints = model.get("endpoints", [])
    static_routes = {f"{e.get('method')} {e.get('route')}": e for e in endpoints if e.get("method")}

    # Invoked routes from telemetry traces
    invoked_traces = _ingested_traces.get(project_id, [])
    invoked_routes = set()
    for trace in invoked_traces:
        # Match e.g. "GET /api/users" format
        invoked_routes.add(f"{trace.get('span_name')}")

    dead = []
    active = []

    for route_key, e in static_routes.items():
        if route_key in invoked_routes:
            active.append(e)
        else:
            dead.append(e)

    return {
        "total_static_endpoints": len(endpoints),
        "active_endpoints_count": len(active),
        "dead_endpoints_count": len(dead),
        "dead_endpoints": dead,
        "active_endpoints": active
    }


class RefactorRequest(BaseModel):
    """Request for a review annotation on a source file.

    Applying changes is opt-in (APKG_ENABLE_REFACTOR=1). The default is a
    safe, non-writing preview. Even when enabled, an apply request must set
    ``confirm=True`` and is limited to files inside the registered project.
    """

    recommendation_id: str = Field(min_length=1, max_length=200)
    category: str = Field(default="general", max_length=80)
    title: str = Field(min_length=1, max_length=500)
    affected_entities: list[str] = Field(default_factory=list, max_length=50)
    dry_run: bool = True
    confirm: bool = False


def _refactor_enabled() -> bool:
    """Destructive source edits are disabled unless explicitly enabled."""
    return os.environ.get("APKG_ENABLE_REFACTOR", "").strip().lower() in {"1", "true", "yes", "on"}


def _safe_comment(value: str, limit: int = 500) -> str:
    """Keep client text on one line so it cannot inject source code."""
    return re.sub(r"[\r\n]+", " ", value).strip()[:limit]


def _is_within(path: Path, root: Path) -> bool:
    try:
        path.resolve().relative_to(root.resolve())
        return True
    except (ValueError, OSError):
        return False


def find_class_file(project_path: Path, target_class: str) -> Path | None:
    """Search for a Java class file inside the project, preferring real sources.

    This intentionally does not fall back to bundled examples: a refactor must
    never modify files outside the registered project root.
    """
    root = Path(project_path).expanduser().resolve()
    if not root.is_dir() or not re.fullmatch(r"[A-Za-z_$][\w$]*\.java", target_class):
        return None

    skip_dirs = {".git", ".venv", "node_modules", "out", ".idea", ".vscode", "bin", "obj", "__pycache__"}
    skip_generated = {"target", "build"}
    best: Path | None = None

    for current, dirs, files in os.walk(root, followlinks=False):
        dirs[:] = [d for d in dirs if d not in skip_dirs]
        if target_class not in files:
            continue
        candidate = Path(current) / target_class
        # Reject symlinks and any path that resolves outside the project root.
        if candidate.is_symlink() or not _is_within(candidate, root):
            continue
        if "src" in candidate.parts and not any(g in candidate.parts for g in skip_generated):
            return candidate
        if best is None:
            best = candidate

    return best


@router.post("/projects/{project_id}/refactor")
def refactor_project(project_id: str, body: RefactorRequest) -> dict[str, Any]:
    """Preview or apply a conservative review annotation.

    APKG does not claim to auto-fix arbitrary architecture findings. This
    endpoint only inserts a clearly marked review comment, returns a unified
    diff, and keeps a backup before writing. The original hardcoded demo
    refactors (which created unrelated classes and could write outside the
    project) have been removed.
    """
    if not _refactor_enabled():
        raise HTTPException(
            status_code=403,
            detail=(
                "Source refactoring is disabled by default. Set "
                "APKG_ENABLE_REFACTOR=1 to enable the review-annotation workflow."
            ),
        )

    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    root = Path(project.path).expanduser().resolve()
    if not root.is_dir():
        raise HTTPException(status_code=400, detail="Project path is not an accessible directory")

    # Resolve a target class from explicit entities first, then from the title.
    target_class: str | None = None
    for entity in body.affected_entities:
        candidate = entity if entity.endswith(".java") else f"{entity}.java"
        if find_class_file(root, candidate):
            target_class = candidate
            break

    if not target_class:
        words = re.findall(
            r"\b([A-Z][a-zA-Z0-9]+(?:Service|Controller|Repository|DTO|Impl|Manager|Handler|Util|Helper|Config|Factory))\b",
            body.title,
        )
        for word in words:
            candidate = f"{word}.java"
            if find_class_file(root, candidate):
                target_class = candidate
                break

    if not target_class:
        raise HTTPException(status_code=400, detail="No target Java class could be resolved from this recommendation")

    file_path = find_class_file(root, target_class)
    if not file_path:
        raise HTTPException(status_code=404, detail=f"Target class file '{target_class}' not found inside the project")

    try:
        content = file_path.read_text(encoding="utf-8")
    except (OSError, UnicodeError) as exc:
        raise HTTPException(status_code=400, detail=f"Could not read target file: {exc}") from exc

    marker = "// APKG review annotation"
    relative = file_path.relative_to(root).as_posix()
    if marker in content:
        return {
            "success": True,
            "applied": False,
            "changed": False,
            "requires_confirmation": False,
            "file_modified": relative,
            "description": f"A review annotation already exists in {target_class}.",
            "diff": "",
            "backup": None,
        }

    annotation = "\n".join(
        [
            marker,
            f"// Recommendation: {_safe_comment(body.title)}",
            f"// Category: {_safe_comment(body.category, 80)}",
            "// Review the referenced evidence before making a code change.",
            "",
        ]
    )
    lines = content.splitlines(keepends=True)
    insert_at = next((i + 1 for i, line in enumerate(lines) if line.strip().startswith("package ")), 0)
    new_content = "".join(lines[:insert_at]) + annotation + "".join(lines[insert_at:])

    diff_lines = list(
        difflib.unified_diff(
            content.splitlines(),
            new_content.splitlines(),
            fromfile=f"a/{relative}",
            tofile=f"b/{relative}",
            lineterm="",
        )
    )
    diff = "\n".join(diff_lines[:400])
    if len(diff_lines) > 400:
        diff += "\n... diff truncated ..."

    if body.dry_run or not body.confirm:
        return {
            "success": True,
            "applied": False,
            "changed": False,
            "requires_confirmation": True,
            "file_modified": relative,
            "description": (
                "Preview only. Send the same request with dry_run=false and "
                "confirm=true to write this review annotation and create a backup."
            ),
            "diff": diff,
            "backup": None,
        }

    # Create a backup inside the project's workspace before writing.
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    backup_root = _manager.get_workspace_path(project_id) / "backups" / f"refactor-{timestamp}"
    backup_path = backup_root / relative
    backup_path.parent.mkdir(parents=True, exist_ok=True)
    backup_path.write_bytes(file_path.read_bytes())

    file_path.write_text(new_content, encoding="utf-8")
    record_event("refactor.applied", project_id=project_id, detail=relative, home=_manager.home)
    return {
        "success": True,
        "applied": True,
        "changed": True,
        "requires_confirmation": False,
        "file_modified": relative,
        "description": f"Review annotation added to {target_class}. A backup was created before writing.",
        "diff": diff,
        "backup": str(backup_path),
    }
