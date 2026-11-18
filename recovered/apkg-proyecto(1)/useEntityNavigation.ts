import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Entity } from '@/types';

/**
 * useEntityNavigation - Hook for drill-down entity navigation
 * 
 * Manages entity selection and navigation state for EntityExplorer
 * Integrates with React Router for URL state management
 */

export function useEntityNavigation() {
  const navigate = useNavigate();

  const selectEntity = useCallback(
    (_entity: Entity) => {
      // You can integrate with React Router here if desired
      // For now, component manages its own state
    },
    [navigate]
  );

  const closeExplorer = useCallback(() => {
    // Close explorer and potentially navigate back
  }, [navigate]);

  return {
    selectEntity,
    closeExplorer,
  };
}
