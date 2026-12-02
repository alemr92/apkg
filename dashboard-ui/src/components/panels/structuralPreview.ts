import type { Entity } from '@/types';

export interface GeneratedIssue {
  line: number;
  severity: 'critical' | 'high' | 'medium' | 'low';
  message: string;
  rule: string;
}

export function severityFromNumber(n: number): 'critical' | 'high' | 'medium' | 'low' {
  if (n >= 10) return 'critical';
  if (n >= 7) return 'high';
  if (n >= 4) return 'medium';
  return 'low';
}

export function buildVsCodeUri(filePath?: string, line?: number): string | null {
  if (!filePath) return null;
  const normalized = filePath.replace(/\\/g, '/');
  const lineSuffix = typeof line === 'number' && line > 0 ? `:${line}` : '';
  return `vscode://file/${normalized.startsWith('/') ? normalized.slice(1) : normalized}${lineSuffix}`;
}

/**
 * Generates an explicitly labeled structural preview when raw source files
 * cannot be read. Every synthetic rule is prefixed with ``apkg:``.
 */
export function generateDynamicCodeAndIssues(entity: Entity): {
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
