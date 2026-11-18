/**
 * Static mode loader - Loads model.json directly when no API server is available
 */

import type { AnalysisModel } from '@/types';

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
  try {
    // Create an AbortController with a timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 second timeout
    
    try {
      const response = await fetch('/api/health', { 
        method: 'GET',
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return !response.ok;
    } finally {
      clearTimeout(timeoutId);
    }
  } catch {
    // API not available - we're in static mode
    return true;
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
    // Try relative path from dashboard to analysis
    const response = await fetch('../../analysis/model.json');
    
    if (!response.ok) {
      throw new Error(`Failed to load model.json: ${response.statusText}`);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('text/html')) {
      throw new Error('Received HTML instead of JSON. Model.json not found in static location.');
    }

    const data: any = await response.json();
    
    // Extract stats from model
    const components = data.components || [];
    const endpoints = data.endpoints || [];
    const smells = data.risks?.architectural_smells || [];
    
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
      score: data.summary?.overall_score || 0,
      grade: data.summary?.grade || 'N/A',
      classes_count: components.length,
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
