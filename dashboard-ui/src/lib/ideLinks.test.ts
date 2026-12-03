import { describe, expect, it } from 'vitest';
import { buildIdeUri } from './ideLinks';

describe('buildIdeUri (IN-07)', () => {
  it('builds vscode and idea URIs and rejects traversal paths', () => {
    expect(buildIdeUri('C:\\dev\\apkg\\src\\App.tsx', 42, 'vscode')).toBe(
      'vscode://file/C:/dev/apkg/src/App.tsx:42',
    );
    expect(buildIdeUri('/app/Main.java', 17, 'idea')).toBe(
      'idea://open?file=%2Fapp%2FMain.java&line=17',
    );
    expect(buildIdeUri('../secrets.txt', 1, 'vscode')).toBeNull();
  });
});
