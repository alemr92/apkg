import { useState, useEffect } from 'react';
import { ExternalLink } from 'lucide-react';
import type { Entity } from '@/types';
import { api } from '@/lib/api';
import { useTranslation } from '@/hooks/useTranslation';
import { Badge, SeverityBadge } from '../ui/badge.tsx';

export interface EntityRiskMethod {
  name?: string;
  lineNumber?: number;
}

export interface EntityRiskItem {
  type?: string;
  severity?: string;
  component?: string;
  description?: string;
  recommendation?: string;
  codeSnippet?: string;
  methods?: Array<string | EntityRiskMethod>;
}

export interface EntityDetailsPanelProps {
  projectId?: string;
  entity: Entity | null;
  onClose?: () => void;
  risks?: EntityRiskItem[];
}

interface GeneratedIssue {
  line: number;
  severity: 'critical' | 'high' | 'medium' | 'low';
  message: string;
  rule: string;
}

function severityFromNumber(n: number): 'critical' | 'high' | 'medium' | 'low' {
  if (n >= 10) return 'critical';
  if (n >= 7) return 'high';
  if (n >= 4) return 'medium';
  return 'low';
}

function buildVsCodeUri(filePath?: string, line?: number): string | null {
  if (!filePath) return null;
  const normalized = filePath.replace(/\\/g, '/');
  const lineSuffix = typeof line === 'number' && line > 0 ? `:${line}` : '';
  return `vscode://file/${normalized.startsWith('/') ? normalized.slice(1) : normalized}${lineSuffix}`;
}

