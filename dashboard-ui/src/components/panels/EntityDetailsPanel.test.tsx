import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { EntityDetailsPanel } from './EntityDetailsPanel';
import { api } from '@/lib/api';

vi.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => ({
    language: 'en',
    t: {
      get: (key: string) => key,
    },
  }),
}));

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return {
    ...actual,
    api: {
      ...actual.api,
      getSourceSnippet: vi.fn(),
    },
  };
});

describe('EntityDetailsPanel structural preview honesty (TR-03)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('labels structural preview explicitly and only emits apkg: rules when no source is available', async () => {
    vi.mocked(api.getSourceSnippet).mockRejectedValue(new Error('No source'));

    const entity = {
      id: 'ctrl-1',
      name: 'UserController',
      stereotype: 'controller',
      file_path: 'src/main/java/com/example/UserController.java',
      package: 'com.example',
      methods: [
        { name: 'getUsers', return_type: 'List<User>', complexity: 4, parameters: [] },
      ],
      dependencies: [],
    };

    const { container } = render(
      <EntityDetailsPanel projectId="proj-1" entity={entity as any} risks={[]} />
    );

    expect(screen.getByText('Structural Preview')).toBeInTheDocument();
    expect(screen.queryByText('Real Source')).not.toBeInTheDocument();

    const text = container.textContent || '';
    expect(text).toContain('apkg:preview');
    expect(text).not.toMatch(/java:S\d+/i);
  });

  it('switches to Real Source when getSourceSnippet returns source lines', async () => {
    vi.mocked(api.getSourceSnippet).mockResolvedValue({
      path: 'src/main/java/com/example/UserService.java',
      start_line: 1,
      end_line: 2,
      total_lines: 2,
      lines: ['public class UserService {', '}'],
    });

    const entity = {
      id: 'svc-1',
      name: 'UserService',
      stereotype: 'service',
      file_path: 'src/main/java/com/example/UserService.java',
      package: 'com.example',
      methods: [],
      dependencies: [],
    };

    render(<EntityDetailsPanel projectId="proj-1" entity={entity as any} risks={[]} />);

    await waitFor(() => {
      expect(screen.getByText('Real Source')).toBeInTheDocument();
    });
    expect(screen.queryByText('Structural Preview')).not.toBeInTheDocument();
    expect(screen.getByText('public class UserService {')).toBeInTheDocument();
  });
});
