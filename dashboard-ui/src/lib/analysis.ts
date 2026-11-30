export interface LoadAnalysisModelOptions<T = unknown> {
  analysisUrl?: string;
  inlineModel?: T;
  fallbackModel?: T;
  signal?: AbortSignal;
}

interface RawMethodProfile {
  name?: string;
  intent?: unknown;
  explanation?: string;
  score?: number;
}

interface RawMethodObj {
  name: string;
  annotations?: string[];
  annotations_raw?: string[];
  description?: unknown;
  httpMethod?: string | null;
  signature?: string;
  parent_class?: string;
  path?: string;
  returnType?: string;
  return_type?: string;
  params?: unknown[];
  parameters?: unknown[];
  calls?: unknown[];
  method_calls?: unknown[];
  [key: string]: unknown;
}

interface RawEntity {
  name: string;
  type?: string;
  annotations?: string[];
  method_profiles?: RawMethodProfile[];
  methods?: Array<string | RawMethodObj>;
  fields?: Array<{ name: string; type: string }>;
  confidence?: number;
  file?: string;
  description?: unknown;
  [key: string]: unknown;
}

interface RawCall {
  from: string;
  to: string;
}

interface RawAnalysisInput {
  project_name?: string;
  metadata?: { project_name?: string; [key: string]: unknown };
  statistics?: Record<string, unknown>;
  entities?: {
    controllers?: RawEntity[];
    services?: RawEntity[];
    repositories?: RawEntity[];
    dtos?: RawEntity[];
  };
  endpoints?: unknown[];
  relations?: {
    calls?: RawCall[];
    dependencies?: unknown[];
  };
}

export async function loadAnalysisModel<T = unknown>({
  analysisUrl = '/analysis/model.json',
  inlineModel,
  fallbackModel,
  signal,
}: LoadAnalysisModelOptions<T> = {}): Promise<T> {
  if (inlineModel) {
    return inlineModel;
  }

  if (typeof window !== 'undefined' && window.__APKG_MODEL__) {
    return window.__APKG_MODEL__ as T;
  }

  if (fallbackModel) {
    try {
      const response = await fetch(analysisUrl, { signal });
      if (response.ok) {
        return (await response.json()) as T;
      }
    } catch (error) {
      if (fallbackModel) {
        return fallbackModel;
      }
      throw error;
    }
  }

  const response = await fetch(analysisUrl, { signal });
  if (!response.ok) {
    if (fallbackModel) {
      return fallbackModel;
    }
    throw new Error(`No se pudo cargar ${analysisUrl}`);
  }
  return (await response.json()) as T;
}

export function toDisplayText(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.map(toDisplayText).filter(Boolean).join(' · ');
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    return (
      toDisplayText(obj.summary) ||
      toDisplayText(obj.description) ||
      toDisplayText(obj.purpose) ||
      toDisplayText(obj.explanation) ||
      toDisplayText(obj.name)
    );
  }
  return '';
}

function _inferHttpMethod(methodName: string): string | null {
  const n = (methodName || '').toLowerCase();
  if (/^(get|find|list|fetch|search|retrieve|read|query|load)/.test(n)) return 'GET';
  if (/^(create|add|post|insert|save|register|new|publish|send)/.test(n)) return 'POST';
  if (/^(update|put|set|modify|edit|change|replace)/.test(n)) return 'PUT';
  if (/^(delete|remove|purge|clear|drop)/.test(n)) return 'DELETE';
  return null;
}

function _inferHttpMethodFromAnnotations(annotations: string[]): string | null {
  const normalized = (annotations || []).join(' ').toLowerCase();
  if (normalized.includes('getmapping')) return 'GET';
  if (normalized.includes('postmapping')) return 'POST';
  if (normalized.includes('putmapping')) return 'PUT';
  if (normalized.includes('deletemapping')) return 'DELETE';
  if (normalized.includes('patchmapping')) return 'PATCH';
  return null;
}

function _extractMappingPath(annotations: string[]): string {
  for (const annotation of annotations || []) {
    const match = String(annotation).match(/["'](\/[^"']*)["']/);
    if (match) return match[1];
  }
  return '';
}

