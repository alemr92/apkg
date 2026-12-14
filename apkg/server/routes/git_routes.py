"""Git integration API routes."""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, ConfigDict
from pathlib import Path
from typing import Any, Optional

# GitPython import is deferred (PERF-08): ``import git`` costs ~200ms at
# startup and every ``git.`` use below happens inside a request handler.
# Use module-level ``__getattr__`` (PEP 562) so ``git.Repo`` in handlers
# still resolves, but nothing loads until the first git request arrives.
import sys as _sys
import types as _types


def _load_git() -> _types.ModuleType:
    import git as _git

    globals()["git"] = _git
    return _git


def __getattr__(name: str):  # PEP 562 — only called for missing names
    if name == "git":
        return _load_git()
    raise AttributeError(name)


from apkg.git_integration.git_detector import GitDetector
from apkg.git_integration.git_compare import GitCompare
from apkg.worker.job_queue import Job
from ..path_policy import ensure_path_allowed

router = APIRouter(tags=["git"])


class GitPrAnalysisResponse(BaseModel):
    """Pull request architectural impact analysis response."""

    model_config = ConfigDict(extra="allow")


class GitCompareResponse(BaseModel):
    """Branch comparison architectural diff response."""

    model_config = ConfigDict(extra="allow")


class GitEvolutionPointResponse(BaseModel):
    """Single commit entry in Git architecture evolution."""

    model_config = ConfigDict(extra="allow")


class GitBranchesResponse(BaseModel):
    """Git repository branch listing."""

    branches: list[str]
    current_branch: str | None = None
    total: int


class GitAsyncJobResponse(BaseModel):
    """Async Git job submission response."""

    status: str
    job_id: str


class GitJobStatusResponse(BaseModel):
    """Background Git job status."""

    model_config = ConfigDict(extra="allow")

    id: str | None = None
    status: str | None = None


class ProjectGitEvolutionResponse(BaseModel):
    """Temporal coupling and Bus Factor metrics from Git history."""

    temporal_coupling: list[dict[str, Any]]
    bus_factor: list[dict[str, Any]]


@router.get("/git/pr-analysis", response_model=GitPrAnalysisResponse)
async def analyze_pr(
    path: str = Query(..., description="Path to the project repository"),
    source_branch: str = Query(..., description="PR source branch (feature branch)"),
    target_branch: str = Query("main", description="PR target branch (base branch)"),
    language: str = Query("java", description="Programming language"),
):
    """
    Analyze architectural impact of a Pull Request.

    Compares source_branch against target_branch to determine:
    - File-level changes
    - Architecture metrics diff
    - Affected components
    - Impact score and review recommendation
    """
    try:
        project_path = ensure_path_allowed(path)
        if not project_path.exists():
            raise HTTPException(status_code=404, detail=f"Project path not found: {path}")

        if not GitDetector.is_git_repo(str(project_path)):
            raise HTTPException(status_code=400, detail=f"Not a Git repository: {path}")

        repo = git.Repo(str(project_path), search_parent_directories=True)
        branch_names = [b.name for b in repo.branches]

        if source_branch not in branch_names:
            raise HTTPException(
                status_code=404,
                detail=f"Branch '{source_branch}' not found. Available: {', '.join(branch_names)}",
            )
        if target_branch not in branch_names:
            raise HTTPException(
                status_code=404,
                detail=f"Branch '{target_branch}' not found. Available: {', '.join(branch_names)}",
            )

        comparer = GitCompare(repo, str(project_path))
        result = comparer.analyze_pr(source_branch, target_branch, language)

        if "error" in result:
            raise HTTPException(status_code=500, detail=result["error"])

        return result

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PR analysis failed: {str(e)}")


