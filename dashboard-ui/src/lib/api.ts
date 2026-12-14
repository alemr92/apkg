/**
 * API client for APKG Studio backend
 */

import type { AnalysisModel, TimelineEntry, SnapshotSummary, SnapshotCompare } from '@/types';
import type { ProjectCreate, ProjectResponse, PortfolioResponse, ReportRecord, ReportScheduleCreate, ReportScheduleResponse, ReportScheduleUpdate, RunScheduleResponse } from '@/types/api.generated';
import { normalizeAnalysisStatus } from './analysisStatus';

// ─── Types ────────────────────────────────────────────────────────────────────

// The project shape is generated from the FastAPI OpenAPI schema so the
// frontend cannot silently drift from the backend contract. ``language`` is a
// frontend-only extension used by static artifacts; the live API does not
// return it today.
export type Project = ProjectResponse & { language?: string };

/** Named APKG home from WS-13 (`GET /workspaces`); `active` flags the current one. */
export interface Workspace {
  id: string;
  name: string;
  path: string;
  created_at: string;
  active: boolean;
}

export interface AnalysisStatus {
  status: 'running' | 'completed' | 'failed' | 'pending';
  /** Human-readable current step text (AN-19). */
  progress?: string;
  /** Structured stage progress (AN-19): 0–100 once the pipeline reports it. */
  percent?: number;
  stage?: string;
  stageIndex?: number;
  stageTotal?: number;
  filesDone?: number;
  filesTotal?: number;
  message?: string;
  error?: string;
}

export interface AnalysisHistoryEntry {
  timestamp: string;
  score: number;
  grade: string;
  smells: number;
}

export interface APIErrorData {
  detail?: string;
  code?: string;
  message?: string;
  details?: unknown;
  request_id?: string;
  [key: string]: unknown;
}

export interface IntegrationInfo {
  name: string;
  connected: boolean;
  token?: string;
  url?: string;
  email?: string;
  [key: string]: unknown;
}

export interface WorkerJobInfo {
  id?: string;
  status?: string;
  type?: string;
  project_id?: string;
  params?: { project_id?: unknown; [key: string]: unknown };
  progress?: unknown;
  [key: string]: unknown;
}

export interface WorkerStatus {
  jobs: WorkerJobInfo[];
  watchers: Record<string, unknown>;
  metrics: Record<string, unknown>;
}

export interface GitHotspot {
  file?: string;
  path?: string;
  score?: number;
  [key: string]: unknown;
}

