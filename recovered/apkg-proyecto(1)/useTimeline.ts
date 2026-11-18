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
        const data = await api.getProjectTimeline(projectId);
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
