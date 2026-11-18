import type { AnalysisModel, Entity, Method, EntityStereotype } from '@/types';

// ─── Load Options ─────────────────────────────────────────────────────────────

export interface LoadAnalysisModelOptions {
  analysisUrl?: string;
  inlineModel?: AnalysisModel;
  fallbackModel?: AnalysisModel;
  signal?: AbortSignal;
}

// ─── Method Profile ───────────────────────────────────────────────────────────

interface MethodProfile {
  name: string;
  intent?: string;
  explanation?: string;
  score?: number;
}

// ─── Entity Input (raw from API) ──────────────────────────────────────────────

interface RawEntity {
  name: string;
  type?: EntityStereotype;
  annotations?: string[];
  methods?: (string | Method)[];
  fields?: Array<{ name: string; type?: string }>;
  method_profiles?: MethodProfile[];
  file?: string;
  confidence?: number;
  // Enriched fields (Fases 2A-2D)
  coupling_metrics?: Entity['coupling_metrics'];
  cohesion_metrics?: Entity['cohesion_metrics'];
  description?: string;
  package?: string;
  extends?: string;
  implements?: string[];
  visibility?: Entity['visibility'];
}

// ─── Call Relation ────────────────────────────────────────────────────────────

interface CallRelation {
  from: string;
  to: string;
}

// ─── Load Model ───────────────────────────────────────────────────────────────