export interface GitCompareResult {
  error?: string;
  comparison?: {
    score?: { diff?: number };
    components?: { diff?: number };
    total_classes?: { diff?: number };
    avg_complexity?: { diff?: number };
    smells?: { diff?: number };
    endpoints?: { diff?: number };
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface DeadEndpointInfo {
  path?: string;
  route?: string;
  method?: string;
  controller?: string;
  [key: string]: unknown;
}

export interface DoctorFinding {
  rule_id?: string;
  severity?: string;
  entity?: string;
  message?: string;
  [key: string]: unknown;
}

export interface SonarScanResult {
  error?: string;
  summary?: {
    bugs?: number;
    vulnerabilities?: number;
    code_smells?: number;
    coverage?: number;
    duplication?: number;
    lines_of_code?: number;
    complexity?: number;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface LizardFunction {
  name?: string;
  function_name?: string;
  complexity?: number;
  [key: string]: unknown;
}

export interface LizardResult {
  error?: string;
  totals?: {
    function?: number;
    average_complexity?: number;
    nloc?: number;
    [key: string]: unknown;
  };
  functions?: LizardFunction[];
  top_complex?: LizardFunction[];
  [key: string]: unknown;
}

export interface BoundedContext {
  id: string;
  name: string;
  primary_layer?: string;
  size?: number;
  cohesion?: number;
  external_coupling?: number;
  entities: string[];
  [key: string]: unknown;
}

export interface CommunitiesResult {
  error?: string;
  total_communities?: number;
  resolution?: number;
  communities?: BoundedContext[];
  [key: string]: unknown;
}

export interface GitHotspotRow {
  path?: string;
  commits?: number;
  authors_count?: number;
  [key: string]: unknown;
}

export interface GitHotspotsResult {
  error?: string;
  total_commits_analyzed?: number;
  total_authors?: number;
  total_files?: number;
  summary?: { bus_factor_risk?: string; [key: string]: unknown };
  top_hotspots?: GitHotspotRow[];
  [key: string]: unknown;
}

export interface VulnFinding {
  id?: string;
  pkg?: string;
  title?: string;
  description?: string;
  severity?: string;
  [key: string]: unknown;
}

export interface VulnScanResult {
  error?: string;
  severity_summary?: Record<string, number>;
  risk_score?: number | null;
  vulnerabilities?: VulnFinding[];
  [key: string]: unknown;
}

export interface CapabilityEntry {
  id: string;
  name: string;
  available: boolean;
  kind: string;
  detail: string;
}

export interface CapabilityLanguage {
  id: string;
  extensions: string[];
}

export interface Capabilities {
  apkg_version: string;
  python_version: string;
  pdf_renderer: 'modern' | 'legacy';
  analyzers: CapabilityEntry[];
  renderers: CapabilityEntry[];
  /** Added with the TypeScript/JavaScript parser; older servers omit it. */
  languages?: CapabilityLanguage[];
}

// ─── API Error Class ──────────────────────────────────────────────────────────

export class APIError extends Error {
  status: number;
  data: APIErrorData;

  constructor(message: string, status: number, data: APIErrorData = {}) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.data = data;
  }
}

// ─── Configuration ────────────────────────────────────────────────────────────

declare global {
  interface Window {
    electronAPI?: {
      apiBaseUrl?: string;
    };
    /** APP-01 (Tauri sidecar): injected by the desktop shell before the
     *  webview loads the UI — `{ apiBaseUrl, token }` for the loopback
     *  sidecar instance it spawned. Absent in browser/Vite sessions. */
    __APKG_CONFIG__?: {
      apiBaseUrl?: string;
      token?: string;
    };
  }
}

// API-09: pin to the explicit v1 surface; legacy /api remains supported
// server-side but is deprecated. Tauri sidecar config wins (it knows the
// ephemeral loopback port + token), then Electron, then build env.
const API_BASE =
  window.__APKG_CONFIG__?.apiBaseUrl ||
  window.electronAPI?.apiBaseUrl ||
  import.meta.env.VITE_API_URL ||
  '/api/v1';
const API_TOKEN = (
  window.__APKG_CONFIG__?.token ||
  import.meta.env.VITE_APKG_API_TOKEN ||
  ''
).trim();

function authHeaders(): Record<string, string> {
  return API_TOKEN ? { Authorization: `Bearer ${API_TOKEN}` } : {};
}

// ─── Fetch Wrapper ────────────────────────────────────────────────────────────

async function apiFetch<T = unknown>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 300000);
  const response = await fetch(url, {
    ...options,
    signal: options.signal || controller.signal,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...options.headers,
    },
  });
  clearTimeout(timeout);

  if (!response.ok) {
    const errorData: APIErrorData = await response.json().catch(() => ({}));
    throw new APIError(
      errorData.detail || `Request failed: ${response.statusText}`,
      response.status,
      errorData
    );
  }

  return response.json();
}

// ─── API Client ───────────────────────────────────────────────────────────────

