import { buildLocalViewData, entityList, projectNameOf, safeLabel, type Translator, type ViewNode } from './explorerTypes';

export function buildLocalDiagram(
  viewType: string,
  model: any,
  format: 'mermaid' | 'plantuml',
  t: Translator,
): string {
  const view = buildLocalViewData(viewType, model, t);
  const projectLabel = safeLabel(projectNameOf(model, t.get('architectureExplorerView.projectFallback')));
  const controllers = entityList(model, 'controllers');
  const services = entityList(model, 'services');
  const repositories = entityList(model, 'repositories');
  const dtos = entityList(model, 'dtos');
  const calls: Array<{ from?: string; to?: string }> = Array.isArray(model?.relations?.calls)
    ? model.relations.calls
    : [];

  if (format === 'plantuml') {
    const lines = ['@startuml', `title ${safeLabel(view.title)}`];
    view.nodes.forEach((node) =>
      lines.push(`node "${safeLabel(node.label)}" as ${node.id.replace(/[^a-zA-Z0-9_]/g, '_')}`),
    );
    view.edges.forEach((edge) => {
      const source = edge.source.replace(/[^a-zA-Z0-9_]/g, '_');
      const target = edge.target.replace(/[^a-zA-Z0-9_]/g, '_');
      lines.push(`${source} --> ${target}`);
    });
    lines.push('@enduml');
    return lines.join('\n');
  }

  // UML Class Diagram
  if (viewType === 'uml-class') {
    const lines = ['classDiagram'];
    const all = [
      ...controllers.slice(0, 6).map((e) => ({ e, stereo: 'Controller' })),
      ...services.slice(0, 8).map((e) => ({ e, stereo: 'Service' })),
      ...repositories.slice(0, 6).map((e) => ({ e, stereo: 'Repository' })),
      ...dtos.slice(0, 4).map((e) => ({ e, stereo: 'DTO' })),
    ];
    const included = new Set(all.map(({ e }) => String(e.name || '').replace(/[^a-zA-Z0-9_]/g, '_')));
    for (const { e, stereo } of all) {
      const clsId = String(e.name || 'Class').replace(/[^a-zA-Z0-9_]/g, '_');
      lines.push(`  class ${clsId} {`);
      lines.push(`    <<${stereo}>>`);
      const methods = Array.isArray(e.methods) ? e.methods.slice(0, 5) : [];
      for (const m of methods) {
        const mName = typeof m === 'string' ? m : m?.name || 'method';
        lines.push(`    +${safeLabel(mName)}()`);
      }
      lines.push('  }');
    }
    for (const { e } of all) {
      const src = String(e.name || '').replace(/[^a-zA-Z0-9_]/g, '_');
      const deps: string[] = Array.isArray(e.dependencies) ? e.dependencies : [];
      for (const dep of deps) {
        const dst = String(dep).replace(/[^a-zA-Z0-9_]/g, '_');
        if (included.has(dst) && src !== dst) {
          lines.push(`  ${src} --> ${dst}`);
        }
      }
    }
    return lines.join('\n');
  }

  // UML Sequence Diagram
  if (viewType === 'uml-sequence') {
    const lines = ['sequenceDiagram', '  actor Client as Cliente HTTP'];
    const seqEdges: Array<[string, string]> = [];
    if (calls.length > 0) {
      for (const rel of calls.slice(0, 12)) {
        if (rel.from && rel.to && rel.from !== rel.to) {
          seqEdges.push([String(rel.from), String(rel.to)]);
        }
      }
    } else {
      for (const ctrl of controllers.slice(0, 3)) {
        const cName = String(ctrl.name);
        for (const dep of (Array.isArray(ctrl.dependencies) ? ctrl.dependencies : []).slice(0, 2)) {
          seqEdges.push([cName, String(dep)]);
        }
      }
      for (const svc of services.slice(0, 4)) {
        const sName = String(svc.name);
        for (const dep of (Array.isArray(svc.dependencies) ? svc.dependencies : []).slice(0, 2)) {
          seqEdges.push([sName, String(dep)]);
        }
      }
    }
    if (controllers[0]?.name) {
      const firstCtrl = String(controllers[0].name).replace(/[^a-zA-Z0-9_]/g, '_');
      lines.push(`  Client->>+${firstCtrl}: HTTP Request`);
    }
    for (const [from, to] of seqEdges) {
      const fId = from.replace(/[^a-zA-Z0-9_]/g, '_');
      const tId = to.replace(/[^a-zA-Z0-9_]/g, '_');
      lines.push(`  ${fId}->>+${tId}: call()`);
      lines.push(`  ${tId}-->>-${fId}: response`);
    }
    if (controllers[0]?.name) {
      const firstCtrl = String(controllers[0].name).replace(/[^a-zA-Z0-9_]/g, '_');
      lines.push(`  ${firstCtrl}-->>-Client: HTTP 200`);
    }
    return lines.join('\n');
  }

  // UML Package Diagram
  if (viewType === 'uml-package') {
    const lines = ['flowchart LR'];
    const byPkg = new globalThis.Map<string, any[]>();
    for (const ent of [...controllers, ...services, ...repositories, ...dtos]) {
      const pkg = String(ent.package || 'default');
      if (!byPkg.has(pkg)) byPkg.set(pkg, []);
      byPkg.get(pkg)!.push(ent);
    }
    let idx = 0;
    const entToNode = new globalThis.Map<string, string>();
    for (const [pkg, items] of Array.from(byPkg.entries()).slice(0, 6)) {
      idx += 1;
      lines.push(`  subgraph pkg_${idx}["${safeLabel(pkg)}"]`);
      for (const item of items.slice(0, 5)) {
        const nid = `p_${String(item.name).replace(/[^a-zA-Z0-9_]/g, '_')}`;
        entToNode.set(String(item.name), nid);
        lines.push(`    ${nid}["${safeLabel(item.name)}"]`);
      }
      lines.push('  end');
    }
    for (const ent of [...controllers, ...services, ...repositories]) {
      const src = entToNode.get(String(ent.name));
      if (!src) continue;
      for (const dep of Array.isArray(ent.dependencies) ? ent.dependencies : []) {
        const dst = entToNode.get(String(dep));
        if (dst && src !== dst) lines.push(`  ${src} --> ${dst}`);
      }
    }
    return lines.join('\n');
  }

  // C4 Level 1 — System Context / Landscape
  if (viewType === 'landscape' || viewType === 'system' || viewType === 'context') {
    return [
      'flowchart LR',
      '  actor_client(["Cliente Web / API"])',
      `  sys_core["${projectLabel}\\n(${controllers.length} APIs · ${services.length} Servicios)"]`,
      `  ext_db[("Persistencia / Repositorios\\n(${repositories.length})")]`,
      '  actor_client -->|"HTTP / REST"| sys_core',
      '  sys_core -->|"SQL / JPA"| ext_db',
    ].join('\n');
  }

  // C4 Level 2 — Containers (Grouped Layers)
  if (viewType === 'container') {
    return [
      'flowchart TD',
      `  subgraph sys["${projectLabel} · Contenedores"]`,
      `    c_api["Capa API / Controllers (${controllers.length})"]`,
      `    c_svc["Capa de Negocio / Services (${services.length})"]`,
      `    c_repo["Capa de Datos / Repositories (${repositories.length})"]`,
      `    c_dto["Modelos / DTOs (${dtos.length})"]`,
      '    c_api --> c_svc',
      '    c_svc --> c_repo',
      '    c_api -.-> c_dto',
      '    c_svc -.-> c_dto',
      '  end',
    ].join('\n');
  }

  // C4 Level 3/4 — Components, Dependencies & Flow
  const lines = [
    viewType === 'flow' ? 'flowchart LR' : 'flowchart TD',
    `  root["${projectLabel}"]`,
  ];
  view.nodes
    .filter((node) => node.id !== 'project')
    .slice(0, 24)
    .forEach((node) => {
      const nid = node.id.replace(/[^a-zA-Z0-9_]/g, '_');
      lines.push(`  ${nid}["${safeLabel(node.label)}"]`);
      if (view.edges.length === 0) {
        lines.push(`  root --> ${nid}`);
      }
    });
  view.edges.slice(0, 40).forEach((edge) => {
    const source = edge.source.replace(/[^a-zA-Z0-9_]/g, '_');
    const target = edge.target.replace(/[^a-zA-Z0-9_]/g, '_');
    lines.push(`  ${source} --> ${target}`);
  });
  return lines.join('\n');
}

export function localizeDiagram(code: string, projectName: string, t: Translator): string {
  const replacements: Array<[RegExp, string]> = [
    [/Controllers \(API Layer\)/g, t.get('architectureExplorerView.diagram.controllers')],
    [/Services \(Business Logic\)/g, t.get('architectureExplorerView.diagram.services')],
    [/Repositories \(Data Access\)/g, t.get('architectureExplorerView.diagram.repositories')],
    [/DTOs \/ Models/g, t.get('architectureExplorerView.diagram.dtos')],
    [/contains (\d+)/g, t.get('architectureExplorerView.diagram.contains')],
    [/uses/g, t.get('architectureExplorerView.uses')],
  ];
  let result = code.replace(/(\[\s*"?)Unknown("\s*\])/g, `$1${projectName}$2`);
  for (const [pattern, replacement] of replacements) {
    result = result.replace(pattern, replacement);
  }
  return result;
}

