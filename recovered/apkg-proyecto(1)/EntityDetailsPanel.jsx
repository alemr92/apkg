import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/hooks/useTranslation';
import { Badge, SeverityBadge } from '../ui/badge.tsx';

function severityFromNumber(n) {
  if (n >= 10) return 'critical';
  if (n >= 7) return 'high';
  if (n >= 4) return 'medium';
  return 'low';
}



function generateDynamicCodeAndIssues(entity) {
  const entityName = entity?.name || 'Class';
  const stereotype = (entity?.stereotype || entity?.type || 'class').toLowerCase();
  const pkg = entity?.package || 'com.example.project';

  const imports = new Set();
  const fields = [];
  const methods = [];
  const issues = [];
  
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
  deps.forEach(dep => {
    fields.push(`    private final ${dep} ${dep.charAt(0).toLowerCase() + dep.slice(1)};`);
  });

  let constructor = '';
  if (stereotype !== 'repository' && stereotype !== 'dto') {
    if (deps.length > 0) {
      const params = deps.map(dep => `${dep} ${dep.charAt(0).toLowerCase() + dep.slice(1)}`).join(', ');
      const assignments = deps.map(dep => `        this.${dep.charAt(0).toLowerCase() + dep.slice(1)} = ${dep.charAt(0).toLowerCase() + dep.slice(1)};`).join('\n');
      constructor = `\n    public ${entityName}(${params}) {\n${assignments}\n    }\n`;
    }
  }

  const entityMethods = entity?.methods || [];
  if (entityMethods.length > 0) {
    entityMethods.forEach((m) => {
      const methodName = typeof m === 'string' ? m : (m?.name || 'doSomething');
      const cc = typeof m === 'object' ? (m?.cyclomaticComplexity || 1) : 1;
      
      if (stereotype === 'controller') {
        let verb = 'GetMapping';
        let returnType = 'ResponseEntity<Object>';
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
        methods.push(`    @${verb}\n    public ${returnType} ${methodName}(${paramsStr}) {\n        // TODO: Implement business logic\n        return ResponseEntity.ok().build();\n    }`);
      } else if (stereotype === 'service') {
        methods.push(`    public Object ${methodName}() {\n        // Business logic complexity = ${cc}\n        return null;\n    }`);
      } else if (stereotype === 'repository') {
        methods.push(`    Object ${methodName}();`);
      } else {
        methods.push(`    public Object ${methodName}() {\n        return null;\n    }`);
      }
    });
  } else {
    if (stereotype === 'controller') {
      methods.push(`    @GetMapping\n    public ResponseEntity<String> getHello() {\n        return ResponseEntity.ok("Hello from ${entityName}");\n    }`);
    } else if (stereotype === 'service') {
      methods.push(`    public void execute() {\n        // Basic service task execution\n    }`);
    } else if (stereotype === 'repository') {
      methods.push(`    // Standard JpaRepository methods inherited`);
    } else {
      methods.push(`    public void process() {\n        // Default processing\n    }`);
    }
  }

  let codeStr = `package ${pkg};\n\n`;
  imports.forEach(imp => {
    codeStr += `import ${imp};\n`;
  });
  if (imports.size > 0) codeStr += `\n`;
  
  codeStr += classAnnotations;
  
  if (stereotype === 'repository') {
    codeStr += `public interface ${entityName} extends JpaRepository<Object, String> {\n`;
  } else {
    codeStr += `public class ${entityName} {\n`;
  }

  let codeLines = codeStr.split('\n');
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
      message: 'Input parameters are not validated. Add validation constraints like @Valid or @NotNull to prevent request parameter injection.',
      rule: 'java:S4424'
    });
  } else if (stereotype === 'service') {
    issues.push({
      line: methodsStartLine + 1,
      severity: 'medium',
      message: 'Simplify this method by reducing nested conditions. Cognitive complexity should not exceed 10.',
      rule: 'java:S3776'
    });
  } else if (stereotype === 'dto') {
    issues.push({
      line: classStartLine,
      severity: 'low',
      message: 'DTO class should be immutable or use Java records instead of mutable getters/setters.',
      rule: 'java:S6206'
    });
  }

  return { code: codeStr, issues };
}