export const api = {
  // Projects
  getProjects: () => apiFetch<Project[]>('/projects'),

  /** Named APKG homes (WS-13) with the active one flagged. */
  getWorkspaces: () => apiFetch<Workspace[]>('/workspaces'),

  /** Switch the active workspace home (server-side registry). */
  activateWorkspace: (workspaceId: string) =>
    apiFetch<Workspace>(`/workspaces/${workspaceId}/activate`, { method: 'POST' }),
  
  getProject: (id: string) => apiFetch<Project>(`/projects/${id}`),
  
  createProject: (data: ProjectCreate) =>
    apiFetch<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  /** Clone an HTTPS repo into the workspace and register it (SSRF-guarded server-side). */
  importProjectFromUrl: (data: { url: string; name?: string; depth?: number }) =>
    apiFetch<Project>('/projects/import-url', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  /** Queue analysis for several projects via the shared worker queue. */
  analyzeProjectsBulk: (projectIds: string[]) =>
    apiFetch<{ results: Array<{ project_id: string; status: string; job_id?: string; error?: string }> }>(
      '/projects/analyze-bulk',
      {
        method: 'POST',
        body: JSON.stringify({ project_ids: projectIds }),
      },
    ),
  
  updateProject: (id: string, data: { name: string }) =>
    apiFetch<Project>(`/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteProject: (id: string) => 
    apiFetch<{ success: boolean }>(`/projects/${id}`, { method: 'DELETE' }),
  
  // PERF-04: the dashboard consumes the UI-lite variant (no duplicated
  // universal contract bundle / flat method catalogs / per-class call-graph
  // payloads); the full model stays available with variant omitted.
  getProjectModel: (id: string) => 
    apiFetch<AnalysisModel>(`/projects/${id}/model?variant=ui`),
  
  getProjectHistory: (id: string) => 
    apiFetch<AnalysisHistoryEntry[]>(`/projects/${id}/history`),

  getProjectTimeline: (id: string, dimensions = false) =>
    apiFetch<TimelineEntry[]>(`/projects/${id}/timeline${dimensions ? '?dimensions=true' : ''}`),

  getSnapshots: (id: string, limit = 50, offset = 0) =>
    apiFetch<SnapshotSummary[]>(`/projects/${id}/snapshots?limit=${limit}&offset=${offset}`),

  updateRetention: (id: string, keepSnapshots: number) =>
    apiFetch<Project>(`/projects/${id}/retention`, {
      method: 'PUT',
      body: JSON.stringify({ keep_snapshots: keepSnapshots }),
    }),

  pruneSnapshots: (id: string, keep?: number) =>
    apiFetch<{ deleted: number; remaining: number; keep: number }>(`/projects/${id}/snapshots/prune`, {
      method: 'POST',
      body: JSON.stringify(keep === undefined ? {} : { keep }),
    }),

  setBaseline: (id: string, snapshotId: string) =>
    apiFetch<SnapshotSummary>(`/projects/${id}/snapshots/${snapshotId}/baseline`, {
      method: 'POST',
    }),

  clearBaseline: (id: string, snapshotId: string) =>
    apiFetch<SnapshotSummary>(`/projects/${id}/snapshots/${snapshotId}/baseline`, {
      method: 'DELETE',
    }),

  compareSnapshots: (id: string, fromId: string, toId: string) =>
    apiFetch<SnapshotCompare>(`/projects/${id}/snapshots/compare?from_id=${fromId}&to_id=${toId}`),

  // Analysis
  startAnalysis: (id: string) => 
    apiFetch<{ task_id: string }>(`/projects/${id}/analyze`, {
      method: 'POST',
      body: JSON.stringify({}),
    }),
  
  getAnalysisStatus: async (id: string) =>
    normalizeAnalysisStatus(
      (await apiFetch<AnalysisStatus & Record<string, unknown>>(
        `/projects/${id}/analysis/status`,
      )) as AnalysisStatus & { [key: string]: unknown },
    ),

  getWorkerStatus: () => apiFetch<WorkerStatus>('/worker/status'),

  cancelWorkerJob: (jobId: string) =>
    apiFetch<{ status: string; job: WorkerJobInfo }>(`/worker/jobs/${jobId}/cancel`, {
      method: 'POST',
    }),

  getBlastRadius: (projectId: string, target: string, maxHops = 4) =>
    apiFetch<{ target: string; max_hops: number; total_impacted: number; impacted_nodes: string[]; hops: Record<string, string[]> }>(
      `/projects/${projectId}/graph/blast-radius?target=${encodeURIComponent(target)}&max_hops=${maxHops}`,
    ),

  // Exports
  exportPDF: async (
    id: string,
    type: 'onboarding' | 'audit' | 'technical' = 'onboarding',
    lang: 'es' | 'en' = 'es',
    templateName?: string,
  ): Promise<Blob> => {
    const url = `${API_BASE}/projects/${id}/export`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({
        type,
        lang,
        ...(templateName ? { template_name: templateName } : {}),
      }),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new APIError(
        errorData.detail || `Export failed: ${response.statusText}`,
        response.status,
        errorData
      );
    }
    return response.blob();
  },

  /** INT27-10: publish is preview-first; the token travels only in the
   *  `X-APKG-Publish-Token` header for this single request, never stored. */
  publishGithubRelease: async (
    id: string,
    data: { repo: string; tag: string; title?: string; dry_run?: boolean },
    token?: string,
  ) => {
    const response = await fetch(`${API_BASE}/projects/${id}/publish/github`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
        ...(token ? { 'X-APKG-Publish-Token': token } : {}),
      },
      body: JSON.stringify({ dry_run: true, ...data }),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new APIError(errorData.detail || `Publish failed: ${response.statusText}`, response.status, errorData);
    }
    return response.json() as Promise<{
      dry_run: boolean;
      published?: boolean;
      release?: { html_url?: string; tag_name?: string };
      url?: string;
    }>;
  },

  downloadReport: async (id: string, type: 'onboarding' | 'audit' | 'technical'): Promise<Blob> => {
    const url = `${API_BASE}/projects/${id}/export/${type}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: { ...authHeaders() },
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new APIError(
        errorData.detail || `Download failed: ${response.statusText}`,
        response.status,
        errorData,
      );
    }
    return response.blob();
  },

  // Integrations
  getIntegrations: () => apiFetch<{ integrations: IntegrationInfo[] }>('/settings/integrations'),
  
  saveIntegration: (data: { name: string; token: string; url?: string; email?: string }) =>
    apiFetch<{ status: string; message: string; connected: boolean }>('/settings/integrations', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
  deleteIntegration: (name: string) =>
    apiFetch<{ status: string; message: string; connected: boolean }>(`/settings/integrations/${name}`, {
      method: 'DELETE',
    }),

  /** INT27-04: dry-run by default; real creation only with dryRun=false. */
  createJiraIssue: (data: {
    project_key: string;
    summary: string;
    description?: string;
    issue_type?: string;
    dry_run?: boolean;
  }) =>
    apiFetch<{ dry_run: boolean; created: boolean; key?: string; url?: string; status?: number }>(
      '/settings/integrations/jira/issues',
      {
        method: 'POST',
        body: JSON.stringify({ dry_run: true, ...data }),
      },
    ),

  /** INT27-03: dry-run by default; real delivery only with dryRun=false. */
  notifySlack: (text: string, dryRun = true) =>
    apiFetch<{ dry_run: boolean; delivered: boolean; status?: number; payload?: { text: string } }>(
      '/settings/integrations/slack/notify',
      {
        method: 'POST',
        body: JSON.stringify({ text, dry_run: dryRun }),
      },
    ),

  // AI & Roadmap Extensions
  chatAssistant: (projectId: string, query: string) =>
    apiFetch<{ answer: string; mode: string; mode_reason?: string }>(`/projects/${projectId}/ai/chat`, {
      method: 'POST',
      body: JSON.stringify({ query }),
    }),

  refactorProject: (
    projectId: string,
    recommendationId: string,
    category: string,
    title: string,
    affectedEntities: string[] = [],
    dryRun = true,
    confirm = false,
  ) =>
    apiFetch<{
      success: boolean;
      applied: boolean;
      changed: boolean;
      requires_confirmation: boolean;
      file_modified: string;
      description: string;
      diff: string;
      backup: string | null;
    }>(`/projects/${projectId}/refactor`, {
      method: 'POST',
      body: JSON.stringify({
        recommendation_id: recommendationId,
        category,
        title,
        affected_entities: affectedEntities,
        dry_run: dryRun,
        confirm,
      }),
    }),

  getPortfolioSummary: () =>
    apiFetch<{
      average_score: number;
      total_projects: number;
      total_classes: number;
      total_smells: number;
      critical_projects: Array<Record<string, unknown>>;
    }>('/portfolio/summary'),

  getPortfolio: () => apiFetch<PortfolioResponse>('/portfolio'),

  getReports: (projectId?: string, limit = 100) =>
    apiFetch<ReportRecord[]>(
      `/reports?limit=${limit}${projectId ? `&project_id=${encodeURIComponent(projectId)}` : ''}`,
    ),

  deleteReport: (reportId: string) =>
    apiFetch<{ status: string }>(`/reports/${reportId}`, { method: 'DELETE' }),

  getReportSchedules: (projectId?: string) =>
    apiFetch<ReportScheduleResponse[]>(
      '/report-schedules' + (projectId ? `?project_id=${encodeURIComponent(projectId)}` : ''),
    ),

  createReportSchedule: (body: ReportScheduleCreate) =>
    apiFetch<ReportScheduleResponse>('/report-schedules', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  updateReportSchedule: (scheduleId: string, body: ReportScheduleUpdate) =>
    apiFetch<ReportScheduleResponse>(`/report-schedules/${scheduleId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  deleteReportSchedule: (scheduleId: string) =>
    apiFetch<{ status: string }>(`/report-schedules/${scheduleId}`, { method: 'DELETE' }),

  runReportSchedule: (scheduleId: string) =>
    apiFetch<RunScheduleResponse>(`/report-schedules/${scheduleId}/run`, { method: 'POST' }),

  getGitHotspots: (projectId: string) =>
    apiFetch<{ hotspots: GitHotspot[] }>(`/projects/${projectId}/git/hotspots`),

  getBranches: (path: string) =>
    apiFetch<{ branches: string[]; current_branch: string | null; total: number }>(`/git/branches?path=${encodeURIComponent(path)}`),

  compareBranches: (path: string, branch1: string, branch2: string, language = 'java') =>
    apiFetch<GitCompareResult>(`/git/compare?path=${encodeURIComponent(path)}&branch1=${encodeURIComponent(branch1)}&branch2=${encodeURIComponent(branch2)}&language=${language}`),

  getDeadEndpoints: (projectId: string) =>
    apiFetch<{
      total_static_endpoints: number;
      active_endpoints_count: number;
      dead_endpoints_count: number;
      dead_endpoints: DeadEndpointInfo[];
      active_endpoints: DeadEndpointInfo[];
    }>(`/projects/${projectId}/telemetry/dead-endpoints`),

  ingestTraces: (projectId: string, traces: Array<Record<string, unknown>>) =>
    apiFetch<{ status: string; count: number }>(`/projects/${projectId}/telemetry/traces`, {
      method: 'POST',
      body: JSON.stringify(traces),
    }),

  // SonarQube
  runSonarScan: (projectId: string, config?: { host?: string; token?: string; project_key?: string }) =>
    apiFetch<SonarScanResult>(`/projects/${projectId}/analysis/sonar`, {
      method: 'POST',
      body: JSON.stringify(config || {}),
    }),

  // Lizard complexity
  runLizardAnalysis: (projectId: string) =>
    apiFetch<LizardResult>(`/projects/${projectId}/analysis/lizard`, { method: 'POST' }),

  // Bounded contexts (Louvain)
  getBoundedContexts: (projectId: string) =>
    apiFetch<CommunitiesResult>(`/projects/${projectId}/analysis/communities`),

  // Git hotspots (PyDriller)
  runGitHotspots: (projectId: string) =>
    apiFetch<GitHotspotsResult>(`/projects/${projectId}/analysis/hotspots`, { method: 'POST' }),

  // Vulnerability scan
  scanVulnerabilities: (projectId: string, scanner?: string) =>
    apiFetch<VulnScanResult>(`/projects/${projectId}/vulnerabilities/scan`, {
      method: 'POST',
      body: JSON.stringify({ scanner: scanner || 'auto' }),
    }),

  // Health
  health: () => apiFetch<{ status: string; version?: string }>('/health'),

  // Runtime capabilities
  getCapabilities: () => apiFetch<Capabilities>('/capabilities'),

  // Architecture Views
  listArchitectureViews: (id: string) =>
    apiFetch<{ views: Array<{ type: string; title: string; description: string }> }>(`/projects/${id}/views/`),

  getArchitectureView: (id: string, viewType: string) =>
    apiFetch<import('@/components/views/explorer/explorerTypes').ArchitectureViewData>(`/projects/${id}/views/${viewType}`),

  exportArchitectureView: async (id: string, viewType: string, format: 'mermaid' | 'plantuml'): Promise<string> => {
    const url = `${API_BASE}/projects/${id}/views/${viewType}/export/${format}`;
    const response = await fetch(url, { headers: authHeaders() });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new APIError(
        errorData.detail || `Export failed: ${response.statusText}`,
        response.status,
        errorData
      );
    }
    return response.text();
  },

  // Architecture Doctor V2
  getDoctorFindings: (id: string) =>
    apiFetch<{ findings: DoctorFinding[]; total: number }>(`/projects/${id}/doctor`),

  exportSARIF: async (id: string): Promise<Blob> => {
    const url = `${API_BASE}/projects/${id}/export/sarif`;
    const response = await fetch(url, {
      method: 'GET',
      headers: { ...authHeaders() },
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new APIError(
        errorData.detail || `SARIF export failed: ${response.statusText}`,
        response.status,
        errorData,
      );
    }
    return response.blob();
  },

  exportFindingsCSV: async (id: string): Promise<Blob> => {
    const url = `${API_BASE}/projects/${id}/export/findings.csv`;
    const response = await fetch(url, {
      method: 'GET',
      headers: { ...authHeaders() },
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new APIError(
        errorData.detail || `CSV export failed: ${response.statusText}`,
        response.status,
        errorData,
      );
    }
    return response.blob();
  },

  exportInteractiveHtml: async (id: string): Promise<Blob> => {    const url = `${API_BASE}/projects/${id}/export/html-interactive`;
    const response = await fetch(url, {
      method: 'GET',
      headers: { ...authHeaders() },
    });
    if (!response.ok) {
      throw new APIError(`Interactive HTML export failed: ${response.statusText}`, response.status);
    }
    return response.blob();
  },

  getQualityGate: (id: string) =>
    apiFetch<{
      status: 'PASS' | 'WARN' | 'FAIL';
      passed: boolean;
      technical_debt_minutes: number;
      checks: Array<{
        id: string;
        label: string;
        actual: number;
        threshold: number;
        passed: boolean;
      }>;
    }>(`/projects/${id}/quality-gate`),

  getSourceSnippet: (
    id: string,
    path: string,
    startLine = 1,
    endLine = 120,
  ) =>
    apiFetch<{
      path: string;
      start_line: number;
      end_line: number;
      total_lines: number;
      lines: string[];
    }>(
      `/projects/${id}/source?path=${encodeURIComponent(path)}&start_line=${startLine}&end_line=${endLine}`,
    ),

  browseDirectory: (path = '') =>
    apiFetch<{
      current_path: string;
      parent_path: string | null;
      directories: Array<{ name: string; path: string; is_repo: boolean }>;
    }>(`/filesystem/browse?path=${encodeURIComponent(path)}`),
};

// ─── WebSocket ────────────────────────────────────────────────────────────────

export interface AnalysisMessage {
  type: 'progress' | 'complete' | 'error';
  progress?: number;
  message?: string;
  error?: string;
  model?: AnalysisModel;
}

/**
 * WebSocket connection for real-time analysis progress
 */
export async function createAnalysisWebSocket(
  projectId: string, 
  onMessage: (data: AnalysisMessage) => void
): Promise<WebSocket> {
  const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsHost = window.location.host;
  let query = '';
  if (API_TOKEN) {
    const { ticket } = await apiFetch<{ ticket: string }>(
      `/projects/${projectId}/ws-ticket`,
      { method: 'POST' }
    );
    query = `?ticket=${encodeURIComponent(ticket)}`;
  }
  const ws = new WebSocket(`${wsProtocol}//${wsHost}/ws/analysis/${projectId}${query}`);

  ws.onmessage = (event) => {
    try {
      const data: AnalysisMessage = JSON.parse(event.data);
      onMessage(data);
    } catch (err) {
      console.error('WebSocket message parse error:', err);
    }
  };

  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
  };

  return ws;
}

// ─── SSE progress stream (API-04) ─────────────────────────────────────────────
//
// EventSource cannot send an Authorization header, so when a token is
// configured we exchange it for the same short-lived ticket the WS path
// uses (?ticket=...). Returns null when EventSource is unavailable or the
// ticket request fails — callers fall back to polling /analysis/status.

export interface AnalysisStreamHandle {
  close: () => void;
  /** True once a frame arrived (the stream is really live). */
  connected: boolean;
}

export async function createAnalysisStream(
  projectId: string,
  onStatus: (status: AnalysisStatus) => void,
): Promise<AnalysisStreamHandle | null> {
  if (typeof EventSource === 'undefined') return null;
  let query = '';
  if (API_TOKEN) {
    try {
      const { ticket } = await apiFetch<{ ticket: string }>(
        `/projects/${projectId}/ws-ticket`,
        { method: 'POST' },
      );
      query = `?ticket=${encodeURIComponent(ticket)}`;
    } catch {
      return null;
    }
  }
  const source = new EventSource(`${API_BASE}/projects/${projectId}/analysis/stream${query}`);
  const handle: AnalysisStreamHandle = {
    connected: false,
    close: () => source.close(),
  };
  source.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data) as AnalysisStatus;
      handle.connected = true;
      onStatus(data);
    } catch {
      // Keep-alive comments (: done) never reach onmessage; ignore junk.
    }
  };
  source.onerror = () => {
    // EventSource auto-reconnects; the poll fallback in the hook decides
    // when to give up on the stream entirely.
    source.close();
  };
  return handle;
}

// ─── Utilities ────────────────────────────────────────────────────────────────

/**
 * Check if API is available
 */
export async function checkAPIAvailability(): Promise<boolean> {
  try {
    await api.health();
    return true;
  } catch {
    return false;
  }
}