@router.get("/git/compare", response_model=GitCompareResponse)
async def compare_branches(
    path: str = Query(..., description="Path to the project repository"),
    branch1: str = Query(..., description="First branch to compare"),
    branch2: str = Query(..., description="Second branch to compare"),
    language: str = Query("java", description="Programming language (java or python)"),
):
    """
    Compare architecture between two Git branches.

    Args:
        path: Absolute path to the Git repository
        branch1: Name of the first branch (base)
        branch2: Name of the second branch (compare)
        language: Programming language for analysis

    Returns:
        Comparison results with metrics diff between branches
    """
    try:
        # Validate path
        project_path = ensure_path_allowed(path)
        if not project_path.exists():
            raise HTTPException(status_code=404, detail=f"Project path not found: {path}")

        # Check if it's a Git repository
        if not GitDetector.is_git_repo(str(project_path)):
            raise HTTPException(status_code=400, detail=f"Not a Git repository: {path}")

        # Get repository (search parent directories for .git)
        try:
            repo = git.Repo(str(project_path), search_parent_directories=True)
        except git.exc.InvalidGitRepositoryError:
            raise HTTPException(status_code=400, detail="Invalid Git repository")

        # Validate branches exist
        branch_names = [b.name for b in repo.branches]
        if branch1 not in branch_names:
            raise HTTPException(
                status_code=404, detail=f"Branch '{branch1}' not found. Available branches: {', '.join(branch_names)}"
            )
        if branch2 not in branch_names:
            raise HTTPException(
                status_code=404, detail=f"Branch '{branch2}' not found. Available branches: {', '.join(branch_names)}"
            )

        # Perform comparison
        comparer = GitCompare(repo, str(project_path))
        result = comparer.compare_branches(branch1, branch2, language)

        # Check for errors
        if "error" in result:
            raise HTTPException(status_code=500, detail=result["error"])

        return result

    except git.exc.InvalidGitRepositoryError:
        raise HTTPException(status_code=400, detail="Invalid Git repository")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Branch comparison failed: {str(e)}")


@router.get("/git/evolution", response_model=list[GitEvolutionPointResponse])
async def analyze_evolution(
    path: str = Query(..., description="Path to the project repository"),
    max_commits: int = Query(10, ge=1, le=50, description="Maximum number of commits to analyze"),
    language: str = Query("java", description="Programming language (java or python)"),
):
    """
    Analyze architecture evolution across Git commit history.

    Args:
        path: Absolute path to the Git repository
        max_commits: Maximum number of commits to analyze (1-50)
        language: Programming language for analysis

    Returns:
        List of analysis results for each commit, ordered from newest to oldest
    """
    try:
        # Validate path
        project_path = ensure_path_allowed(path)
        if not project_path.exists():
            raise HTTPException(status_code=404, detail=f"Project path not found: {path}")

        # Check if it's a Git repository
        if not GitDetector.is_git_repo(str(project_path)):
            raise HTTPException(status_code=400, detail="Not a Git repository")

        # Get repository (search parent directories for .git)
        try:
            repo = git.Repo(str(project_path), search_parent_directories=True)
        except git.exc.InvalidGitRepositoryError:
            raise HTTPException(status_code=400, detail="Invalid Git repository")

        # Check if repository has commits
        try:
            list(repo.iter_commits(max_count=1))
        except git.exc.GitCommandError:
            raise HTTPException(status_code=400, detail="Repository has no commits")

        # Perform evolution analysis
        comparer = GitCompare(repo, str(project_path))
        result = comparer.analyze_evolution(max_commits, language)

        if not result:
            raise HTTPException(status_code=500, detail="Evolution analysis returned no results")

        return result

    except git.exc.InvalidGitRepositoryError:
        raise HTTPException(status_code=400, detail="Invalid Git repository")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Evolution analysis failed: {str(e)}")


@router.get("/git/branches", response_model=GitBranchesResponse)
async def list_branches(path: str = Query(..., description="Path to the project repository")):
    """
    List all branches in a Git repository.

    Args:
        path: Absolute path to the Git repository

    Returns:
        List of branch names
    """
    try:
        # Validate path
        project_path = ensure_path_allowed(path)
        if not project_path.exists():
            raise HTTPException(status_code=404, detail=f"Project path not found: {path}")

        # Check if it's a Git repository
        if not GitDetector.is_git_repo(str(project_path)):
            raise HTTPException(status_code=400, detail="Not a Git repository")

        # Get repository (search parent directories for .git)
        try:
            repo = git.Repo(str(project_path), search_parent_directories=True)
        except git.exc.InvalidGitRepositoryError:
            raise HTTPException(status_code=400, detail="Invalid Git repository")

        # Get branch names
        branches = [branch.name for branch in repo.branches]
        current_branch = repo.active_branch.name if not repo.head.is_detached else None

        return {"branches": branches, "current_branch": current_branch, "total": len(branches)}

    except git.exc.InvalidGitRepositoryError:
        raise HTTPException(status_code=400, detail="Invalid Git repository")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list branches: {str(e)}")


# ============================================================
# Async endpoints (submit to worker, return job_id)
# ============================================================


