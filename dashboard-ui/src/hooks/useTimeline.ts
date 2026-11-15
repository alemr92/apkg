import { useState, useEffect } from 'react';
import type { TimelineEntry } from '@/types';
import { api } from '@/lib/api';

interface UseTimelineReturn {
  timeline: TimelineEntry[];
  isLoading: boolean;
  error: Error | null;
}

export function useTimeline(projectId: string): UseTimelineReturn {
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setIsLoading(true);
        setError(null);

        // Standalone artifacts have no API. Build the timeline from the
        // embedded static project instead of emitting a guaranteed 404.
        if (sessionStorage.getItem('isStaticMode') === 'true' || projectId === 'static-project') {
          const raw = sessionStorage.getItem('staticProject');
          if (raw) {
            const project = JSON.parse(raw);
            if (project?.has_model) {
              if (!cancelled) {
                setTimeline([{
                  analyzed_at: project.last_analysis_at || project.last_analysis || new Date().toISOString(),
                  score: typeof project.score === 'number' ? project.score : null,
                  grade: project.grade || null,
                  classes_count: project.classes_count || 0,
                  endpoints_count: project.endpoints_count || 0,
                  smells_count: project.smells_count || 0,
                }]);
              }
            }
          }
          return;
        }

        const data = await api.getProjectTimeline(projectId, true);
        if (!cancelled) {
          setTimeline(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error('Failed to load timeline'));
          setTimeline([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    load();
    return () => { cancelled = true; };
  }, [projectId]);

  return { timeline, isLoading, error };
}
