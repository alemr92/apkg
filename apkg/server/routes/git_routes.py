"""Git integration API routes."""

from fastapi import APIRouter, HTTPException, Query
from pathlib import Path
from typing import Any, Optional
import git

from apkg.git_integration.git_detector import GitDetector
from apkg.git_integration.git_compare import GitCompare
from apkg.worker.job_queue import Job
from ..path_policy import ensure_path_allowed

router = APIRouter(tags=["git"])


@router.get("/git/pr-analysis")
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


@router.get("/git/compare")
async def compare_branches(
    path: str = Query(..., description="Path to the project repository"),
    branch1: str = Query(..., description="First branch to compare"),
    branch2: str = Query(..., description="Second branch to compare"),
    language: str = Query("java", description="Programming language (java or python)")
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
            raise HTTPException(
                status_code=404,
                detail=f"Project path not found: {path}"
            )
        
        # Check if it's a Git repository
        if not GitDetector.is_git_repo(str(project_path)):
            raise HTTPException(
                status_code=400,
                detail=f"Not a Git repository: {path}"
            )
        
        # Get repository (search parent directories for .git)
        try:
            repo = git.Repo(str(project_path), search_parent_directories=True)
        except git.exc.InvalidGitRepositoryError:
            raise HTTPException(
                status_code=400,
                detail="Invalid Git repository"
            )
        
        # Validate branches exist
        branch_names = [b.name for b in repo.branches]
        if branch1 not in branch_names:
            raise HTTPException(
                status_code=404,
                detail=f"Branch '{branch1}' not found. Available branches: {', '.join(branch_names)}"
            )
        if branch2 not in branch_names:
            raise HTTPException(
                status_code=404,
                detail=f"Branch '{branch2}' not found. Available branches: {', '.join(branch_names)}"
            )
        
        # Perform comparison
        comparer = GitCompare(repo, str(project_path))
        result = comparer.compare_branches(branch1, branch2, language)
        
        # Check for errors
        if "error" in result:
            raise HTTPException(
                status_code=500,
                detail=result["error"]
            )
        
        return result
        
    except git.exc.InvalidGitRepositoryError:
        raise HTTPException(
            status_code=400,
            detail="Invalid Git repository"
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Branch comparison failed: {str(e)}"
        )


@router.get("/git/evolution")
async def analyze_evolution(
    path: str = Query(..., description="Path to the project repository"),
    max_commits: int = Query(10, ge=1, le=50, description="Maximum number of commits to analyze"),
    language: str = Query("java", description="Programming language (java or python)")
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
            raise HTTPException(
                status_code=404,
                detail=f"Project path not found: {path}"
            )
        
        # Check if it's a Git repository
        if not GitDetector.is_git_repo(str(project_path)):
            raise HTTPException(
                status_code=400,
                detail="Not a Git repository"
            )
        
        # Get repository (search parent directories for .git)
        try:
            repo = git.Repo(str(project_path), search_parent_directories=True)
        except git.exc.InvalidGitRepositoryError:
            raise HTTPException(
                status_code=400,
                detail="Invalid Git repository"
            )
        
        # Check if repository has commits
        try:
            list(repo.iter_commits(max_count=1))
        except git.exc.GitCommandError:
            raise HTTPException(
                status_code=400,
                detail="Repository has no commits"
            )
        
        # Perform evolution analysis
        comparer = GitCompare(repo, str(project_path))
        result = comparer.analyze_evolution(max_commits, language)
        
        if not result:
            raise HTTPException(
                status_code=500,
                detail="Evolution analysis returned no results"
            )
        
        return result
        
    except git.exc.InvalidGitRepositoryError:
        raise HTTPException(
            status_code=400,
            detail="Invalid Git repository"
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Evolution analysis failed: {str(e)}"
        )


@router.get("/git/branches")
async def list_branches(
    path: str = Query(..., description="Path to the project repository")
):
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
            raise HTTPException(
                status_code=404,
                detail=f"Project path not found: {path}"
            )
        
        # Check if it's a Git repository
        if not GitDetector.is_git_repo(str(project_path)):
            raise HTTPException(
                status_code=400,
                detail="Not a Git repository"
            )
        
        # Get repository (search parent directories for .git)
        try:
            repo = git.Repo(str(project_path), search_parent_directories=True)
        except git.exc.InvalidGitRepositoryError:
            raise HTTPException(
                status_code=400,
                detail="Invalid Git repository"
            )
        
        # Get branch names
        branches = [branch.name for branch in repo.branches]
        current_branch = repo.active_branch.name if not repo.head.is_detached else None
        
        return {
            "branches": branches,
            "current_branch": current_branch,
            "total": len(branches)
        }
        
    except git.exc.InvalidGitRepositoryError:
        raise HTTPException(
            status_code=400,
            detail="Invalid Git repository"
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to list branches: {str(e)}"
        )


# ============================================================
# Async endpoints (submit to worker, return job_id)
# ============================================================


@router.post("/git/compare/async")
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


@router.post("/git/evolution/async")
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


@router.get("/git/jobs/{job_id}")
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
