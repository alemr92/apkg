import { describe, it, expect } from 'vitest';
import { buildVsCodeUri, generateDynamicCodeAndIssues, severityFromNumber } from './structuralPreview';

describe('structuralPreview generator (FE-02)', () => {
  it('generates controller structural preview with only apkg: rules', () => {
    const result = generateDynamicCodeAndIssues({
      name: 'OrderController',
      stereotype: 'controller',
      package: 'com.acme.api',
      methods: [{ name: 'createOrder', complexity: 3 }],
      dependencies: ['OrderService'],
    } as any);

    expect(result.code).toContain('@RestController');
    expect(result.code).toContain('public class OrderController');
    expect(result.issues.length).toBeGreaterThan(0);
    for (const issue of result.issues) {
      expect(issue.rule.startsWith('apkg:')).toBe(true);
    }
  });

  it('builds vscode:// URI and maps complexity severity', () => {
    expect(buildVsCodeUri('src\\App.tsx', 15)).toBe('vscode://file/src/App.tsx:15');
    expect(buildVsCodeUri(undefined, 1)).toBeNull();
    expect(severityFromNumber(12)).toBe('critical');
    expect(severityFromNumber(8)).toBe('high');
    expect(severityFromNumber(5)).toBe('medium');
    expect(severityFromNumber(2)).toBe('low');
  });
});
