// @ts-nocheck -- node APIs are available under vitest but the app tsconfig
// intentionally excludes @types/node.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * FE-13 guard: the UI must work with zero runtime network for fonts/icons.
 * Fails if a remote font/CDN stylesheet sneaks back into the entry points.
 */
describe('local fonts & icons (FE-13)', () => {
  const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), 'utf8');

  it('bundles variable fonts locally instead of loading them remotely', () => {
    const main = read('src/main.tsx');
    expect(main).toContain('@fontsource-variable/inter');
    expect(main).toContain('@fontsource-variable/jetbrains-mono');
  });

  it('has no remote stylesheet/font references in entry files', () => {
    const offenders: string[] = [];
    for (const rel of ['index.html', 'src/main.tsx', 'src/styles.css']) {
      const text = read(rel);
      if (/fonts\.googleapis|fonts\.gstatic|unpkg\.com|cdn\.|jsdelivr/.test(text)) {
        offenders.push(rel);
      }
    }
    expect(offenders).toEqual([]);
  });

  it('font stacks prefer the bundled variable faces', () => {
    const css = read('src/styles.css');
    expect(css).toContain("'Inter Variable'");
    expect(css).toContain("'JetBrains Mono Variable'");
  });
});
