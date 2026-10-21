export async function loadAnalysisModel({ analysisUrl = '/analysis/model.json', inlineModel, fallbackModel, signal } = {}) {
  if (inlineModel) {
    return inlineModel;
  }

  if (typeof window !== 'undefined' && window.__APKG_MODEL__) {
    return window.__APKG_MODEL__;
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

export function toDisplayText(value) {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.map(toDisplayText).filter(Boolean).join(' · ');
  if (typeof value === 'object') {
    return toDisplayText(value.summary)
      || toDisplayText(value.description)
      || toDisplayText(value.purpose)
      || toDisplayText(value.explanation)
      || toDisplayText(value.name);
  }
  return '';
}

function _inferHttpMethod(methodName) {
  const n = (methodName || '').toLowerCase();
  if (/^(get|find|list|fetch|search|retrieve|read|query|load)/.test(n)) return 'GET';
  if (/^(create|add|post|insert|save|register|new|publish|send)/.test(n)) return 'POST';
  if (/^(update|put|set|modify|edit|change|replace)/.test(n)) return 'PUT';
  if (/^(delete|remove|purge|clear|drop)/.test(n)) return 'DELETE';
  return null;
}

function _inferHttpMethodFromAnnotations(annotations) {
  const normalized = (annotations || []).join(' ').toLowerCase();
  if (normalized.includes('getmapping')) return 'GET';
  if (normalized.includes('postmapping')) return 'POST';
  if (normalized.includes('putmapping')) return 'PUT';
  if (normalized.includes('deletemapping')) return 'DELETE';
  if (normalized.includes('patchmapping')) return 'PATCH';
  return null;
}

function _extractMappingPath(annotations) {
  for (const annotation of annotations || []) {
    const match = String(annotation).match(/["'](\/[^"']*)["']/);
    if (match) return match[1];
  }
  return '';
}

function _normalizeEntity(entity, allCalls, allEntityNames) {
  const annotations = entity.annotations || [];
  // Best single annotation for display; fall back to type-based default
  const _annotationFallbacks = { controller: '@Controller', service: '@Service', repository: '@Repository', dto: 'DTO' };
  const annotation = annotations.length > 0 ? annotations[0] : (_annotationFallbacks[entity.type] || entity.type);

  // Extract base path from @RequestMapping (e.g. @RequestMapping("/api/v1")
  let basePath = '';
  const mappingAnn = annotations.find((a) => a && a.includes('RequestMapping'));
  if (mappingAnn) {
    const m = mappingAnn.match(/["'](\/[^"']*)["']/);
    if (m) basePath = m[1];
  }

  const transactional = annotations.some((a) => a && a.toLowerCase().includes('transactional'));

  // Impl/Interface detection
  const isImpl = /Impl$/i.test(entity.name);
  const interfaceName = isImpl ? entity.name.replace(/Impl$/i, '') : null;
  const interfaceExists = interfaceName != null && allEntityNames.has(interfaceName);

  // Build profile lookup
  const profileMap = Object.fromEntries((entity.method_profiles || []).map((p) => [p.name, p]));

  // Enrich methods from string[] to object[]
  const methods = (entity.methods || []).map((nameOrObj) => {
    if (typeof nameOrObj === 'object' && nameOrObj !== null) {
      const annotations = nameOrObj.annotations || [];
      const annotationsRaw = nameOrObj.annotations_raw || [];
      return {
        ...nameOrObj,
        description: toDisplayText(nameOrObj.description),
        httpMethod: nameOrObj.httpMethod || _inferHttpMethodFromAnnotations([...annotations, ...annotationsRaw]) || _inferHttpMethod(nameOrObj.name),
        signature: nameOrObj.signature || `${nameOrObj.parent_class || entity.name}.${nameOrObj.name}()`,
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

  // Infer DTO fields from getter method names (getName → { name: 'name', type: '?' })
  const fields = entity.type === 'dto'
    ? [...new Map(
        (entity.methods || [])
          .filter((n) => typeof n === 'string' && /^(get|is)[A-Z]/.test(n))
          .map((n) => {
            const raw = n.replace(/^(get|is)/, '');
            const fieldName = raw.charAt(0).toLowerCase() + raw.slice(1);
            return [fieldName, { name: fieldName, type: '?' }];
          }),
      ).values()]
    : (entity.fields || []);

  // Dependencies and usedBy from relations.calls
  const entityName = entity.name;
  const dependencies = [...new Set(allCalls.filter((c) => c.from === entityName).map((c) => c.to))];
  const usedBy = [...new Set(allCalls.filter((c) => c.to === entityName).map((c) => c.from))];

  // Confidence as 0-100 integer
  const rawConf = entity.confidence;
  const confidence = rawConf != null ? (rawConf <= 1 ? Math.round(rawConf * 100) : Math.round(rawConf)) : 0;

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

export function normalizeAnalysisModel(input) {
  const model = input || {};
  const entities = model.entities || {};
  const calls = (model.relations || {}).calls || [];
  // Collect all entity names for Impl→Interface resolution
  const allEntityNames = new Set(
    [
      ...(entities.controllers || []),
      ...(entities.services || []),
      ...(entities.repositories || []),
      ...(entities.dtos || []),
    ].map((e) => e.name).filter(Boolean),
  );
  const norm = (list) => (list || []).map((e) => _normalizeEntity(e, calls, allEntityNames));
  return {
    project_name: (model.metadata || {}).project_name || model.project_name || 'APKG Dashboard',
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