function _normalizeEntity(
  entity: RawEntity,
  allCalls: RawCall[],
  allEntityNames: Set<string>,
) {
  const annotations = entity.annotations || [];
  const annotationFallbacks: Record<string, string> = {
    controller: '@Controller',
    service: '@Service',
    repository: '@Repository',
    dto: 'DTO',
  };
  const entityType = entity.type || '';
  const annotation =
    annotations.length > 0 ? annotations[0] : annotationFallbacks[entityType] || entityType;

  let basePath = '';
  const mappingAnn = annotations.find((a) => a && a.includes('RequestMapping'));
  if (mappingAnn) {
    const m = mappingAnn.match(/["'](\/[^"']*)["']/);
    if (m) basePath = m[1];
  }

  const transactional = annotations.some((a) => a && a.toLowerCase().includes('transactional'));

  const isImpl = /Impl$/i.test(entity.name);
  const interfaceName = isImpl ? entity.name.replace(/Impl$/i, '') : null;
  const interfaceExists = interfaceName != null && allEntityNames.has(interfaceName);

  const profileMap: Record<string, RawMethodProfile> = Object.fromEntries(
    (entity.method_profiles || []).filter((p): p is RawMethodProfile & { name: string } => Boolean(p.name)).map((p) => [p.name, p]),
  );

  const methods = (entity.methods || []).map((nameOrObj) => {
    if (typeof nameOrObj === 'object' && nameOrObj !== null) {
      const mAnnotations = nameOrObj.annotations || [];
      const annotationsRaw = nameOrObj.annotations_raw || [];
      return {
        ...nameOrObj,
        description: toDisplayText(nameOrObj.description),
        httpMethod:
          nameOrObj.httpMethod ||
          _inferHttpMethodFromAnnotations([...mAnnotations, ...annotationsRaw]) ||
          _inferHttpMethod(nameOrObj.name),
        signature:
          nameOrObj.signature || `${nameOrObj.parent_class || entity.name}.${nameOrObj.name}()`,
        path: nameOrObj.path || _extractMappingPath(annotationsRaw),
        returnType: nameOrObj.returnType || nameOrObj.return_type || 'void',
        params: nameOrObj.params || nameOrObj.parameters || [],
        calls: nameOrObj.calls || nameOrObj.method_calls || [],
      };
    }
    const name = nameOrObj;
    const profile = profileMap[name] || {};
    return {
      name,
      description: toDisplayText(profile.intent),
      explanation: profile.explanation || '',
      score: profile.score || 0.5,
      httpMethod: _inferHttpMethod(name),
      signature: `${entity.name}.${name}()`,
      returnType: 'void',
      params: [],
      annotations: [],
      calls: [],
    };
  });

  const fields =
    entity.type === 'dto'
      ? [
          ...new Map(
            (entity.methods || [])
              .filter((n): n is string => typeof n === 'string' && /^(get|is)[A-Z]/.test(n))
              .map((n) => {
                const raw = n.replace(/^(get|is)/, '');
                const fieldName = raw.charAt(0).toLowerCase() + raw.slice(1);
                return [fieldName, { name: fieldName, type: '?' }] as const;
              }),
          ).values(),
        ]
      : entity.fields || [];

  const entityName = entity.name;
  const dependencies = [
    ...new Set(allCalls.filter((c) => c.from === entityName).map((c) => c.to)),
  ];
  const usedBy = [...new Set(allCalls.filter((c) => c.to === entityName).map((c) => c.from))];

  const rawConf = entity.confidence;
  const confidence =
    rawConf != null ? (rawConf <= 1 ? Math.round(rawConf * 100) : Math.round(rawConf)) : 0;

  const isGenerated = typeof entity.file === 'string' && entity.file.includes('generated-sources');

  return {
    ...entity,
    description: toDisplayText(entity.description),
    annotation,
    basePath,
    transactional,
    isImpl,
    interfaceName,
    interfaceExists,
    methods,
    fields,
    dependencies,
    usedBy,
    usedIn: usedBy,
    confidence,
    isGenerated,
  };
}

export function normalizeAnalysisModel(input: RawAnalysisInput | null | undefined) {
  const model = input || {};
  const entities = model.entities || {};
  const calls = (model.relations || {}).calls || [];
  const allEntityNames = new Set(
    [
      ...(entities.controllers || []),
      ...(entities.services || []),
      ...(entities.repositories || []),
      ...(entities.dtos || []),
    ]
      .map((e) => e.name)
      .filter(Boolean),
  );
  const norm = (list?: RawEntity[]) =>
    (list || []).map((e) => _normalizeEntity(e, calls, allEntityNames));
  return {
    project_name: model.metadata?.project_name || model.project_name || 'APKG Dashboard',
    statistics: model.statistics || {},
    metadata: model.metadata || {},
    entities: {
      controllers: norm(entities.controllers),
      services: norm(entities.services),
      repositories: norm(entities.repositories),
      dtos: norm(entities.dtos),
    },
    endpoints: model.endpoints || [],
    relations: model.relations || { calls: [], dependencies: [] },
  };
}
