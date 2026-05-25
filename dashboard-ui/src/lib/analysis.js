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

export function normalizeAnalysisModel(input) {
  const model = input || {};
  const entities = model.entities || {};
  return {
    project_name: model.project_name || 'APKG Dashboard',
    statistics: model.statistics || {},
    entities: {
      controllers: entities.controllers || [],
      services: entities.services || [],
      repositories: entities.repositories || [],
      dtos: entities.dtos || [],
    },
    relations: model.relations || { calls: [], dependencies: [] },
  };
}
