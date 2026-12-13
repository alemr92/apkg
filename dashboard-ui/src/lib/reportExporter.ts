import type { AnalysisModel, Entity, Endpoint, Smell } from '../types';

type ReportEntity = Entity & { _kind?: string; coupling?: number; file?: string };
type ReportSmell = {
  type?: string;
  smell_type?: string;
  severity?: string;
  component?: string;
  entity?: string;
  description?: string;
  message?: string;
  recommendation?: string;
};
type ReportEndpoint = Endpoint & { route?: string; http_method?: string; class_name?: string };

/**
 * Flatten entities from multiple possible model shapes:
 * - model.entities = { controllers: [], services: [], ... }  (transformed model)
 * - model.components = [{ type: 'Controller', ... }, ...]   (raw backend model)
 * - model.universal?.classes = [...]                        (universal model)
 */
function flattenEntities(model: AnalysisModel | null | undefined): ReportEntity[] {
  if (!model) return [];
  const items: ReportEntity[] = [];

  // Shape 1: model.entities is an object of arrays { controllers: [], services: [], ... }
  const entities = model?.entities;
  if (entities && typeof entities === 'object' && !Array.isArray(entities)) {
    for (const [kind, list] of Object.entries(entities)) {
      if (Array.isArray(list)) {
        for (const item of list) {
          items.push({ ...item, _kind: kind });
        }
      }
    }
    if (items.length > 0) return items;
  }

  // Shape 2: model.components is a flat array (raw backend shape, not in
  // the typed AnalysisModel; read defensively as unknown records).
  const components = (model as unknown as { components?: unknown })?.components;
  if (Array.isArray(components) && components.length > 0) {
    for (const raw of components) {
      const c = (raw ?? {}) as ReportEntity & { type?: string };
      items.push({ ...c, _kind: c.type || c.stereotype || 'component' });
    }
    return items;
  }

  // Shape 3: model.universal.classes
  const classes = model?.universal?.classes;
  if (Array.isArray(classes) && classes.length > 0) {
    for (const c of classes) {
      items.push({ ...c, _kind: c.stereotype || c.type || 'class' });
    }
    return items;
  }

  return items;
}

/** Safely extract smells from various model paths */
function extractSmells(model: AnalysisModel | null | undefined): ReportSmell[] {
  if (!model) return [];
  const arch = model.architecture_analysis as
    | { smells?: { detected?: ReportSmell[]; smells?: ReportSmell[]; summary?: { allDetected?: ReportSmell[] } } }
    | undefined;
  const raw = model as unknown as { risks?: ReportSmell[] };
  return (
    arch?.smells?.detected ||
    arch?.smells?.smells ||
    arch?.smells?.summary?.allDetected ||
    model.summary?.risks ||
    raw.risks ||
    []
  );
}

/** Safely extract score from various model paths */
function extractScore(model: AnalysisModel | null | undefined): {
  overall: number;
  grade: string;
  dimensions: Record<string, number | { score?: number }>;
} {
  const score = (model?.architecture_analysis?.score || model?.summary?.archScore || {}) as {
    overall?: number;
    total?: number;
    grade?: string;
    dimensions?: Record<string, number | { score?: number }>;
  };
  return {
    overall: score.overall ?? score.total ?? 0,
    grade: score.grade || 'N/A',
    dimensions: score.dimensions || {},
  };
}

/** Safely extract endpoints from various model paths */
function extractEndpoints(model: AnalysisModel | null | undefined): ReportEndpoint[] {
  const raw = model as unknown as { communications?: { endpoints?: ReportEndpoint[] } } | null | undefined;
  return model?.endpoints || raw?.communications?.endpoints || [];
}