@router.post("/git/pr-analysis/async", response_model=GitAsyncJobResponse)
async def analyze_pr_async(
    path: str = Query(..., description="Path to the project repository"),
    source_branch: str = Query(..., description="PR source branch (feature branch)"),
    target_branch: str = Query("main", description="PR target branch (base branch)"),
    language: str = Query("java", description="Programming language"),
):
    """Submit PR analysis as a background job (PIPE-12). Returns job_id for polling."""
    from apkg.server.app import worker_manager
    from apkg.worker.job_queue import JobPriority

    ensure_path_allowed(path)
    job_id = await worker_manager.submit(
        job_type="pr_analysis",
        params={
            "path": path,
            "source_branch": source_branch,
            "target_branch": target_branch,
            "language": language,
        },
        priority=JobPriority.HIGH,
    )
    return {"status": "submitted", "job_id": job_id}


@router.post("/git/compare/async", response_model=GitAsyncJobResponse)
async def compare_branches_async(
    path: str = Query(..., description="Path to the project repository"),
    branch1: str = Query(..., description="First branch to compare"),
    branch2: str = Query(..., description="Second branch to compare"),
    language: str = Query("java", description="Programming language"),
):
    """Submit branch comparison as background job. Returns job_id for polling."""
    from apkg.server.app import worker_manager
    from apkg.worker.job_queue import JobPriority

    ensure_path_allowed(path)
    job_id = await worker_manager.submit(
        job_type="git_compare",
        params={"path": path, "branch1": branch1, "branch2": branch2, "language": language},
        priority=JobPriority.HIGH,
    )
    return {"status": "submitted", "job_id": job_id}


@router.post("/git/evolution/async", response_model=GitAsyncJobResponse)
async def evolution_async(
    path: str = Query(..., description="Path to the project repository"),
    max_commits: int = Query(10, ge=1, le=50),
    language: str = Query("java", description="Programming language"),
):
    """Submit evolution analysis as background job. Returns job_id for polling."""
    from apkg.server.app import worker_manager
    from apkg.worker.job_queue import JobPriority

    ensure_path_allowed(path)
    job_id = await worker_manager.submit(
        job_type="git_evolution",
        params={"path": path, "max_commits": max_commits, "language": language},
        priority=JobPriority.HIGH,
    )
    return {"status": "submitted", "job_id": job_id}


@router.get("/git/jobs/{job_id}", response_model=GitJobStatusResponse)
async def get_git_job_status(job_id: str):
    """Get status of a background git job."""
    from apkg.server.app import worker_manager

    status = worker_manager.get_job_status(job_id)
    if not status:
        raise HTTPException(status_code=404, detail="Job not found")
    return status


# ============================================================
# Worker job handlers (called by WorkerManager in thread pool)
# ============================================================


def _handle_git_compare_job(job: Job) -> dict[str, Any]:
    """Handler for git_compare jobs (runs in thread pool)."""
    path = job.params["path"]
    branch1 = job.params["branch1"]
    branch2 = job.params["branch2"]
    language = job.params.get("language", "java")

    repo = git.Repo(path, search_parent_directories=True)
    comparer = GitCompare(repo, path)
    job.progress = f"Comparing {branch1} vs {branch2}..."
    result = comparer.compare_branches(branch1, branch2, language)

    if "error" in result:
        raise RuntimeError(result["error"])

    return result


