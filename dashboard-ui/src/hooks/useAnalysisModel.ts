import { useState, useEffect, useCallback, useRef } from 'react';
import type { AnalysisModel, Entity, EntityStereotype, Method } from '../types';
import { api, createAnalysisStream, type AnalysisStatus } from '../lib/api';
import { useDashboardStore } from '../state/dashboardStore';
import { toast } from '../state/toastStore';
import { translations } from '../i18n/translations';
import { apkgModel } from '../generated/apkg-model';

/** In-memory model cache keyed by projectId */
const modelCache = new Map<string, AnalysisModel>();

interface UseAnalysisModelReturn {
  model: AnalysisModel | null;
  isLoading: boolean;
  error: Error | null;
  analysisStatus: 'idle' | 'running' | 'completed' | 'failed' | 'pending';
  /** Structured stage progress (AN-19); null when the API does not report it. */
  progress: {
    percent: number;
    stage?: string;
    stageIndex?: number;
    stageTotal?: number;
    filesDone?: number;
    filesTotal?: number;
    message?: string;
  } | null;
  runAnalysis: () => Promise<void>;
  reload: () => void;
}

/** Raw record shapes accepted by the model normalizer below. */
type RawRecord = Record<string, unknown>;

interface RawClass {
  name?: string;
  stereotype?: string;
  type?: string;
  package?: string;
  file?: string;
  file_path?: string;
  methods?: unknown;
  dependencies?: unknown;
  endpoints?: unknown;
  LOC?: number;
  loc?: number;
  lines_of_code?: number;
  complexity?: number;
  cyclomaticComplexity?: number;
  coupling?: number;
  coupling_metrics?: { fan_in?: number; fan_out?: number };
  source_span?: { start_line?: number; end_line?: number };
  [key: string]: unknown;
}

interface RawModelData {
  project?: { name?: string; lastAnalysis?: string; version?: string };
  project_name?: string;
  metadata?: Record<string, unknown>;
  entities?: Record<string, unknown>;
  components?: unknown;
  universal?: { classes?: RawClass[] };
  summary?: Record<string, unknown>;
  insights?: unknown;
  risks?: unknown;
  architecture_analysis?: Record<string, unknown>;
  architecture_score?: Record<string, unknown>;
  [key: string]: unknown;
}

/** Try loading a static JSON file for a project ID (dev/demo mode). */
async function tryStaticModel(id: string): Promise<RawModelData | null> {
  // The static-mode bootstrap stores the embedded model in sessionStorage.
  try {
    const stored = sessionStorage.getItem('staticProject');
    if (stored) {
      const project = JSON.parse(stored);
      if (project?.model && (project.id === id || id === 'static-project')) {
        return project.model;
      }
    }
  } catch {
    // Ignore malformed session data and continue with file fallbacks.
  }

  // Try project-specific file first: /{projectId}-model.json
  try {
    const res = await fetch(`/${id}-model.json`);
    if (res.ok) return await res.json();
  } catch {}
  // Only the legacy static-project falls back to the generic /model.json
  if (id === 'static-project') {
    try {
      const res = await fetch('/model.json');
      if (res.ok) return await res.json();
    } catch {}
  }

  // The Vite pipeline embeds the generated model directly in the bundle.
  if (apkgModel) {
    return apkgModel as unknown as RawModelData;
  }
  return null;
}