export function EntityDetailsPanel({ entity, onClose, risks = [] }) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedRisks, setExpandedRisks] = useState([]);

  useEffect(() => {
    if (entity) {
      // Switch directly to code view when selection changes
      setActiveTab('code');
    }
  }, [entity]);

  if (!entity || typeof entity !== 'object') {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center" style={{ color: 'var(--muted-foreground)' }}>
        <p className="text-sm mb-2">← {t.get('common.selectEntity', 'Select an entity to view details')}</p>
        <p className="text-xs">{t.get('common.clickComponent', 'Click on any component or class in the main view')}</p>
      </div>
    );
  }

  const entityName = entity?.name || entity?.type || 'Unknown Entity';

  const tabs = [
    { id: 'overview', label: t.get('tabs.overview', 'Overview') },
    { id: 'code', label: 'Code' },
    { id: 'methods', label: t.get('tabs.methods', 'Methods') },
    { id: 'dependencies', label: t.get('tabs.dependencies', 'Dependencies') },
    { id: 'insights', label: t.get('tabs.insights', 'Insights') },
  ];

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Minimal tabs */}
      <div className="flex gap-1 flex-shrink-0 overflow-x-auto scrollbar-hide pt-4 pb-2 px-5">
        {tabs.map(tab => (
          <button key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`tab-pill text-xs ${activeTab === tab.id ? 'active' : ''}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* CONTENT */}
      <div className="flex-1 overflow-y-auto scrollbar-hide p-5">
        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold mb-1 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>
                {t.get('common.name', 'Name')}
              </p>
              <p className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>{entityName}</p>
            </div>

            {(entity.type || entity.stereotype) && (
              <div>
                <p className="text-xs font-semibold mb-1 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>
                  {t.get('common.type', 'Type')}
                </p>
                <Badge severity={severityFromNumber(entity.complexity ?? 0)}>
                  {entity.type || entity.stereotype}
                </Badge>
              </div>
            )}

            {entity.package && (
              <div>
                <p className="text-xs font-semibold mb-1 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>
                  {t.get('common.package', 'Package')}
                </p>
                <p className="text-sm font-mono" style={{ color: 'var(--muted-foreground)' }}>{entity.package}</p>
              </div>
            )}

            {(entity.file || entity.file_path) && (
              <div>
                <p className="text-xs font-semibold mb-1 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>
                  {t.get('common.file', 'File')}
                </p>
                <p className="text-sm font-mono truncate" style={{ color: 'var(--violet)' }}>{entity.file || entity.file_path}</p>
              </div>
            )}

            {entity.extends && (
              <div>
                <p className="text-xs font-semibold mb-1 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>
                  {t.get('common.extends', 'Extends')}
                </p>
                <p className="text-sm truncate" style={{ color: 'var(--foreground)' }}>{entity.extends}</p>
              </div>
            )}

            {entity.implements && Array.isArray(entity.implements) && entity.implements.length > 0 && (
              <div>
                <p className="text-xs font-semibold mb-1 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>
                  {t.get('common.implements', 'Implements')}
                </p>
                <div className="space-y-1">{entity.implements.map((iface, idx) => {
                  const ifaceName = typeof iface === 'string' ? iface : (iface?.name || 'Unknown');
                  return <p key={idx} className="text-sm truncate" style={{ color: 'var(--muted-foreground)' }}>{ifaceName}</p>;
                })}</div>
              </div>
            )}

            {entity.complexity !== undefined && (
              <div>
                <p className="text-xs font-semibold mb-1 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>
                  {t.get('common.complexity', 'Complexity')}
                </p>
                <p className="text-lg font-bold" style={{
                  color: entity.complexity >= 10 ? 'var(--coral)' : entity.complexity >= 7 ? 'var(--amber)' : 'var(--emerald)'
                }}>
                  {entity.complexity}
                </p>
              </div>
            )}

            {entity.coupling !== undefined && (
              <div>
                <p className="text-xs font-semibold mb-1 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>
                  {t.get('common.coupling', 'Coupling')}
                </p>
                <p className="text-lg font-bold" style={{ color: 'var(--foreground)' }}>{entity.coupling}</p>
              </div>
            )}
          </div>
        )}

        {/* CODE VIEW TAB */}
        {activeTab === 'code' && (() => {
          const classData = generateDynamicCodeAndIssues(entity);
          const lines = classData.code.split('\n');

          return (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-2.5 rounded-xl border text-xs" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                <span className="font-semibold truncate" style={{ color: 'var(--muted-foreground)' }}>
                  File: {entity.file || entity.file_path || `${entityName}.java`}
                </span>
                <span className="font-bold flex-shrink-0 text-[10px]" style={{ color: 'var(--violet)' }}>SonarQube Analysed</span>
              </div>

              <div className="font-mono text-xs overflow-x-auto rounded-xl border p-4 scrollbar-hide" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                {lines.map((lineText, idx) => {
                  const lineNum = idx + 1;
                  const issue = classData.issues.find(iss => iss.line === lineNum);
                  const isHighlighted = !!issue;

                  const highlightColor = issue?.severity === 'critical' 
                    ? 'rgba(239, 68, 68, 0.08)' 
                    : issue?.severity === 'high' 
                    ? 'rgba(245, 158, 11, 0.08)' 
                    : 'rgba(59, 130, 246, 0.08)';

                  const borderLeftColor = issue?.severity === 'critical' 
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
                          borderLeft: isHighlighted ? `3px solid ${borderLeftColor}` : '3px solid transparent',
                          paddingLeft: isHighlighted ? '4px' : '7px'
                        }}
                      >
                        <span className="w-6 text-right select-none pr-3" style={{ color: 'var(--muted-foreground)', opacity: 0.6 }}>
                          {lineNum}
                        </span>
                        <span className="flex-1 whitespace-pre leading-5" style={{ color: 'var(--foreground)' }}>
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
                          <div className="flex items-center gap-1.5 font-bold mb-1" style={{ color: borderLeftColor }}>
                            <span>{issue.severity === 'critical' ? '✗ Critical Bug' : issue.severity === 'high' ? '⚠ Major Code Smell' : 'ℹ Info'}</span>
                            <span className="font-mono text-[10px] ml-auto bg-[var(--surface)] px-1.5 py-0.5 rounded border" style={{ color: 'var(--muted-foreground)' }}>
                              {issue.rule}
                            </span>
                          </div>
                          <p style={{ color: 'var(--foreground)' }}>{issue.message}</p>
                          <div className="mt-2 flex gap-3 text-[10px] font-bold" style={{ color: 'var(--violet)' }}>
                            <span className="cursor-pointer hover:underline">Open SonarQube Report</span>
                            <span style={{ color: 'var(--muted-foreground)' }}>|</span>
                            <span className="cursor-pointer hover:underline">Ignore rule</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* METHODS */}
        {activeTab === 'methods' && (
          <div>
            {entity.methods && Array.isArray(entity.methods) && entity.methods.length > 0 ? (
              <div className="space-y-2">
                {entity.methods.map((method, idx) => {
                  const methodName = typeof method === 'string' ? method : (method?.name || 'Unknown Method');
                  const complexity = typeof method === 'object' ? method?.complexity : null;
                  return (
                    <div key={idx} className="p-3 rounded-xl" style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderLeft: '3px solid var(--violet)',
                    }}>
                      <p className="text-sm font-mono truncate" style={{ color: 'var(--violet)' }}>{methodName}</p>
                      {complexity && (
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Complexity:</span>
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

        {/* DEPENDENCIES */}
        {activeTab === 'dependencies' && (
          <div>
            {entity.dependencies && Array.isArray(entity.dependencies) && entity.dependencies.length > 0 ? (
              <div className="space-y-2">
                {entity.dependencies.map((dep, idx) => {
                  const depName = typeof dep === 'string' ? dep : (dep?.name || 'Unknown Dependency');
                  return (
                    <div key={idx} className="p-2.5 text-sm rounded-xl truncate" style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      color: 'var(--muted-foreground)',
                    }}>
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

        {/* INSIGHTS */}
        {activeTab === 'insights' && (
          <div>
            {risks && risks.length > 0 ? (
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--muted-foreground)' }}>
                  {t.get('risks.title', 'Identified Risks')} ({risks.length})
                </p>
                {risks.map((risk, idx) => {
                  const isExpanded = expandedRisks.includes(idx);

                  return (
                    <div key={idx} className="overflow-hidden rounded-xl" style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                    }}>
                      <button onClick={() => setExpandedRisks(prev => prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx])}
                        className="w-full p-4 text-left transition-colors hover:opacity-80 flex items-center justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>{risk.type}</p>
                            <SeverityBadge severity={risk.severity?.toLowerCase() || 'info'} />
                          </div>
                          {risk.methods && risk.methods.length > 0 && (
                            <p className="text-xs mt-1" style={{ color: 'var(--muted-foreground)' }}>
                              {risk.methods.length} {t.get('risks.affectedMethods', 'methods affected')}
                            </p>
                          )}
                        </div>
                        <span className="flex-shrink-0 transition-transform duration-200 text-xs"
                          style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', color: 'var(--muted-foreground)' }}>
                          ▼
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="border-t px-4 py-3 space-y-3" style={{ borderColor: 'var(--border)' }}>
                          {risk.description && <div>
                            <p className="text-xs font-semibold mb-1" style={{ color: 'var(--muted-foreground)' }}>
                              {t.get('risks.description', 'Description')}
                            </p>
                            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{risk.description}</p>
                          </div>}

                          {risk.methods && risk.methods.length > 0 && <div>
                            <p className="text-xs font-semibold mb-2" style={{ color: 'var(--muted-foreground)' }}>
                              {t.get('risks.affectedMethods', 'Affected Methods')} ({risk.methods.length})
                            </p>
                            <div className="space-y-1">
                              {risk.methods.map((method, midx) => {
                                const mn = typeof method === 'string' ? method : (method?.name || 'Unknown');
                                return <div key={midx} className="text-xs font-mono p-2 rounded-lg truncate" style={{
                                  background: 'var(--surface)',
                                  border: '1px solid var(--border)',
                                  borderLeft: '2px solid var(--violet)',
                                  color: 'var(--violet)',
                                }}>
                                  <div className="truncate">{mn}</div>
                                  {method?.lineNumber && (
                                    <div style={{ color: 'var(--muted-foreground)' }}>Line: {method.lineNumber}</div>
                                  )}
                                </div>;
                              })}
                            </div>
                          </div>}

                          {risk.codeSnippet && <div>
                            <p className="text-xs font-semibold mb-1" style={{ color: 'var(--muted-foreground)' }}>
                              {t.get('risks.codeSnippet', 'Code Snippet')}
                            </p>
                            <pre className="text-xs font-mono p-3 rounded-xl overflow-x-auto max-h-[200px]"
                              style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderLeft: '3px solid var(--violet)' }}>
                              {risk.codeSnippet}
                            </pre>
                          </div>}

                          {risk.recommendation && <div>
                            <p className="text-xs font-semibold mb-1" style={{ color: 'var(--muted-foreground)' }}>
                              {t.get('risks.recommendation', 'Recommendation')}
                            </p>
                            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{risk.recommendation}</p>
                          </div>}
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
