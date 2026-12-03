# APKG Studio API — Reference (2.6.0)

Generated automatically from `apkg.server.app:create_app().openapi()`.

| Method | Path | Tag | Summary | 2xx Schema |
| --- | --- | --- | --- | --- |
| `GET` | `/api/audit` | audit | List Audit Events | `inline/json` |
| `GET` | `/api/capabilities` | capabilities | Get Capabilities | `inline/json` |
| `GET` | `/api/filesystem/browse` | projects | Browse Filesystem | `BrowseFilesystemResponse` |
| `GET` | `/api/git/branches` | git | List Branches | `GitBranchesResponse` |
| `GET` | `/api/git/compare` | git | Compare Branches | `GitCompareResponse` |
| `POST` | `/api/git/compare/async` | git | Compare Branches Async | `GitAsyncJobResponse` |
| `GET` | `/api/git/evolution` | git | Analyze Evolution | `inline/json` |
| `POST` | `/api/git/evolution/async` | git | Evolution Async | `GitAsyncJobResponse` |
| `GET` | `/api/git/jobs/{job_id}` | git | Get Git Job Status | `GitJobStatusResponse` |
| `GET` | `/api/git/pr-analysis` | git | Analyze Pr | `GitPrAnalysisResponse` |
| `GET` | `/api/health` | default | Health | `HealthResponse` |
| `GET` | `/api/portfolio` | projects | Get Portfolio | `PortfolioResponse` |
| `GET` | `/api/portfolio/summary` | ai | Get Portfolio Summary | `inline/json` |
| `GET` | `/api/projects` | projects | List Projects | `inline/json` |
| `POST` | `/api/projects` | projects | Create Project | `ProjectResponse` |
| `GET` | `/api/projects/{project_id}` | projects | Get Project | `ProjectResponse` |
| `PATCH` | `/api/projects/{project_id}` | projects | Update Project | `ProjectResponse` |
| `DELETE` | `/api/projects/{project_id}` | projects | Delete Project | `DeleteStatusResponse` |
| `POST` | `/api/projects/{project_id}/ai/chat` | ai | Chat Assistant | `inline/json` |
| `GET` | `/api/projects/{project_id}/analysis/communities` | analysis-ext | Get Bounded Contexts | `ExtendedAnalysisResponse` |
| `POST` | `/api/projects/{project_id}/analysis/hotspots` | analysis-ext | Run Git Hotspots | `ExtendedAnalysisResponse` |
| `POST` | `/api/projects/{project_id}/analysis/lizard` | analysis-ext | Run Lizard Analysis | `ExtendedAnalysisResponse` |
| `POST` | `/api/projects/{project_id}/analysis/sonar` | analysis-ext | Run Sonar Analysis | `ExtendedAnalysisResponse` |
| `GET` | `/api/projects/{project_id}/analysis/status` | analysis | Get Analysis Status | `AnalysisStatusResponse` |
| `POST` | `/api/projects/{project_id}/analyze` | analysis | Trigger Analysis | `AnalysisTriggerResponse` |
| `GET` | `/api/projects/{project_id}/doctor` | analysis | Get Doctor Findings | `DoctorFindingsResponse` |
| `POST` | `/api/projects/{project_id}/export` | exports | Export Pdf | `inline/json` |
| `GET` | `/api/projects/{project_id}/export/dossier` | exports | Export Application Dossier | `inline/json` |
| `GET` | `/api/projects/{project_id}/export/html-interactive` | exports | Export Interactive Html | `inline/json` |
| `GET` | `/api/projects/{project_id}/export/sarif` | exports | Export Sarif | `inline/json` |
| `GET` | `/api/projects/{project_id}/export/{report_type}` | exports | Download Report | `inline/json` |
| `GET` | `/api/projects/{project_id}/git-evolution` | git | Get Project Git Evolution | `ProjectGitEvolutionResponse` |
| `GET` | `/api/projects/{project_id}/git/hotspots` | ai | Get Git Hotspots | `inline/json` |
| `GET` | `/api/projects/{project_id}/graph/blast-radius` | analysis | Get Graph Blast Radius | `BlastRadiusResponse` |
| `GET` | `/api/projects/{project_id}/history` | projects | Get Project History | `inline/json` |
| `GET` | `/api/projects/{project_id}/model` | projects | Get Project Model | `inline/json` |
| `GET` | `/api/projects/{project_id}/quality-gate` | analysis | Get Quality Gate | `QualityGateResponse` |
| `POST` | `/api/projects/{project_id}/refactor` | ai | Refactor Project | `inline/json` |
| `PUT` | `/api/projects/{project_id}/retention` | projects | Update Project Retention | `ProjectResponse` |
| `GET` | `/api/projects/{project_id}/snapshots` | projects | List Project Snapshots | `inline/json` |
| `GET` | `/api/projects/{project_id}/snapshots/compare` | projects | Compare Project Snapshots | `SnapshotCompareResponse` |
| `POST` | `/api/projects/{project_id}/snapshots/prune` | projects | Prune Project Snapshots | `PruneResponse` |
| `GET` | `/api/projects/{project_id}/snapshots/{snapshot_id}` | projects | Get Project Snapshot | `SnapshotResponse` |
| `POST` | `/api/projects/{project_id}/snapshots/{snapshot_id}/baseline` | projects | Set Snapshot Baseline | `SnapshotResponse` |
| `DELETE` | `/api/projects/{project_id}/snapshots/{snapshot_id}/baseline` | projects | Clear Snapshot Baseline | `SnapshotResponse` |
| `GET` | `/api/projects/{project_id}/sonar-findings` | analysis | Get Sonar Findings | `SonarFindingsResponse` |
| `GET` | `/api/projects/{project_id}/source` | projects | Get Project Source Snippet | `SourceSnippetResponse` |
| `GET` | `/api/projects/{project_id}/telemetry/dead-endpoints` | ai | Get Dead Endpoints | `inline/json` |
| `POST` | `/api/projects/{project_id}/telemetry/traces` | ai | Ingest Traces | `inline/json` |
| `GET` | `/api/projects/{project_id}/timeline` | projects | Get Project Timeline | `inline/json` |
| `GET` | `/api/projects/{project_id}/views/` | architecture-views | List Views | `ArchitectureViewListResponse` |
| `GET` | `/api/projects/{project_id}/views/{view_type}` | architecture-views | Get View | `ArchitectureViewResponse` |
| `GET` | `/api/projects/{project_id}/views/{view_type}/export/{format}` | architecture-views | Export View | `inline/json` |
| `POST` | `/api/projects/{project_id}/vulnerabilities/scan` | vulnerabilities | Scan Vulnerabilities | `VulnScanResponse` |
| `POST` | `/api/projects/{project_id}/watch` | analysis | Start Watching | `WatchStartResponse` |
| `DELETE` | `/api/projects/{project_id}/watch` | analysis | Stop Watching | `WatchStopResponse` |
| `POST` | `/api/projects/{project_id}/ws-ticket` | analysis | Create Ws Ticket | `WsTicketResponse` |
| `GET` | `/api/report-schedules` | reports | List Report Schedules | `inline/json` |
| `POST` | `/api/report-schedules` | reports | Create Report Schedule | `ReportScheduleResponse` |
| `PATCH` | `/api/report-schedules/{schedule_id}` | reports | Update Report Schedule | `ReportScheduleResponse` |
| `DELETE` | `/api/report-schedules/{schedule_id}` | reports | Delete Report Schedule | `ScheduleDeleteResponse` |
| `POST` | `/api/report-schedules/{schedule_id}/run` | reports | Run Report Schedule | `RunScheduleResponse` |
| `GET` | `/api/reports` | exports | List Reports | `inline/json` |
| `DELETE` | `/api/reports/{report_id}` | exports | Delete Report | `ReportDeleteResponse` |
| `GET` | `/api/settings/integrations` | integrations | Get Integrations | `inline/json` |
| `POST` | `/api/settings/integrations` | integrations | Save Integration | `inline/json` |
| `DELETE` | `/api/settings/integrations/{name}` | integrations | Delete Integration | `inline/json` |
| `GET` | `/api/worker/jobs/{job_id}` | analysis | Get Worker Job | `WorkerJobResponse` |
| `POST` | `/api/worker/jobs/{job_id}/cancel` | analysis | Cancel Worker Job | `WorkerJobCancelResponse` |
| `GET` | `/api/worker/status` | analysis | Worker Status | `WorkerStatusResponse` |