function transformModel(data: RawModelData | null | undefined): AnalysisModel {
  if (!data) return {
    project_name: 'Unknown',
    entities: { controllers: [], services: [], repositories: [], dtos: [] },
  };

  // Extract classes list for metric lookup
  const classes: RawClass[] = data.universal?.classes || [];
  const classMap = new Map<string, RawClass>();
  classes.forEach((c) => {
    if (c.name) {
      classMap.set(c.name, c);
    }
  });

  const getMetrics = (name: string, fallback: RawClass = {}) => {
    const cls = classMap.get(name);
    const span = cls?.source_span || fallback.source_span;
    const spanLoc =
      span?.start_line && span?.end_line ? Math.max(0, span.end_line - span.start_line + 1) : 0;
    if (!cls) {
      return {
        LOC: fallback.LOC || fallback.loc || spanLoc || fallback.lines_of_code || 0,
        complexity: fallback.complexity || 0,
        coupling: fallback.coupling || 0,
      };
    }
    const fanIn = cls.coupling_metrics?.fan_in || 0;
    const fanOut = cls.coupling_metrics?.fan_out || 0;
    return {
      LOC:
        cls.LOC ||
        cls.loc ||
        spanLoc ||
        cls.lines_of_code ||
        fallback.LOC ||
        fallback.loc ||
        fallback.lines_of_code ||
        0,
      complexity: cls.complexity || cls.cyclomaticComplexity || fallback.complexity || 0,
      coupling: cls.coupling || (fanIn + fanOut) || fallback.coupling || 0,
    };
  };

  const commonMethods = {
    controller: ['get', 'post', 'put', 'delete', 'patch', 'getById', 'create', 'update', 'remove', 'list', 'find', 'search'],
    service: ['process', 'calculate', 'validate', 'transform', 'handle', 'execute', 'save', 'retrieve', 'delete', 'update', 'find', 'search'],
    repository: ['findAll', 'findById', 'save', 'delete', 'update', 'query', 'count', 'exists', 'deleteAll', 'findByName'],
    dto: ['getters', 'setters', 'toString', 'equals', 'hashCode'],
    default: ['execute', 'run', 'process', 'handle', 'get', 'set', 'find', 'create', 'update', 'delete']
  };

  const getMethodName = (type: string, index: number): string => {
    const methods = commonMethods[type as keyof typeof commonMethods] || commonMethods.default;
    return methods[index % methods.length] || '';
  };

  const projectName = data.project?.name || data.project_name || 'Unknown Project';
  const summary = (data.summary || {}) as AnalysisModel['summary'] & Record<string, unknown>;
  // If the model already has entities (real analysis mode), enrich them with class metrics
  let entities = data.entities as Record<string, unknown> | undefined;
  const hasEntities = entities && Object.values(entities).some((arr) => Array.isArray(arr) && arr.length > 0);

  if (entities && !hasEntities && classes.length > 0) {
    const controllers: RawClass[] = [];
    const services: RawClass[] = [];
    const repositories: RawClass[] = [];
    const dtos: RawClass[] = [];

    classes.forEach((cls) => {
      const name = (cls.name || '').toLowerCase();
      const stereotype = (cls.stereotype || '').toLowerCase();
      if (name.includes('controller') || name.includes('resource') || stereotype === 'controller' || (Array.isArray(cls.endpoints) && cls.endpoints.length > 0)) {
        controllers.push(cls);
      } else if (name.includes('repository') || name.includes('dao') || name.includes('mapper') || stereotype === 'repository') {
        repositories.push(cls);
      } else if (name.includes('service') || name.includes('manager') || name.includes('handler') || stereotype === 'service') {
        services.push(cls);
      } else {
        dtos.push(cls);
      }
    });

    entities = { controllers, services, repositories, dtos };
  }

  if (entities) {
    const enrichedEntities: Record<string, unknown[]> = {};
    for (const [key, list] of Object.entries(entities)) {
      if (!Array.isArray(list)) {
        enrichedEntities[key] = [];
        continue;
      }
      enrichedEntities[key] = list.map((raw) => {
        const e = (raw ?? {}) as RawClass;
        const metrics = getMetrics(e.name || '', e);
        const file_path = e.file || e.file_path || `${e.name || 'entity'}.java`;
        return {
          ...e,
          file_path,
          LOC: metrics.LOC,
          complexity: metrics.complexity,
          coupling: metrics.coupling,
        };
      });
    }
    const scoreObj = (data.architecture_analysis?.score ||
      data.summary?.archScore ||
      data.architecture_score ||
      {}) as {
      overall?: number;
      overall_score?: number;
      grade?: string;
      overall_grade?: string;
      dimensions?: Record<string, unknown>;
    };
    return {
      ...data,
      entities: enrichedEntities,
      architecture_analysis: {
        ...data.architecture_analysis,
        score: {
          overall: scoreObj.overall ?? scoreObj.overall_score ?? 0,
          grade: scoreObj.grade || scoreObj.overall_grade || 'N/A',
          dimensions: scoreObj.dimensions || {},
        }
      }
    } as unknown as AnalysisModel;
  }

  // Fallback to components mapping (static/demo mode)
  const components: RawClass[] = Array.isArray(data.components) ? (data.components as RawClass[]) : [];

  const mapByType = (type: string, stereotype: EntityStereotype, extra?: (c: RawClass) => Partial<Entity>) =>
    components.filter((c) => c.type === type).map((c): Entity => {
      const componentName = c.name || '';
      const metrics = getMetrics(componentName, c);
      
      // Heuristic dependencies for static mode
      const deps: string[] = [];
      const prefix = componentName.replace(/(Controller|Service|Repository|DTO)$/, '');
      if (type === 'Controller') {
        deps.push(`${prefix}Service`);
      } else if (type === 'Service') {
        deps.push(`${prefix}Repository`);
        if (componentName === 'OrderService') {
          deps.push('PaymentService', 'InventoryService', 'NotificationService');
        } else if (componentName === 'PaymentService') {
          deps.push('OrderService');
        } else if (componentName === 'CartService' || componentName === 'ReviewService') {
          deps.push('ProductService');
        }
      }

      const methods: Method[] = Array.isArray(c.methods)
        ? (c.methods as Method[])
        : Array(typeof c.methods === 'number' ? c.methods : 0)
            .fill(null)
            .map((_, i) => ({
              name: `${getMethodName(type.toLowerCase(), i)}()`,
              visibility: 'public' as const,
            }));

      return {
        name: componentName,
        stereotype,
        package: typeof c.package === 'string' ? c.package : undefined,
        file_path: c.file || c.file_path || `${componentName}.java`,
        methods,
        visibility: 'public' as const,
        dependencies: deps,
        LOC: metrics.LOC,
        complexity: metrics.complexity,
        ...(extra ? extra(c) : {}),
      };
    });

  const scoreObj = (data.summary?.archScore || data.architecture_score || {}) as {
    overall?: number;
    overall_score?: number;
    grade?: string;
    overall_grade?: string;
    dimensions?: Record<string, unknown>;
  };
  return {
    project_name: projectName,
    metadata: {
      timestamp: data.project?.lastAnalysis || summary.timestamp || new Date().toISOString(),
      version: data.project?.version || '1.0.0',
      project_name: projectName,
    },
    entities: {
      controllers: mapByType('Controller', 'controller', (c) => ({
        endpoints: Array(typeof c.endpoints === 'number' ? c.endpoints : 0)
          .fill(null)
          .map((_, i) => ({
            path: `/endpoint${i}`, method: 'GET',
          })),
      })),
      services: mapByType('Service', 'service'),
      repositories: mapByType('Repository', 'repository'),
      dtos: mapByType('DTO', 'dto'),
    },
    summary,
    architecture_analysis: {
      score: {
        overall: scoreObj.overall ?? scoreObj.overall_score ?? 0,
        grade: scoreObj.grade || scoreObj.overall_grade || 'N/A',
        dimensions: scoreObj.dimensions || {},
      },
      insights: data.insights || [],
      smells: {
        detected: (Array.isArray(data.risks) ? data.risks : []) as never[],
        summary: {
          total_smells: Array.isArray(data.risks) ? data.risks.length : 0,
          by_severity: {},
          by_type: {},
          allDetected: (Array.isArray(data.risks) ? data.risks : []) as never[],
        }
      }
    }
  } as unknown as AnalysisModel;
}

