/**
 * Safe cross-platform IDE deep-link builders (IN-07).
 */
export type IdeKind = 'vscode' | 'idea';

export function buildIdeUri(
  filePath: string,
  line = 1,
  ide: IdeKind = 'vscode',
): string | null {
  const trimmed = filePath.trim();
  if (!trimmed || trimmed.includes('..')) {
    return null;
  }
  const normalized = trimmed.replace(/\\/g, '/');
  const safeLine = Math.max(1, Math.floor(line));
  if (ide === 'idea') {
    return `idea://open?file=${encodeURIComponent(normalized)}&line=${safeLine}`;
  }
  const prefix = normalized.startsWith('/') ? '' : '/';
  return `vscode://file${prefix}${encodeURI(normalized)}:${safeLine}`;
}