function generateDynamicCodeAndIssues(entity: Entity): {
  code: string;
  issues: GeneratedIssue[];
} {
  const entityName = entity?.name || 'Class';
  const stereotype = (entity?.stereotype || entity?.type || 'class').toLowerCase();
  const pkg = entity?.package || 'com.example.project';

  const imports = new Set<string>();
  const fields: string[] = [];
  const methods: string[] = [];
  const issues: GeneratedIssue[] = [];

  let classAnnotations = '';
  if (stereotype === 'controller') {
    imports.add('org.springframework.web.bind.annotation.*');
    imports.add('org.springframework.http.ResponseEntity');
    classAnnotations = `@RestController\n@RequestMapping("/api/${entityName.toLowerCase().replace('controller', '')}s")\n`;
  } else if (stereotype === 'service') {
    imports.add('org.springframework.stereotype.Service');
    classAnnotations = `@Service\n`;
  } else if (stereotype === 'repository') {
    imports.add('org.springframework.stereotype.Repository');
    imports.add('org.springframework.data.jpa.repository.JpaRepository');
    classAnnotations = `@Repository\n`;
  } else if (stereotype === 'dto') {
    classAnnotations = `/**\n * Data Transfer Object for ${entityName}\n */\n`;
  }

  const deps = entity?.dependencies || [];
  deps.forEach((dep) => {
    const depStr = typeof dep === 'string' ? dep : String(dep);
    fields.push(`    private final ${depStr} ${depStr.charAt(0).toLowerCase() + depStr.slice(1)};`);
  });

  let constructor = '';
  if (stereotype !== 'repository' && stereotype !== 'dto') {
    if (deps.length > 0) {
      const params = deps
        .map((dep) => {
          const d = typeof dep === 'string' ? dep : String(dep);
          return `${d} ${d.charAt(0).toLowerCase() + d.slice(1)}`;
        })
        .join(', ');
      const assignments = deps
        .map((dep) => {
          const d = typeof dep === 'string' ? dep : String(dep);
          const v = d.charAt(0).toLowerCase() + d.slice(1);
          return `        this.${v} = ${v};`;
        })
        .join('\n');
      constructor = `\n    public ${entityName}(${params}) {\n${assignments}\n    }\n`;
    }
  }

  const entityMethods = entity?.methods || [];
  if (entityMethods.length > 0) {
    entityMethods.forEach((m) => {
      const methodName = typeof m === 'string' ? m : m?.name || 'doSomething';
      const cc = typeof m === 'object' && m !== null ? Number(m.complexity || 1) : 1;

      if (stereotype === 'controller') {
        let verb = 'GetMapping';
        const returnType = 'ResponseEntity<Object>';
        let paramsStr = '';
        if (methodName.startsWith('create') || methodName.startsWith('post')) {
          verb = 'PostMapping';
          paramsStr = `@RequestBody Object body`;
        } else if (methodName.startsWith('update') || methodName.startsWith('put')) {
          verb = 'PutMapping("/{id}")';
          paramsStr = `@PathVariable String id, @RequestBody Object body`;
        } else if (methodName.startsWith('delete')) {
          verb = 'DeleteMapping("/{id}")';
          paramsStr = `@PathVariable String id`;
        } else if (methodName.includes('ById')) {
          verb = 'GetMapping("/{id}")';
          paramsStr = `@PathVariable String id`;
        }
        methods.push(
          `    @${verb}\n    public ${returnType} ${methodName}(${paramsStr}) {\n        // TODO: Implement business logic\n        return ResponseEntity.ok().build();\n    }`,
        );
      } else if (stereotype === 'service') {
        methods.push(
          `    public Object ${methodName}() {\n        // Business logic complexity = ${cc}\n        return null;\n    }`,
        );
      } else if (stereotype === 'repository') {
        methods.push(`    Object ${methodName}();`);
      } else {
        methods.push(`    public Object ${methodName}() {\n        return null;\n    }`);
      }
    });
  } else {
    if (stereotype === 'controller') {
      methods.push(
        `    @GetMapping\n    public ResponseEntity<String> getHello() {\n        return ResponseEntity.ok("Hello from ${entityName}");\n    }`,
      );
    } else if (stereotype === 'service') {
      methods.push(`    public void execute() {\n        // Basic service task execution\n    }`);
    } else if (stereotype === 'repository') {
      methods.push(`    // Standard JpaRepository methods inherited`);
    } else {
      methods.push(`    public void process() {\n        // Default processing\n    }`);
    }
  }

  let codeStr = `package ${pkg};\n\n`;
  imports.forEach((imp) => {
    codeStr += `import ${imp};\n`;
  });
  if (imports.size > 0) codeStr += `\n`;

  codeStr += classAnnotations;

  if (stereotype === 'repository') {
    codeStr += `public interface ${entityName} extends JpaRepository<Object, String> {\n`;
  } else {
    codeStr += `public class ${entityName} {\n`;
  }

  const codeLines = codeStr.split('\n');
  const classStartLine = codeLines.length;

  if (fields.length > 0) {
    codeStr += fields.join('\n') + '\n';
  }

  if (constructor) {
    codeStr += constructor + '\n';
  }

  const methodsStartLine = codeStr.split('\n').length;
  codeStr += methods.join('\n\n') + '\n';
  codeStr += `}\n`;

  if (stereotype === 'controller') {
    issues.push({
      line: methodsStartLine + 1,
      severity: 'high',
      message: 'Structural preview: verify request validation on controller endpoints.',
      rule: 'apkg:preview',
    });
  } else if (stereotype === 'service') {
    issues.push({
      line: methodsStartLine + 1,
      severity: 'medium',
      message: 'Structural preview: inspect method complexity in Methods tab.',
      rule: 'apkg:preview',
    });
  }

  return { code: codeStr, issues };
}