function summaryCount(
  model: AnalysisModel,
  key: 'totalClasses' | 'totalMethods' | 'totalEndpoints' | 'totalRisks',
  fallback: number,
): number {
  const value = model.summary?.[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export function buildCSV(model: AnalysisModel, projectName: string): string {
  const rows: string[] = [];
  
  // Header
  rows.push('--- METADATA ---');
  rows.push(`Project Name,"${projectName}"`);
  rows.push(`Exported At,"${new Date().toLocaleString()}"`);
  
  const { overall, grade } = extractScore(model);
  rows.push(`Overall Architecture Score,${overall}`);
  rows.push(`Grade,"${grade}"`);
  
  // KPI summary
  const entities = flattenEntities(model);
  const smells = extractSmells(model);
  const endpoints = extractEndpoints(model);
  const totalClasses = summaryCount(model, 'totalClasses', entities.length);
  const totalMethods = summaryCount(
    model,
    'totalMethods',
    entities.reduce((acc: number, e) => acc + (e.methods?.length || 0), 0),
  );
  const totalEndpoints = summaryCount(model, 'totalEndpoints', endpoints.length);
  const totalRisks = summaryCount(model, 'totalRisks', smells.length);
  
  rows.push(`Total Classes,${totalClasses}`);
  rows.push(`Total Methods,${totalMethods}`);
  rows.push(`Total Endpoints,${totalEndpoints}`);
  rows.push(`Total Risks / Smells,${totalRisks}`);
  rows.push('');
  
  // Entities List
  rows.push('--- ENTITY INVENTORY ---');
  rows.push('Name,Kind,Package,File Path,LOC,Complexity,Coupling,Methods,Dependencies');
  
  for (const e of entities) {
    const deps = Array.isArray(e.dependencies) ? e.dependencies.join(';') : '';
    rows.push(
      `"${e.name || ''}","${e._kind || e.stereotype || ''}","${e.package || ''}","${e.file_path || e.file || ''}",${e.LOC || 0},${e.complexity || 0},${e.coupling || 0},${e.methods?.length || 0},"${deps}"`
    );
  }
  rows.push('');
  
  // Smells List
  rows.push('--- DETECTED RISKS AND SMELLS ---');
  rows.push('Type,Severity,Component,Description,Recommendation');
  
  for (const s of smells) {
    const type = s.type || s.smell_type || '';
    const severity = s.severity || '';
    const component = s.component || s.entity || '';
    const desc = (s.description || s.message || '').replace(/"/g, '""');
    const rec = (s.recommendation || '').replace(/"/g, '""');
    rows.push(`"${type}","${severity}","${component}","${desc}","${rec}"`);
  }
  rows.push('');
  
  // Endpoints List
  if (endpoints.length > 0) {
    rows.push('--- API CATALOG ---');
    rows.push('Endpoint Route,Method,Controller Handled');
    for (const ep of endpoints) {
      const path = ep.path || ep.route || '';
      const method = ep.method || ep.http_method || 'GET';
      const controller = ep.controller || ep.class_name || '';
      rows.push(`"${path}","${method}","${controller}"`);
    }
  }
  
  return rows.join('\n');
}

export function buildMarkdown(model: AnalysisModel, projectName: string): string {
  const { overall, grade, dimensions } = extractScore(model);
  const entities = flattenEntities(model);
  const smells = extractSmells(model);
  const endpoints = extractEndpoints(model);
  
  const totalClasses = summaryCount(model, 'totalClasses', entities.length);
  const totalMethods = summaryCount(
    model,
    'totalMethods',
    entities.reduce((acc: number, e) => acc + (e.methods?.length || 0), 0),
  );
  const totalEndpoints = summaryCount(model, 'totalEndpoints', endpoints.length);
  const totalRisks = summaryCount(model, 'totalRisks', smells.length);

  const lines: string[] = [
    `# Architecture Analysis Report: ${projectName}`,
    '',
    `**Generated on:** ${new Date().toLocaleString()}`,
    '',
    '## Executive Summary',
    '',
    `- **Architecture Score:** \`${overall}/100\` (${grade})`,
    `- **Total Analyzed Classes:** ${totalClasses}`,
    `- **Total Discovered Methods:** ${totalMethods}`,
    `- **API Endpoints Exposed:** ${totalEndpoints}`,
    `- **Critical Smells & Risks:** ${totalRisks}`,
    '',
    '---',
    '',
  ];

  // Dimension Scores
  const dimEntries = Object.entries(dimensions).filter(([k]) => !['hotspots', 'criticalRisks'].includes(k));
  if (dimEntries.length > 0) {
    lines.push('## Architecture Dimensions Breakdown', '');
    lines.push('| Dimension | Score |');
    lines.push('| :--- | :---: |');
    for (const [key, dim] of dimEntries) {
      const val: number | { score?: number } = dim;
      const scoreNum = typeof val === 'object' && val !== null ? (val.score ?? val) : val;
      lines.push(`| **${key.charAt(0).toUpperCase() + key.slice(1)}** | ${scoreNum} |`);
    }
    lines.push('');
  }

  // Smells / Risks
  if (smells.length > 0) {
    lines.push('## Detected Architecture Smells & Risks', '');
    for (const s of smells) {
      const type = s.type || s.smell_type || 'Risk';
      const component = s.component || s.entity || 'General';
      const severity = (s.severity || 'medium').toUpperCase();
      const desc = s.description || s.message || '';
      const rec = s.recommendation || '';
      
      lines.push(`### ⚠️ [${severity}] ${type} in \`${component}\``);
      lines.push(`- **Description:** ${desc}`);
      if (rec) {
        lines.push(`- **Recommendation:** *${rec}*`);
      }
      lines.push('');
    }
  }

  // Entities List
  if (entities.length > 0) {
    lines.push('## Component & Entity Catalog', '');
    lines.push('| Component Name | Stereotype / Kind | LOC | Complexity | Coupling | Methods |');
    lines.push('| :--- | :--- | :---: | :---: | :---: | :---: |');
    for (const e of entities) {
      lines.push(
        `| \`${e.name || ''}\` | ${e._kind || e.stereotype || ''} | ${e.LOC || 0} | ${e.complexity || 0} | ${e.coupling || 0} | ${e.methods?.length || 0} |`
      );
    }
    lines.push('');
  }

  // Endpoints Catalog
  if (endpoints.length > 0) {
    lines.push('## Exposed API Catalog', '');
    lines.push('| Method | Route Endpoint | Controller Class |');
    lines.push('| :---: | :--- | :--- |');
    for (const ep of endpoints) {
      lines.push(`| **${ep.method || ep.http_method || 'GET'}** | \`${ep.path || ep.route || ''}\` | \`${ep.controller || ep.class_name || ''}\` |`);
    }
    lines.push('');
  }

  lines.push('---', '*Report generated by APKG Studio*');
  return lines.join('\n');
}

export function buildHTML(model: AnalysisModel, projectName: string): string {
  const { overall, grade, dimensions } = extractScore(model);
  const entities = flattenEntities(model);
  const smells = extractSmells(model);
  const endpoints = extractEndpoints(model);
  
  const totalClasses = summaryCount(model, 'totalClasses', entities.length);
  const totalMethods = summaryCount(
    model,
    'totalMethods',
    entities.reduce((acc: number, e) => acc + (e.methods?.length || 0), 0),
  );
  const totalEndpoints = summaryCount(model, 'totalEndpoints', endpoints.length);
  const totalRisks = summaryCount(model, 'totalRisks', smells.length);

  const dimCardsHtml = Object.entries(dimensions)
    .filter(([k]) => !['hotspots', 'criticalRisks'].includes(k))
    .map(([key, dim]) => {
      const d: number | { score?: number } = dim;
      const val = typeof d === 'object' && d !== null ? (d.score ?? d) : d;
      return `
        <div class="card" style="padding: 15px; text-align: center;">
          <div style="font-size: 11px; font-weight: bold; text-transform: uppercase; color: #64748b;">${key}</div>
          <div style="font-size: 24px; font-weight: 800; margin-top: 8px; color: #4f46e5;">${val}</div>
        </div>
      `;
    }).join('');

  const entityRowsHtml = entities.map((e) => `
    <tr style="border-bottom: 1px solid #f1f5f9;">
      <td style="padding: 12px; font-weight: 600; font-family: monospace; color: #0f172a;">${e.name || ''}</td>
      <td style="padding: 12px; color: #475569;">
        <span class="badge" style="background: #f1f5f9; color: #475569; font-size: 10px;">${e._kind || e.stereotype || ''}</span>
      </td>
      <td style="padding: 12px; font-family: monospace; color: #64748b; font-size: 11px;">${e.package || ''}</td>
      <td style="padding: 12px; text-align: center; font-weight: 500;">${e.LOC || 0}</td>
      <td style="padding: 12px; text-align: center; font-weight: 500; color: ${(e.complexity ?? 0) >= 10 ? '#ef4444' : '#0f172a'}">${e.complexity || 0}</td>
      <td style="padding: 12px; text-align: center; font-weight: 500;">${e.coupling || 0}</td>
      <td style="padding: 12px; text-align: center; color: #64748b;">${e.methods?.length || 0}</td>
    </tr>
  `).join('');

  const smellCardsHtml = smells.map((s) => {
    const type = s.type || s.smell_type || 'Risk';
    const component = s.component || s.entity || 'General';
    const severity = (s.severity || 'medium').toLowerCase();
    const desc = s.description || s.message || '';
    const rec = s.recommendation || '';
    
    let sevColor = '#e2e8f0';
    let sevText = '#475569';
    if (severity === 'critical' || severity === 'high') {
      sevColor = '#fee2e2'; sevText = '#b91c1c';
    } else if (severity === 'medium') {
      sevColor = '#fef3c7'; sevText = '#b45309';
    }

    return `
      <div class="card" style="border-left: 4px solid ${severity === 'critical' || severity === 'high' ? '#ef4444' : '#f59e0b'}; margin-bottom: 15px;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h4 style="margin: 0; font-size: 14px; font-weight: bold;">${type} in <span style="font-family: monospace; background: #f1f5f9; padding: 2px 6px; border-radius: 4px;">${component}</span></h4>
          <span class="badge" style="background: ${sevColor}; color: ${sevText}; font-size: 9px; text-transform: uppercase;">${severity}</span>
        </div>
        <p style="margin: 10px 0 5px 0; color: #475569; font-size: 13px;">${desc}</p>
        ${rec ? `<p style="margin: 5px 0 0 0; color: #0f172a; font-size: 12px; font-style: italic;">👉 <strong>Recommendation:</strong> ${rec}</p>` : ''}
      </div>
    `;
  }).join('');

  const endpointRowsHtml = endpoints.map((ep) => {
    const method = ep.method || ep.http_method || 'GET';
    let methodBg = '#e0f2fe';
    let methodColor = '#0369a1';
    if (method === 'POST') { methodBg = '#dcfce7'; methodColor = '#15803d'; }
    else if (method === 'PUT') { methodBg = '#fef3c7'; methodColor = '#b45309'; }
    else if (method === 'DELETE') { methodBg = '#fee2e2'; methodColor = '#b91c1c'; }

    return `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 10px; text-align: center;">
          <span class="badge" style="background: ${methodBg}; color: ${methodColor}; font-size: 9px; width: 60px; text-align: center;">${method}</span>
        </td>
        <td style="padding: 10px; font-family: monospace; font-weight: bold; color: #0f172a;">${ep.path || ep.route || ''}</td>
        <td style="padding: 10px; font-family: monospace; color: #64748b; font-size: 12px;">${ep.controller || ep.class_name || ''}</td>
      </tr>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>APKG Report - ${projectName}</title>
  <style>
    :root {
      --primary: #4f46e5;
      --primary-light: #e0e7ff;
      --text: #0f172a;
      --muted: #64748b;
      --bg: #f8fafc;
      --card-bg: #ffffff;
      --border: #e2e8f0;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: var(--text);
      background: var(--bg);
      margin: 0;
      padding: 40px 20px;
      line-height: 1.5;
    }
    .container {
      max-width: 1100px;
      margin: 0 auto;
    }
    header {
      margin-bottom: 30px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      border-bottom: 2px solid var(--border);
      padding-bottom: 20px;
    }
    h1 { margin: 0; font-size: 28px; font-weight: 800; color: var(--primary); }
    h2 { font-size: 18px; font-weight: 700; margin-top: 40px; margin-bottom: 20px; color: var(--text); border-bottom: 1px solid var(--border); padding-bottom: 8px; }
    .meta-time { color: var(--muted); font-size: 13px; margin-top: 5px; }
    .score-badge {
      font-size: 32px;
      font-weight: 900;
      color: var(--primary);
      background: var(--primary-light);
      padding: 10px 20px;
      border-radius: 16px;
      display: flex;
      flex-direction: column;
      align-items: center;
      line-height: 1;
    }
    .score-grade { font-size: 12px; font-weight: bold; margin-top: 4px; text-transform: uppercase; color: #4338ca; }
    .grid-kpis {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    .card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05);
    }
    .kpi-title { font-size: 11px; font-weight: bold; text-transform: uppercase; color: var(--muted); letter-spacing: 0.05em; }
    .kpi-value { font-size: 28px; font-weight: 800; margin-top: 8px; }
    .badge {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 6px;
      font-weight: bold;
      font-size: 11px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05);
    }
    th {
      background: #f8fafc;
      padding: 12px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      color: var(--muted);
      border-bottom: 1px solid var(--border);
      text-align: left;
    }
    footer {
      margin-top: 60px;
      text-align: center;
      font-size: 12px;
      color: var(--muted);
      border-top: 1px solid var(--border);
      padding-top: 20px;
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1>${projectName}</h1>
        <div class="meta-time">Architecture Analysis Report • Generated on ${new Date().toLocaleString()}</div>
      </div>
      <div class="score-badge">
        ${overall}
        <span class="score-grade">Grade ${grade}</span>
      </div>
    </header>

    <div class="grid-kpis">
      <div class="card">
        <div class="kpi-title">Classes & Components</div>
        <div class="kpi-value">${totalClasses}</div>
      </div>
      <div class="card">
        <div class="kpi-title">Discovered Methods</div>
        <div class="kpi-value">${totalMethods}</div>
      </div>
      <div class="card">
        <div class="kpi-title">API Endpoints</div>
        <div class="kpi-value">${totalEndpoints}</div>
      </div>
      <div class="card" style="border-bottom: 4px solid #ef4444;">
        <div class="kpi-title">Architecture Smells</div>
        <div class="kpi-value" style="color: #ef4444;">${totalRisks}</div>
      </div>
    </div>

    <h2>Architecture Dimensions</h2>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 15px; margin-bottom: 30px;">
      ${dimCardsHtml}
    </div>

    ${smellCardsHtml ? `
      <h2>Critical Architecture Risks & Smells</h2>
      <div>${smellCardsHtml}</div>
    ` : ''}

    <h2>Component Catalog</h2>
    <div style="overflow-x: auto; margin-bottom: 30px;">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Stereotype</th>
            <th>Package</th>
            <th style="text-align: center;">LOC</th>
            <th style="text-align: center;">Complexity</th>
            <th style="text-align: center;">Coupling</th>
            <th style="text-align: center;">Methods</th>
          </tr>
        </thead>
        <tbody>
          ${entityRowsHtml}
        </tbody>
      </table>
    </div>

    ${endpointRowsHtml ? `
      <h2>API Endpoint Catalog</h2>
      <div style="overflow-x: auto;">
        <table>
          <thead>
            <tr>
              <th style="text-align: center; width: 100px;">Method</th>
              <th>Endpoint Route</th>
              <th>Controller Class</th>
            </tr>
          </thead>
          <tbody>
            ${endpointRowsHtml}
          </tbody>
        </table>
      </div>
    ` : ''}

    <footer>
      Report generated automatically by APKG Studio • Open Source Architecture Quality Tool
    </footer>
  </div>
</body>
</html>`;
}
