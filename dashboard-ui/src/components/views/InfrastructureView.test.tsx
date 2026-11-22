import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { InfrastructureView } from './InfrastructureView';

const model = {
  technology_stack: {
    platforms: ['Java 21'],
    frameworks: ['Spring Boot'],
    libraries: ['Jackson'],
    patterns: ['MVC'],
  },
} as any;

describe('InfrastructureView', () => {
  beforeEach(() => {
    useDashboardStore.setState({ locale: 'es' });
  });

  it('renders the detected stack in Spanish without runtime claims', () => {
    render(<InfrastructureView model={model} />);

    expect(screen.getByRole('heading', { name: 'Infraestructura y stack' })).toBeInTheDocument();
    expect(screen.getByText('Sin telemetría de ejecución')).toBeInTheDocument();
    expect(screen.getByText('Plataformas')).toBeInTheDocument();
    expect(screen.getByText('Java 21')).toBeInTheDocument();
    expect(screen.getByText('Spring Boot')).toBeInTheDocument();
    expect(screen.getByText('Jackson')).toBeInTheDocument();
    expect(screen.getByText('MVC')).toBeInTheDocument();
  });

  it('switches the stack groups to English', () => {
    useDashboardStore.setState({ locale: 'en' });
    render(<InfrastructureView model={model} />);

    expect(screen.getByRole('heading', { name: 'Infrastructure and stack' })).toBeInTheDocument();
    expect(screen.getByText('No runtime telemetry')).toBeInTheDocument();
    expect(screen.getByText('Platforms')).toBeInTheDocument();
    expect(screen.getByText('Frameworks')).toBeInTheDocument();
    expect(screen.getByText('Libraries')).toBeInTheDocument();
    expect(screen.getByText('Detected patterns')).toBeInTheDocument();
  });

  it('shows the empty state when no stack is present', () => {
    render(<InfrastructureView model={{ technology_stack: {} } as any} />);

    expect(screen.getByText('Sin stack detectado')).toBeInTheDocument();
    expect(
      screen.getByText('No se ha detectado un stack tecnológico en este modelo de análisis.'),
    ).toBeInTheDocument();
  });
});
