import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { useSearchStore } from '@/state/searchStore';
import { GlobalSearchDialog } from './GlobalSearchDialog';

const model = {
  entities: {
    controllers: [
      { name: 'UserController', package: 'com.demo.web' },
      { name: 'OrderController', package: 'com.demo.web' },
    ],
    services: [{ name: 'UserService', package: 'com.demo.service' }],
    repositories: [],
    dtos: [],
  },
};

function openSearch() {
  useSearchStore.setState({ isOpen: true, query: '', selectedIndex: 0 });
}

describe('GlobalSearchDialog', () => {
  beforeEach(() => {
    localStorage.clear();
    useDashboardStore.setState({
      locale: 'es',
      activeSection: 'home',
      selectedComponent: null,
    });
    useSearchStore.setState({
      isOpen: false,
      query: '',
      selectedIndex: 0,
      model: null,
      recentQueries: [],
    });
  });

  it('renders an accessible command palette with localized copy', () => {
    openSearch();
    render(<GlobalSearchDialog model={model} />);

    expect(
      screen.getByRole('dialog', { name: 'Buscar en el proyecto' }),
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText('Buscar clases, servicios, endpoints, dependencias...'),
    ).toBeInTheDocument();
    expect(screen.getByText('Navegación')).toBeInTheDocument();
    expect(screen.getByText('Clases y servicios')).toBeInTheDocument();
    expect(screen.getByRole('listbox', { name: 'Resultados' })).toBeInTheDocument();
  });

  it('filters entities as the user types', async () => {
    openSearch();
    render(<GlobalSearchDialog model={model} />);

    const input = screen.getByPlaceholderText(
      'Buscar clases, servicios, endpoints, dependencias...',
    );
    fireEvent.change(input, { target: { value: 'order' } });

    await waitFor(() => {
      expect(screen.getByRole('option', { name: /OrderController/ })).toBeInTheDocument();
    });
    expect(screen.queryByRole('option', { name: /UserController/ })).not.toBeInTheDocument();
  });

  it('navigates to a section and closes the palette', async () => {
    openSearch();
    render(<GlobalSearchDialog model={model} />);

    fireEvent.click(screen.getByRole('option', { name: 'Vista general' }));

    await waitFor(() => expect(useSearchStore.getState().isOpen).toBe(false));
    expect(useDashboardStore.getState().activeSection).toBe('overview');
  });

  it('opens the classes view with the selected entity', async () => {
    openSearch();
    render(<GlobalSearchDialog model={model} />);

    fireEvent.click(screen.getByRole('option', { name: /UserController/ }));

    await waitFor(() => expect(useSearchStore.getState().isOpen).toBe(false));
    expect(useDashboardStore.getState().activeSection).toBe('classes');
    expect(useDashboardStore.getState().selectedComponent?.name).toBe('UserController');
  });

  it('shows a localized empty state when nothing matches', () => {
    openSearch();
    render(<GlobalSearchDialog model={model} />);

    fireEvent.change(
      screen.getByPlaceholderText('Buscar clases, servicios, endpoints, dependencias...'),
      { target: { value: 'zzzz-no-match' } },
    );

    expect(screen.getByText('No se encontraron resultados.')).toBeInTheDocument();
  });

  it('localizes the palette in English', () => {
    useDashboardStore.setState({ locale: 'en' });
    openSearch();
    render(<GlobalSearchDialog model={model} />);

    expect(screen.getByRole('dialog', { name: 'Search the project' })).toBeInTheDocument();
    expect(screen.getByText('Navigation')).toBeInTheDocument();
    expect(screen.getByText('Classes and services')).toBeInTheDocument();
  });

  it('searches the project model registered in the store', () => {
    useSearchStore.setState({ model });
    openSearch();
    render(<GlobalSearchDialog />);

    expect(screen.getByRole('option', { name: /UserService/ })).toBeInTheDocument();
  });

  it('remembers a query that led to a result and offers it next time', async () => {
    openSearch();
    render(<GlobalSearchDialog model={model} />);

    fireEvent.change(
      screen.getByPlaceholderText('Buscar clases, servicios, endpoints, dependencias...'),
      { target: { value: 'order' } },
    );
    fireEvent.click(await screen.findByRole('option', { name: /OrderController/ }));

    await waitFor(() => expect(useSearchStore.getState().isOpen).toBe(false));
    expect(useSearchStore.getState().recentQueries).toEqual(['order']);
    expect(JSON.parse(localStorage.getItem('apkg.recentSearches.v1') || '[]')).toEqual(['order']);

    act(() => {
      useSearchStore.setState({ isOpen: true, query: '' });
    });

    expect(await screen.findByText('Recientes')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('option', { name: 'order' }));

    expect(useSearchStore.getState().query).toBe('order');
    expect(screen.getByRole('option', { name: /OrderController/ })).toBeInTheDocument();
  });

  it('clears recent searches only when the user asks', async () => {
    useSearchStore.setState({ recentQueries: ['order', 'user'] });
    openSearch();
    render(<GlobalSearchDialog model={model} />);

    fireEvent.click(screen.getByRole('option', { name: 'order' }));
    expect(useSearchStore.getState().recentQueries).toEqual(['order', 'user']);

    act(() => {
      useSearchStore.setState({ query: '' });
    });
    fireEvent.click(
      await screen.findByRole('option', { name: 'Borrar búsquedas recientes' }),
    );

    expect(useSearchStore.getState().recentQueries).toEqual([]);
    expect(screen.queryByText('Recientes')).not.toBeInTheDocument();
    expect(localStorage.getItem('apkg.recentSearches.v1')).toBeNull();
  });
});
