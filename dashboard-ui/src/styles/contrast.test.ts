import { describe, it, expect } from 'vitest';

declare const require: (id: string) => any;
declare const __dirname: string;
const fs = require('node:fs');
const path = require('node:path');
const css: string = fs.readFileSync(path.resolve(__dirname, '../styles.css'), 'utf-8');

function parseHex(hex: string): [number, number, number] {
  const clean = hex.trim().replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(parseHex(hexA));
  const lumB = relativeLuminance(parseHex(hexB));
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

function extractVars(block: string): Record<string, string> {
  const vars: Record<string, string> = {};
  const regex = /(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,6})\s*;/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(block)) !== null) {
    vars[match[1]] = match[2];
  }
  return vars;
}

describe('Design system WCAG 2.2 AA token contrast (A11Y-05)', () => {
  // DS27-01: the source of truth is `:root` = warm light by default and
  // `html.dark` = the derived dark variant (driven by data-theme).
  const darkMatch = css.match(/html\.dark\s*\{([\s\S]*?)\r?\n\s*\}/);
  const lightMatch = css.match(/:root\s*,\s*html\.light\s*\{([\s\S]*?)\r?\n\s*\}/);

  const darkVars = extractVars(darkMatch?.[1] ?? '');
  const lightVars = extractVars(lightMatch?.[1] ?? '');

  const textTokens = [
    '--foreground',
    '--muted-foreground',
    '--primary',
    '--teal',
    '--rose',
    '--sky',
    '--coral',
    '--emerald',
    '--destructive',
  ];

  it('meets AA >= 4.5:1 contrast for all text/semantic tokens in dark mode', () => {
    expect(darkVars['--background']).toBeTruthy();
    expect(darkVars['--card']).toBeTruthy();
    for (const token of textTokens) {
      const fg = darkVars[token];
      expect(fg, `Missing dark token ${token}`).toBeTruthy();
      expect(contrastRatio(fg, darkVars['--background']), `${token} vs --background`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(fg, darkVars['--card']), `${token} vs --card`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('meets AA >= 4.5:1 contrast for all text/semantic tokens in light mode', () => {
    expect(lightVars['--background']).toBeTruthy();
    expect(lightVars['--card']).toBeTruthy();
    for (const token of textTokens) {
      const fg = lightVars[token];
      expect(fg, `Missing light token ${token}`).toBeTruthy();
      expect(contrastRatio(fg, lightVars['--background']), `${token} vs --background`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(fg, lightVars['--card']), `${token} vs --card`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