export function EntityDetailsPanel({ projectId, entity, risks = [] }: EntityDetailsPanelProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedRisks, setExpandedRisks] = useState<number[]>([]);
  const [realSource, setRealSource] = useState<{
    startLine: number;
    lines: string[];
  } | null>(null);

  useEffect(() => {
    if (entity) {
      setActiveTab('code');
      setRealSource(null);
    }
  }, [entity]);

  const entityRecordForSource = entity as
    | (Entity & { file?: string; source_span?: { start_line?: number; end_line?: number } })
    | null;
  const sourcePath = entityRecordForSource?.file || entity?.file_path;

  useEffect(() => {
    if (!projectId || !sourcePath || activeTab !== 'code') return;
    let cancelled = false;
    const span = entityRecordForSource?.source_span;
    const startLine = span?.start_line && span.start_line > 0 ? span.start_line : 1;
    const endLine = span?.end_line && span.end_line >= startLine ? span.end_line : startLine + 119;
    api
      .getSourceSnippet(projectId, sourcePath, startLine, endLine)
      .then((res) => {
        if (!cancelled && Array.isArray(res.lines) && res.lines.length > 0) {
          setRealSource({ startLine: res.start_line, lines: res.lines });
        }
      })
      .catch(() => {
        if (!cancelled) setRealSource(null);
      });
    return () => {
      cancelled = true;
    };
  }, [projectId, sourcePath, activeTab, entityRecordForSource?.source_span]);

  if (!entity || typeof entity !== 'object') {
    return (
      <div
        className="flex flex-col items-center justify-center h-full p-6 text-center"
        style={{ color: 'var(--muted-foreground)' }}
      >
        <p className="text-sm mb-2">
          ← {t.get('common.selectEntity', 'Select an entity to view details')}
        </p>
        <p className="text-xs">
          {t.get('common.clickComponent', 'Click on any component or class in the main view')}
        </p>
      </div>
    );
  }

  const entityRecord = entity as Entity & { file?: string; coupling?: number };
  const entityName = entity?.name || entity?.type || 'Unknown Entity';
  const filePath = entityRecord.file || entity.file_path;
  const vsCodeHref = buildVsCodeUri(filePath);

  const tabs = [
    { id: 'overview', label: t.get('tabs.overview', 'Overview') },
    { id: 'code', label: 'Code' },
    { id: 'methods', label: t.get('tabs.methods', 'Methods') },
    { id: 'dependencies', label: t.get('tabs.dependencies', 'Dependencies') },
    { id: 'insights', label: t.get('tabs.insights', 'Insights') },
  ];

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex gap-1 flex-shrink-0 overflow-x-auto scrollbar-hide pt-4 pb-2 px-5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`tab-pill text-xs ${activeTab === tab.id ? 'active' : ''}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide p-5">
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div>
              <p
                className="text-xs font-semibold mb-1 uppercase tracking-wider"
                style={{ color: 'var(--muted-foreground)' }}
              >
                {t.get('common.name', 'Name')}
              </p>
              <p className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>
                {entityName}
              </p>
            </div>

            {(entity.type || entity.stereotype) && (
              <div>
                <p
                  className="text-xs font-semibold mb-1 uppercase tracking-wider"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  {t.get('common.type', 'Type')}
                </p>
                <Badge severity={severityFromNumber(entity.complexity ?? 0)}>
                  {entity.type || entity.stereotype}
                </Badge>
              </div>
            )}

            {entity.package && (
              <div>
                <p
                  className="text-xs font-semibold mb-1 uppercase tracking-wider"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  {t.get('common.package', 'Package')}
                </p>
                <p className="text-sm font-mono" style={{ color: 'var(--muted-foreground)' }}>
                  {entity.package}
                </p>
              </div>
            )}

            {filePath && (
              <div>
                <p
                  className="text-xs font-semibold mb-1 uppercase tracking-wider"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  {t.get('common.file', 'File')}
                </p>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-mono truncate" style={{ color: 'var(--violet)' }}>
                    {filePath}
                  </p>
                  {vsCodeHref && (
                    <a
                      href={vsCodeHref}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] px-2 py-0.5 text-[11px] font-medium text-[var(--foreground)] hover:bg-[var(--surface-muted)] shrink-0"
                      title="Open in VS Code"
                    >
                      <ExternalLink size={11} aria-hidden="true" />
                      IDE
                    </a>
                  )}
                </div>
              </div>
            )}

            {entity.extends && (
              <div>
                <p
                  className="text-xs font-semibold mb-1 uppercase tracking-wider"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  {t.get('common.extends', 'Extends')}
                </p>
                <p className="text-sm truncate" style={{ color: 'var(--foreground)' }}>
                  {entity.extends}
                </p>
              </div>
            )}

            {entity.implements && Array.isArray(entity.implements) && entity.implements.length > 0 && (
              <div>
                <p
                  className="text-xs font-semibold mb-1 uppercase tracking-wider"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  {t.get('common.implements', 'Implements')}
                </p>
                <div className="space-y-1">
                  {entity.implements.map((iface, idx) => {
                    const ifaceName =
                      typeof iface === 'string'
                        ? iface
                        : (iface as { name?: string })?.name || 'Unknown';
                    return (
                      <p
                        key={idx}
                        className="text-sm truncate"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        {ifaceName}
                      </p>
                    );
                  })}
                </div>
              </div>
            )}

            {entity.complexity !== undefined && (
              <div>
                <p
                  className="text-xs font-semibold mb-1 uppercase tracking-wider"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  {t.get('common.complexity', 'Complexity')}
                </p>
                <p
                  className="text-lg font-bold"
                  style={{
                    color:
                      entity.complexity >= 10
                        ? 'var(--coral)'
                        : entity.complexity >= 7
                          ? 'var(--amber)'
                          : 'var(--emerald)',
                  }}
                >
                  {entity.complexity}
                </p>
              </div>
            )}

            {entityRecord.coupling !== undefined && (
              <div>
                <p
                  className="text-xs font-semibold mb-1 uppercase tracking-wider"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  {t.get('common.coupling', 'Coupling')}
                </p>
                <p className="text-lg font-bold" style={{ color: 'var(--foreground)' }}>
                  {entityRecord.coupling}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'code' &&
          (() => {
            const classData = realSource ? null : generateDynamicCodeAndIssues(entity);
            const lines = realSource ? realSource.lines : classData!.code.split('\n');
            const baseLine = realSource ? realSource.startLine : 1;

            return (
              <div className="space-y-4">
                <div
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl border text-xs"
                  style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
                >
                  <span className="font-semibold truncate" style={{ color: 'var(--muted-foreground)' }}>
                    File: {filePath || `${entityName}.java`}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    {vsCodeHref && (
                      <a
                        href={vsCodeHref}
                        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold border border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--surface)]"
                      >
                        <ExternalLink size={10} aria-hidden="true" />
                        VS Code
                      </a>
                    )}
                    <span className="font-bold text-[10px]" style={{ color: realSource ? 'var(--emerald)' : 'var(--violet)' }}>
                      {realSource ? 'Real Source' : 'Structural Preview'}
                    </span>
                  </div>
                </div>

                <div
                  className="font-mono text-xs overflow-x-auto rounded-xl border p-4 scrollbar-hide"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                >
                  {lines.map((lineText, idx) => {
                    const lineNum = baseLine + idx;
                    const issue = classData?.issues.find((iss) => iss.line === lineNum);
                    const isHighlighted = Boolean(issue);

                    const highlightColor =
                      issue?.severity === 'critical'
                        ? 'rgba(239, 68, 68, 0.08)'
                        : issue?.severity === 'high'
                          ? 'rgba(245, 158, 11, 0.08)'
                          : 'rgba(59, 130, 246, 0.08)';

                    const borderLeftColor =
                      issue?.severity === 'critical'
                        ? 'var(--coral)'
                        : issue?.severity === 'high'
                          ? 'var(--amber)'
                          : 'var(--sky)';

                    return (
                      <div key={idx} className="flex flex-col">
                        <div
                          className="flex items-start py-0.5"
                          style={{
                            background: isHighlighted ? highlightColor : 'transparent',
                            borderLeft: isHighlighted
                              ? `3px solid ${borderLeftColor}`
                              : '3px solid transparent',
                            paddingLeft: isHighlighted ? '4px' : '7px',
                          }}
                        >
                          <span
                            className="w-6 text-right select-none pr-3"
                            style={{ color: 'var(--muted-foreground)', opacity: 0.6 }}
                          >
                            {lineNum}
                          </span>
                          <span
                            className="flex-1 whitespace-pre leading-5"
                            style={{ color: 'var(--foreground)' }}
                          >
                            {lineText}
                          </span>
                        </div>

                        {issue && (
                          <div
                            className="my-1.5 ml-9 p-3 rounded-lg border text-xs leading-relaxed"
                            style={{
                              background: 'var(--surface-muted)',
                              borderColor: borderLeftColor,
                              borderLeftWidth: '3px',
                            }}
                          >
                            <div
                              className="flex items-center gap-1.5 font-bold mb-1"
                              style={{ color: borderLeftColor }}
                            >
                              <span>
                                {issue.severity === 'critical'
                                  ? '✗ Critical Bug'
                                  : issue.severity === 'high'
                                    ? '⚠ Major Code Smell'
                                    : 'ℹ Info'}
                              </span>
                              <span
                                className="font-mono text-[10px] ml-auto bg-[var(--surface)] px-1.5 py-0.5 rounded border"
                                style={{ color: 'var(--muted-foreground)' }}
                              >
                                {issue.rule}
                              </span>
                            </div>
                            <p style={{ color: 'var(--foreground)' }}>{issue.message}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

        {activeTab === 'methods' && (
          <div>
            {entity.methods && Array.isArray(entity.methods) && entity.methods.length > 0 ? (
              <div className="space-y-2">
                {entity.methods.map((method, idx) => {
                  const methodName =
                    typeof method === 'string' ? method : method?.name || 'Unknown Method';
                  const complexity =
                    typeof method === 'object' && method !== null ? Number(method.complexity || 0) : 0;
                  return (
                    <div
                      key={idx}
                      className="p-3 rounded-xl"
                      style={{
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                        borderLeft: '3px solid var(--violet)',
                      }}
                    >
                      <p className="text-sm font-mono truncate" style={{ color: 'var(--violet)' }}>
                        {methodName}
                      </p>
                      {complexity > 0 && (
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                            Complexity:
                          </span>
                          <SeverityBadge severity={severityFromNumber(complexity)} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
                {t.get('common.noMethods', 'No methods found')}
              </p>
            )}
          </div>
        )}

        {activeTab === 'dependencies' && (
          <div>
            {entity.dependencies && Array.isArray(entity.dependencies) && entity.dependencies.length > 0 ? (
              <div className="space-y-2">
                {entity.dependencies.map((dep, idx) => {
                  const depName =
                    typeof dep === 'string'
                      ? dep
                      : (dep as { name?: string })?.name || 'Unknown Dependency';
                  return (
                    <div
                      key={idx}
                      className="p-2.5 text-sm rounded-xl truncate"
                      style={{
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                        color: 'var(--muted-foreground)',
                      }}
                    >
                      {depName}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
                {t.get('common.noDependencies', 'No dependencies found')}
              </p>
            )}
          </div>
        )}

        {activeTab === 'insights' && (
          <div>
            {risks && risks.length > 0 ? (
              <div className="space-y-3">
                <p
                  className="text-xs font-semibold uppercase tracking-wider mb-2"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  {t.get('risks.title', 'Identified Risks')} ({risks.length})
                </p>
                {risks.map((risk, idx) => {
                  const isExpanded = expandedRisks.includes(idx);

                  return (
                    <div
                      key={idx}
                      className="overflow-hidden rounded-xl"
                      style={{
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedRisks((prev) =>
                            prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
                          )
                        }
                        className="w-full p-4 text-left transition-colors hover:opacity-80 flex items-center justify-between gap-2"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>
                              {risk.type}
                            </p>
                            <SeverityBadge
                              severity={
                                (['critical', 'error', 'high', 'info', 'low', 'medium', 'ok', 'success', 'warning'].includes(
                                  (risk.severity || '').toLowerCase(),
                                )
                                  ? (risk.severity || '').toLowerCase()
                                  : 'info') as
                                  | 'critical'
                                  | 'error'
                                  | 'high'
                                  | 'info'
                                  | 'low'
                                  | 'medium'
                                  | 'ok'
                                  | 'success'
                                  | 'warning'
                              }
                            />
                          </div>
                          {risk.methods && risk.methods.length > 0 && (
                            <p className="text-xs mt-1" style={{ color: 'var(--muted-foreground)' }}>
                              {risk.methods.length}{' '}
                              {t.get('risks.affectedMethods', 'methods affected')}
                            </p>
                          )}
                        </div>
                        <span
                          className="flex-shrink-0 transition-transform duration-200 text-xs"
                          style={{
                            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                            color: 'var(--muted-foreground)',
                          }}
                        >
                          ▼
                        </span>
                      </button>

                      {isExpanded && (
                        <div
                          className="border-t px-4 py-3 space-y-3"
                          style={{ borderColor: 'var(--border)' }}
                        >
                          {risk.description && (
                            <div>
                              <p
                                className="text-xs font-semibold mb-1"
                                style={{ color: 'var(--muted-foreground)' }}
                              >
                                {t.get('risks.description', 'Description')}
                              </p>
                              <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                                {risk.description}
                              </p>
                            </div>
                          )}

                          {risk.methods && risk.methods.length > 0 && (
                            <div>
                              <p
                                className="text-xs font-semibold mb-2"
                                style={{ color: 'var(--muted-foreground)' }}
                              >
                                {t.get('risks.affectedMethods', 'Affected Methods')} (
                                {risk.methods.length})
                              </p>
                              <div className="space-y-1">
                                {risk.methods.map((method, midx) => {
                                  const mn =
                                    typeof method === 'string'
                                      ? method
                                      : method?.name || 'Unknown';
                                  const lineNum =
                                    typeof method === 'object' ? method?.lineNumber : undefined;
                                  return (
                                    <div
                                      key={midx}
                                      className="text-xs font-mono p-2 rounded-lg truncate"
                                      style={{
                                        background: 'var(--surface)',
                                        border: '1px solid var(--border)',
                                        borderLeft: '2px solid var(--violet)',
                                        color: 'var(--violet)',
                                      }}
                                    >
                                      <div className="truncate">{mn}</div>
                                      {lineNum && (
                                        <div style={{ color: 'var(--muted-foreground)' }}>
                                          Line: {lineNum}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {risk.codeSnippet && (
                            <div>
                              <p
                                className="text-xs font-semibold mb-1"
                                style={{ color: 'var(--muted-foreground)' }}
                              >
                                {t.get('risks.codeSnippet', 'Code Snippet')}
                              </p>
                              <pre
                                className="text-xs font-mono p-3 rounded-xl overflow-x-auto max-h-[200px]"
                                style={{
                                  background: 'var(--surface)',
                                  border: '1px solid var(--border)',
                                  borderLeft: '3px solid var(--violet)',
                                }}
                              >
                                {risk.codeSnippet}
                              </pre>
                            </div>
                          )}

                          {risk.recommendation && (
                            <div>
                              <p
                                className="text-xs font-semibold mb-1"
                                style={{ color: 'var(--muted-foreground)' }}
                              >
                                {t.get('risks.recommendation', 'Recommendation')}
                              </p>
                              <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                                {risk.recommendation}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
                  ✨ {t.get('risks.noRisks', 'No critical risks detected')}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