export async function loadAnalysisModel(options: LoadAnalysisModelOptions = {}): Promise<AnalysisModel> {
  const { analysisUrl = '/analysis/model.json', inlineModel, fallbackModel, signal } = options;

  if (inlineModel) {
    return inlineModel;
  }

  if (typeof window !== 'undefined' && (window as any).__APKG_MODEL__) {
    return (window as any).__APKG_MODEL__;
  }

  if (fallbackModel) {
    try {
      const response = await fetch(analysisUrl, { signal });
      if (response.ok) {
        return await response.json();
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
  return response.json();
}

// ─── Infer HTTP Method ────────────────────────────────────────────────────────

function _inferHttpMethod(methodName: string): 'GET' | 'POST' | 'PUT' | 'DELETE' | undefined {
  const n = methodName.toLowerCase();
  if (/^(get|find|list|fetch|search|retrieve|read|query|load)/.test(n)) return 'GET';
  if (/^(create|add|post|insert|save|register|new|publish|send)/.test(n)) return 'POST';
  if (/^(update|put|set|modify|edit|change|replace)/.test(n)) return 'PUT';
  if (/^(delete|remove|purge|clear|drop)/.test(n)) return 'DELETE';
  return undefined;
}

// ─── Normalize Entity ─────────────────────────────────────────────────────────

function _normalizeEntity(
  entity: RawEntity,
  allCalls: CallRelation[],
  allEntityNames: Set<string>
): Entity {
  const annotations = entity.annotations || [];
  
  // Best single annotation for display; fall back to type-based default
  const _annotationFallbacks: Record<EntityStereotype, string> = {
    controller: '@Controller',
    service: '@Service',
    repository: '@Repository',
    dto: 'DTO',
    config: '@Configuration',
    mapper: '@Mapper',
    entity: '@Entity',
    unknown: '',
  };
  
  const annotation = annotations.length > 0 
    ? annotations[0] 
    : (_annotationFallbacks[entity.type || 'unknown'] || entity.type || '');

  // Extract base path from @RequestMapping
  let basePath = '';
  const mappingAnn = annotations.find((a) => a && a.includes('RequestMapping'));
  if (mappingAnn) {
    const m = mappingAnn.match(/["'](\/[^"']*)["']/);
    if (m) basePath = m[1] || '';
  }

  const transactional = annotations.some((a) => a && a.toLowerCase().includes('transactional'));

  // Impl/Interface detection
  const isImpl = /Impl$/i.test(entity.name);
  const interfaceName = isImpl ? entity.name.replace(/Impl$/i, '') : null;
  const interfaceExists = interfaceName != null && allEntityNames.has(interfaceName);

  // Build profile lookup
  const profileMap = new Map(
    (entity.method_profiles || []).map((p) => [p.name, p])
  );

  // Enrich methods from string[] to Method[]
  const methods: Method[] = (entity.methods || []).map((nameOrObj) => {
    if (typeof nameOrObj === 'object' && nameOrObj !== null) return nameOrObj;
    
    const name = nameOrObj;
    const profile = profileMap.get(name);
    
    return {
      name,
      description: profile?.intent || '',
      explanation: profile?.explanation || '',
      score: profile?.score || 0.5,
      httpMethod: _inferHttpMethod(name),
      signature: `${entity.name}.${name}()`,
      returnType: 'void',
      params: [],
      annotations: [],
      calls: [],
    } as Method;
  });

  // Infer DTO fields from getter method names
  const fields = entity.type === 'dto'
    ? Array.from(
        new Map(
          (entity.methods || [])
            .filter((n): n is string => typeof n === 'string' && /^(get|is)[A-Z]/.test(n))
            .map((n) => {
              const raw = n.replace(/^(get|is)/, '');
              const fieldName = raw.charAt(0).toLowerCase() + raw.slice(1);
              return [fieldName, { name: fieldName, type: '?' }];
            })
        ).values()
      )
    : (entity.fields || []);

  // Dependencies and usedBy from relations.calls
  const entityName = entity.name;
  const dependencies = Array.from(
    new Set(allCalls.filter((c) => c.from === entityName).map((c) => c.to))
  );
  const usedBy = Array.from(
    new Set(allCalls.filter((c) => c.to === entityName).map((c) => c.from))
  );

  // Confidence as 0-100 integer
  const rawConf = entity.confidence;
  const confidence = rawConf != null 
    ? (rawConf <= 1 ? Math.round(rawConf * 100) : Math.round(rawConf)) 
    : 0;

  const isGenerated = typeof entity.file === 'string' && entity.file.includes('generated-sources');

  return {
    name: entity.name,
    stereotype: entity.type || 'unknown',
    file_path: entity.file,
    methods,
    fields,
    annotations,
    annotation,
    basePath,
    transactional,
    isImpl,
    interfaceName,
    interfaceExists,
    dependencies,
    usedBy,
    usedIn: usedBy,
    confidence,
    isGenerated,
    // Enriched fields from Fases 2A-2D (preserved as-is)
    coupling_metrics: entity.coupling_metrics || undefined,
    cohesion_metrics: entity.cohesion_metrics || undefined,
    description: entity.description || undefined,
    package: entity.package || undefined,
    extends: entity.extends || undefined,
    implements: entity.implements || undefined,
    visibility: entity.visibility || undefined,
  } as Entity;
}

// ─── Normalize Analysis Model ─────────────────────────────────────────────────

export function normalizeAnalysisModel(input?: Partial<AnalysisModel>): AnalysisModel {
  const model = input || {};
  const entities = model.entities || { controllers: [], services: [], repositories: [], dtos: [] };
  const calls: CallRelation[] = (model as any).relations?.calls || [];
  
  // Collect all entity names for Impl→Interface resolution
  const allEntityNames = new Set(
    [
      ...(entities.controllers || []),
      ...(entities.services || []),
      ...(entities.repositories || []),
      ...(entities.dtos || []),
    ]
      .map((e) => (e as RawEntity).name)
      .filter(Boolean)
  );

  const norm = (list: RawEntity[] = []) => list.map((e) => _normalizeEntity(e, calls, allEntityNames));

  return {
    metadata: model.metadata || {
      project_name: model.project_name || 'APKG Dashboard',
      language: 'java',
    },
    project_name: model.metadata?.project_name || model.project_name || 'APKG Dashboard',
    entities: {
      controllers: norm(entities.controllers as RawEntity[]),
      services: norm(entities.services as RawEntity[]),
      repositories: norm(entities.repositories as RawEntity[]),
      dtos: norm(entities.dtos as RawEntity[]),
    },
    architecture_analysis: model.architecture_analysis || undefined,
    stack: model.stack,
    endpoints: model.endpoints,
  };
}
