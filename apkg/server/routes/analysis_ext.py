"""Extended analysis routes — SonarQube, Lizard, Communities, Git hotspots."""
from __future__ import annotations

from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict

from apkg.workspace import WorkspaceManager
from apkg.analysis.sonar import SonarScanner
from apkg.analysis.lizard_runner import LizardRunner
from apkg.analysis.community_detection import detect_communities
from apkg.analysis.git_hotspots import GitHotspotAnalyzer


router = APIRouter(tags=["analysis-ext"])
_manager = WorkspaceManager()


class SonarConfig(BaseModel):
    host: str = "http://localhost:9000"
    token: str = ""
    project_key: str = ""


class ExtendedAnalysisResponse(BaseModel):
    """Response from optional extended analyzers (Sonar, Lizard, Communities, Hotspots)."""
    model_config = ConfigDict(extra="allow")


@router.post("/projects/{project_id}/analysis/sonar", response_model=ExtendedAnalysisResponse)
def run_sonar_analysis(project_id: str, config: SonarConfig):
    """Fetch code quality metrics from SonarQube (INT27-05).

    Credentials live in the encrypted vault (``sonar_token``/``sonar_url``);
    a token sent in the request body is still accepted for one-shot calls
    but is never persisted and never placed in the URL. Host safety is
    enforced inside ``SonarScanner.fetch_metrics`` (SEC-05).
    """
    token = config.token or _manager.get_credential("sonar_token") or ""
    host = config.host or _manager.get_credential("sonar_url") or "https://localhost:9000"
    scanner = SonarScanner(host=host, token=token, project_key=config.project_key or project_id)
    result = scanner.fetch_metrics()
    # Normalize as findings source=sonar so the UI can show provenance
    # without pretending these numbers were computed locally.
    result["source"] = "sonar"
    return result


@router.post("/projects/{project_id}/analysis/lizard", response_model=ExtendedAnalysisResponse)
def run_lizard_analysis(project_id: str):
    """Run Lizard complexity analysis on the project source."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(404, "Project not found")
    project_path = Path(project.path)
    runner = LizardRunner()
    result = runner.run_json(project_path)
    return result


@router.get("/projects/{project_id}/analysis/communities", response_model=ExtendedAnalysisResponse)
def get_bounded_contexts(project_id: str):
    """Detect bounded contexts using Louvain community detection."""
    model = _manager.load_model(project_id)
    if not model:
        raise HTTPException(404, "No analysis available. Run analysis first.")
    result = detect_communities(model)
    return result


@router.post("/projects/{project_id}/analysis/hotspots", response_model=ExtendedAnalysisResponse)
def run_git_hotspots(project_id: str):
    """Analyze git history for hotspot files using PyDriller."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(404, "Project not found")
    project_path = Path(project.path)
    analyzer = GitHotspotAnalyzer()
    result = analyzer.analyze(project_path)
    return result
