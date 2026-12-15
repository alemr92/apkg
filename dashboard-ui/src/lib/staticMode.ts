/**
 * Static mode loader - Loads model.json directly when no API server is available
 */

import type { AnalysisModel } from '@/types';
import { apkgModel } from '@/generated/apkg-model';

// ─── Static Project ───────────────────────────────────────────────────────────

export interface StaticProject {
  id: string;
  name: string;
  path: string;
  language: string;
  created_at: string;
  last_analysis: string;
  last_analysis_at: string;
  has_model: boolean;
  model: AnalysisModel;
  analysis_count: number;
  score: number;
  grade: string;
  classes_count: number;
  endpoints_count: number;
  smells_count: number;
}

// ─── Check Static Mode ────────────────────────────────────────────────────────

/**
 * Check if we're in static mode (no API server)
 */
export async function isStaticMode(): Promise<boolean> {
  // Local development can force the live API even when an embedded model is
  // present. This keeps the generated artifacts untouched while testing the
  // real backend: VITE_APKG_FORCE_API=true npm run dev
  if (import.meta.env.VITE_APKG_FORCE_API === 'true') {
    return false;
  }
  // QA fix (2026-12-15): a live API always wins over an embedded model.
  // Dev bundles can carry a stale generated model; returning static=true
  // unconditionally showed the misleading "no local API detected" banner
  // while the real API was answering. The embedded model is only the
  // fallback when health actually fails.
  try {
    // Create an AbortController with a timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 second timeout
    
    try {
      const response = await fetch('/api/v1/health', {
        method: 'GET',
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(timeoutId);

      // A static host may answer every path (including /api/health) with
      // index.html. A 200 HTML response is not a running API.
      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || !contentType.includes('application/json')) {
        return true;
      }

      const payload = await response.json().catch(() => null);
      if (payload?.status === 'ok') return false;
      // Health answered but is not ok: static only if we have something
      // embedded to show; otherwise stay in live mode and let the API
      // surface its real error instead of a fake sample.
      return Boolean(apkgModel);
    } finally {
      clearTimeout(timeoutId);
    }
  } catch {
    // API unreachable: static mode only when an embedded model exists.
    return Boolean(apkgModel);
  }
}

// ─── Load Static Model ────────────────────────────────────────────────────────

/**
 * Load model.json from static file
 * Assumes structure: documentation/dashboard/index.html
 * Model at: analysis/model.json (../../analysis/model.json)
 */
export async function loadStaticModel(): Promise<StaticProject> {
  try {
    let data: any = null;

    // Try a sibling analysis/model.json only when no model was embedded.
    if (!apkgModel) {
      try {
        const response = await fetch('../../analysis/model.json');
        if (response.ok) {
          const contentType = response.headers.get('content-type');
          if (!contentType || !contentType.includes('text/html')) {
            data = await response.json();
          }
        }
      } catch {
        // The pipeline embeds model.json in the generated bundle.
      }
    }

    if (!data && apkgModel) {
      data = apkgModel;
    }

    if (!data) {
      throw new Error('No embedded or sibling model.json available');
    }
    
    // Extract stats from model
    const components = data.components || [];
    const endpoints = data.endpoints || [];
    const smells =
      data.risks?.architectural_smells ||
      data.smell_analysis?.detected ||
      data.smell_analysis?.smells ||
      [];
    const archScore = data.architecture_score || data.architecture_analysis?.score || {};
    const entityCount = Object.values(data.entities || {}).reduce(
      (total: number, list: unknown) => total + (Array.isArray(list) ? list.length : 0),
      0,
    );
    const classCount = data.universal?.classes?.length || components.length || entityCount;
    
    // Convert to format expected by dashboard
    return {
      id: 'static-project',
      name: data.metadata?.project_path?.split(/[/\\]/).pop() || 'APKG Analysis',
      path: data.metadata?.project_path || '',
      language: data.metadata?.detection?.language?.name || 'java',
      created_at: data.metadata?.generated_at || new Date().toISOString(),
      last_analysis: data.metadata?.generated_at || new Date().toISOString(),
      last_analysis_at: data.metadata?.generated_at || new Date().toISOString(),
      has_model: true,
      model: data,
      analysis_count: 1,
      score: archScore.overall_score ?? archScore.overall ?? 0,
      grade: archScore.overall_grade ?? archScore.grade ?? 'N/A',
      classes_count: classCount,
      endpoints_count: endpoints.length,
      smells_count: smells.length,
    };
  } catch (error) {
    console.warn('⚠️ Static mode failed:', error);
    // Return a graceful fallback instead of throwing to prevent app crash
    return {
      id: 'static-project',
      name: 'No Project Data',
      path: '',
      language: '',
      created_at: new Date().toISOString(),
      last_analysis: new Date().toISOString(),
      last_analysis_at: new Date().toISOString(),
      has_model: false,
      model: {} as any,
      analysis_count: 0,
      score: 0,
      grade: 'N/A',
      classes_count: 0,
      endpoints_count: 0,
      smells_count: 0,
    };
  }
}

// ─── Get Static Project ───────────────────────────────────────────────────────

/**
 * Get project data in static mode
 */
export async function getStaticProject(): Promise<StaticProject> {
  const project = await loadStaticModel();
  return project;
}
