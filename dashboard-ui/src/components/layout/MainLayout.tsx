import type { ReactNode } from 'react';

/**
 * DS27-02: project pages render inside the single `AppShell`.
 * This adapter preserves the historical `MainLayoutProps` contract
 * (topbar/sidebar/main/panel) so `ProjectDashboard` and
 * `ServiceDetailPage` callers are untouched.
 */
import { AppShell } from './AppShell';

export interface MainLayoutProps {
  topbar?: ReactNode;
  sidebar?: ReactNode;
  main: ReactNode;
  panel?: ReactNode;
  panelOpen: boolean;
  onPanelClose: () => void;
}

export function MainLayout({
  topbar,
  sidebar,
  main,
  panel,
  panelOpen,
  onPanelClose,
}: MainLayoutProps) {
  return (
    <AppShell
      topbar={topbar}
      panel={sidebar}
      main={main}
      drawer={panel}
      drawerOpen={panelOpen}
      onDrawerClose={onPanelClose}
    />
  );
}