export function useAnalysisModel(projectId: string = 'ecommerce-api'): UseAnalysisModelReturn {
  const [model, setModel] = useState<AnalysisModel | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [analysisStatus, setAnalysisStatus] = useState<'idle' | 'running' | 'completed' | 'failed' | 'pending'>('idle');
  const [progress, setProgress] = useState<UseAnalysisModelReturn['progress']>(null);

  const storeAnalysisData = useDashboardStore((s) => s.setAnalysisData);

  const loadModel = useCallback(async (id: string, force = false) => {
    if (force) {
      modelCache.delete(id);
    }
    // Check in-memory cache first
    const cached = modelCache.get(id);
    if (cached && !force) {
      setModel(cached);
      storeAnalysisData(cached);
      setAnalysisStatus('completed');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    const isStaticModeActive = sessionStorage.getItem('isStaticMode') === 'true';

    // Static builds have no backend: resolve the embedded model before any API call.
    if (isStaticModeActive) {
      try {
        const staticProjectsStr = sessionStorage.getItem('staticProjects');
        if (staticProjectsStr) {
          const staticProjects: unknown = JSON.parse(staticProjectsStr);
          const projObj = Array.isArray(staticProjects)
            ? (staticProjects.find(
                (p): p is { id: string; name: string; path?: string } =>
                  typeof p === 'object' && p !== null && (p as { id?: unknown }).id === id,
              ) ?? null)
            : null;
          if (projObj) {
            const baseStatic = await tryStaticModel(id);
            if (baseStatic) {
              const customizedData = {
                ...baseStatic,
                project_name: projObj.name,
                metadata: {
                  ...baseStatic.metadata,
                  project_name: projObj.name,
                  project_path: projObj.path,
                },
              };
              const transformed = transformModel(customizedData);
              modelCache.set(id, transformed);
              setModel(transformed);
              storeAnalysisData(transformed);
              setAnalysisStatus('completed');
              setIsLoading(false);
              return;
            }
          }
        }
      } catch (e) {
        console.error('Error loading static project model:', e);
      }

      const staticData = await tryStaticModel(id);
      if (staticData) {
        const transformed = transformModel(staticData);
        modelCache.set(id, transformed);
        setModel(transformed);
        storeAnalysisData(transformed);
        setAnalysisStatus('completed');
        setIsLoading(false);
        return;
      }

      setModel({
        project_name: id,
        metadata: { timestamp: new Date().toISOString(), version: '0.0.0' },
        entities: { controllers: [], services: [], repositories: [], dtos: [] },
        summary: {},
      } as unknown as AnalysisModel);
      setIsLoading(false);
      return;
    }

    // 1. Try the real backend API
    try {
      const [realModel, project] = await Promise.all([
        api.getProjectModel(id),
        api.getProject(id).catch(() => null),
      ]);
      if (realModel && (realModel.entities || realModel.universal?.classes)) {
        const namedModel = project?.name
          ? {
              ...realModel,
              project_name: realModel.project_name || project.name,
              metadata: {
                ...(realModel.metadata || {}),
                project_name: realModel.metadata?.project_name || project.name,
              },
            }
          : realModel;
        const transformed = transformModel(namedModel as unknown as RawModelData);
        modelCache.set(id, transformed);
        setModel(transformed);
        storeAnalysisData(transformed);
        setAnalysisStatus('completed');
        setIsLoading(false);
        return;
      }
    } catch (apiErr) {
      const err = apiErr as { status?: number; data?: { detail?: string } } | null;
      if (err?.status === 404) {
        console.log(`No model found for "${id}" — analysis may not have been run yet`);
        if (err.data?.detail?.includes('project')) {
          setAnalysisStatus('pending');
        }
      }
    }

    // 2. Check if analysis is already running or failed
    try {
      const status = await api.getAnalysisStatus(id);
      if (status.status === 'running' || status.status === 'pending') {
        setAnalysisStatus('running');
        setIsLoading(true);
        return;
      }
      if (status.status === 'failed') {
        setAnalysisStatus('failed');
        setError(new Error(status.message || 'Analysis failed'));
        setIsLoading(false);
        return;
      }
    } catch {}

    const staticData = await tryStaticModel(id);
    if (staticData) {
      const transformed = transformModel(staticData);
      modelCache.set(id, transformed);
      setModel(transformed);
      storeAnalysisData(transformed);
      setAnalysisStatus('completed');
      setIsLoading(false);
      return;
    }

    // 4. Empty model (no analysis yet)
    setModel({
      project_name: id,
      metadata: { timestamp: new Date().toISOString(), version: '0.0.0' },
      entities: { controllers: [], services: [], repositories: [], dtos: [] },
      summary: {},
    } as unknown as AnalysisModel);
    setIsLoading(false);
  }, [storeAnalysisData]);

  useEffect(() => {
    loadModel(projectId);
  }, [projectId, loadModel]);

  const notifiedRef = useRef<string | null>(null);

  const notifyFinished = useCallback(
    (kind: 'completed' | 'failed' | 'cancelled') => {
      const key = `${projectId}:${kind}`;
      if (notifiedRef.current === key) return;
      notifiedRef.current = key;
      const locale = useDashboardStore.getState().locale;
      const dict = (translations[locale] ?? translations.es) as Record<string, unknown>;
      const topbar = (dict.topbar ?? {}) as Record<string, string>;
      const projectName = model?.project_name || projectId;
      if (kind === 'completed') {
        toast.success(topbar.analysisDoneTitle ?? 'Analysis complete', {
          description: (topbar.analysisDoneDescription ?? '{project} is up to date.').replace(
            '{project}',
            projectName,
          ),
          duration: 6000,
        });
        if (typeof document !== 'undefined') {
          document.title = document.title.replace(/^\u2713\s*/, '');
        }
      } else if (kind === 'failed') {
        toast.error(topbar.analysisFailedTitle ?? 'Analysis failed', { duration: 8000 });
      } else {
        toast.info(topbar.analysisCancelledTitle ?? 'Analysis cancelled');
      }
    },
    [model?.project_name, projectId],
  );

  // Track analysis progress: SSE stream first (API-04), polling fallback.
  // Both transports feed the same handler so completion/failure handling
  // (toasts, model reload) lives in exactly one place.
  useEffect(() => {
    if (analysisStatus !== 'running' && analysisStatus !== 'pending') return;

    let cancelled = false;
    let streamHandle: { close: () => void; connected: boolean } | null = null;
    let interval: ReturnType<typeof setInterval> | null = null;

    const applyStatus = (status: AnalysisStatus) => {
      if (cancelled) return;
      if (status.status === 'completed') {
        streamHandle?.close();
        if (interval) clearInterval(interval);
        setAnalysisStatus('idle');
        notifyFinished('completed');
        loadModel(projectId, true);
      } else if (status.status === 'failed') {
        streamHandle?.close();
        if (interval) clearInterval(interval);
        setAnalysisStatus('failed');
        notifyFinished('failed');
        setError(new Error(status.message || status.error || 'Analysis failed'));
      } else if (status.status === 'running' || status.status === 'pending') {
        setAnalysisStatus('running');
        setProgress({
          percent: status.percent ?? 0,
          stage: status.stage,
          stageIndex: status.stageIndex,
          stageTotal: status.stageTotal,
          filesDone: status.filesDone,
          filesTotal: status.filesTotal,
          message: status.progress ?? status.message,
        });
      }
    };

    const startPolling = () => {
      if (interval || cancelled) return;
      interval = setInterval(async () => {
        try {
          const status = await api.getAnalysisStatus(projectId);
          // Once the SSE stream proved live, drop polling for good.
          if (streamHandle?.connected) {
            if (interval) clearInterval(interval);
            interval = null;
            return;
          }
          applyStatus(status);
        } catch {
          if (interval) clearInterval(interval);
          if (!cancelled && !streamHandle?.connected) {
            setAnalysisStatus('idle');
            loadModel(projectId, true);
          }
        }
      }, 2000);
    };

    createAnalysisStream(projectId, applyStatus)
      .then((handle) => {
        if (cancelled) {
          handle?.close();
          return;
        }
        streamHandle = handle;
        // Polling runs until the first SSE frame proves the stream live
        // (covers EventSource-less environments and proxy failures).
        startPolling();
      })
      .catch(() => {
        if (!cancelled) startPolling();
      });

    return () => {
      cancelled = true;
      streamHandle?.close();
      if (interval) clearInterval(interval);
    };
  }, [analysisStatus, projectId, loadModel, notifyFinished]);

  const runAnalysis = useCallback(async () => {
    modelCache.delete(projectId);
    notifiedRef.current = null;
    setAnalysisStatus('running');
    try {
      await api.startAnalysis(projectId);
    } catch (err) {
      setAnalysisStatus('idle');
      setError(err instanceof Error ? err : new Error(String(err)));
      loadModel(projectId, true);
    }
  }, [projectId]);

  const reload = useCallback(() => {
    loadModel(projectId, true);
  }, [projectId, loadModel]);

  return { model, isLoading, error, analysisStatus, progress, runAnalysis, reload };
}