def _handle_pr_analysis_job(job: Job) -> dict[str, Any]:
    """Handler for pr_analysis jobs (PIPE-12): gate + SARIF + PR comment.

    Reuses the synchronous PR impact analysis, then enriches it into a
    CI-ready bundle: quality-gate verdict, baseline-aware SARIF findings
    (new/unchanged via EXP-05 logic) and a formatted Markdown comment
    (dry-run by default — publishing requires an explicit token, as in
    ``publish_pr_comment``).
    """
    path = job.params["path"]
    source_branch = job.params["source_branch"]
    target_branch = job.params.get("target_branch", "main")
    language = job.params.get("language", "java")

    repo = git.Repo(path, search_parent_directories=True)
    branch_names = [b.name for b in repo.branches]
    if source_branch not in branch_names or target_branch not in branch_names:
        raise RuntimeError(f"Branch not found (available: {', '.join(branch_names)})")

    comparer = GitCompare(repo, path)
    job.progress = f"Analyzing PR {source_branch} vs {target_branch}..."
    result = comparer.analyze_pr(source_branch, target_branch, language)
    if "error" in result:
        raise RuntimeError(result["error"])

    # Quality gate on the head model when the comparer produced one.
    gate_result: dict[str, Any] | None = None
    head_model = result.get("head_model") or result.get("model_b") or result.get("branch2_model")
    if isinstance(head_model, dict) and head_model:
        from apkg.scoring.quality_gate import evaluate_quality_gate

        gate_result = evaluate_quality_gate(head_model).to_dict()

    # CI-ready SARIF: new findings only against the base model when known.
    sarif_payload: dict[str, Any] | None = None
    if isinstance(head_model, dict) and head_model:
        from apkg.exporters.findings import collect_model_findings
        from apkg.exporters.sarif_exporter import SARIFExporter

        base_model = result.get("base_model") or result.get("model_a") or result.get("branch1_model")
        baseline_findings = collect_model_findings(base_model) if isinstance(base_model, dict) else None
        sarif_payload = SARIFExporter().build_sarif(head_model, baseline_findings=baseline_findings)

    # Formatted PR comment (dry-run preview; publishing is explicit).
    from apkg.analysis.pr_diff_publisher import format_pr_comment, publish_github_check_run

    diff_summary: dict[str, Any] = {
        "new_smells": result.get("new_smells") or result.get("new_findings") or [],
        "fixed_smells": result.get("fixed_smells") or result.get("resolved_findings") or [],
    }
    score_delta = result.get("score_delta")
    if score_delta is None and gate_result:
        score_delta = gate_result.get("score_delta")
    if score_delta is not None:
        diff_summary["score_delta"] = score_delta
    comment = format_pr_comment(diff_summary, gate_result)

    # INT27-01: GitHub check run with annotations in the same bundle.
    # Dry-run preview by default; real publication only when the caller
    # supplies github_repo + head_sha + publish=True (+ token via vault
    # or explicit param). Findings come from the SARIF-backed new smells.
    check_findings = [
        item
        for item in (diff_summary["new_smells"] or [])
        if isinstance(item, dict)
    ]
    github_repo = str(job.params.get("github_repo") or "").strip()
    head_sha = str(job.params.get("head_sha") or "").strip()
    publish_checks = bool(job.params.get("publish_checks"))
    check_run: dict[str, Any] | None = None
    if github_repo and head_sha:
        try:
            check_run = publish_github_check_run(
                github_repo,
                head_sha,
                check_findings,
                token=str(job.params.get("github_token") or "").strip() or None,
                dry_run=not publish_checks,
            )
        except Exception as exc:  # noqa: BLE001 - disclosed, never silent
            check_run = {"dry_run": bool(job.params.get("publish_checks")), "published": False, "error": str(exc)}

    return {
        **result,
        "gate": gate_result,
        "sarif": sarif_payload,
        "pr_comment_markdown": comment,
        "github_check_run": check_run,
        "dry_run": True,
    }


def _handle_git_evolution_job(job: Job) -> dict[str, Any]:
    """Handler for git_evolution jobs (runs in thread pool)."""
    path = job.params["path"]
    max_commits = job.params.get("max_commits", 10)
    language = job.params.get("language", "java")

    repo = git.Repo(path, search_parent_directories=True)
    comparer = GitCompare(repo, path)
    job.progress = f"Analyzing evolution ({max_commits} commits)..."
    result = comparer.analyze_evolution(max_commits, language)

    return result


@router.get("/projects/{project_id}/git-evolution", response_model=ProjectGitEvolutionResponse)
def get_project_git_evolution(project_id: str, max_commits: int = 100):
    """Return temporal coupling pairs and module Bus Factor from Git history."""
    from apkg.git.git_evolution import (
        CommitRecord,
        analyze_bus_factor,
        analyze_temporal_coupling,
    )
    from apkg.workspace import WorkspaceManager

    project = WorkspaceManager().get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    try:
        repo = git.Repo(project.path, search_parent_directories=True)
    except Exception:
        return {"temporal_coupling": [], "bus_factor": []}

    records: list[CommitRecord] = []
    for commit in repo.iter_commits(max_count=max(1, min(max_commits, 500))):
        files = tuple(str(f) for f in (commit.stats.files or {}).keys())
        author = str(getattr(commit.author, "name", "") or "unknown")
        records.append(CommitRecord(sha=commit.hexsha[:8], author=author, files=files))

    coupling = [c.to_dict() for c in analyze_temporal_coupling(records)[:30]]
    bus_factor = [b.to_dict() for b in analyze_bus_factor(records)]
    return {"temporal_coupling": coupling, "bus_factor": bus_factor}
