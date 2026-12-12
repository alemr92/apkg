/**
 * Local-only onboarding completion tracking (PROD-02).
 *
 * APKG is local-first with zero telemetry: completion is recorded as a
 * timestamp in this browser's localStorage so the guide can be dismissed
 * and its funnel (started → completed) measured on-device. Nothing leaves
 * the machine.
 */
const COMPLETED_KEY = 'apkg-onboarding-completed-at';
const STARTED_KEY = 'apkg-onboarding-started-at';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable (private mode): onboarding simply re-shows */
  }
}

/** Returned on first sight of the guide; stable afterwards. */
export function onboardingStartedAt(): string {
  const existing = read(STARTED_KEY);
  if (existing) return existing;
  const now = new Date().toISOString();
  write(STARTED_KEY, now);
  return now;
}

export function onboardingCompletedAt(): string | null {
  return read(COMPLETED_KEY);
}

export function markOnboardingCompleted(now: Date = new Date()): string {
  const existing = read(COMPLETED_KEY);
  if (existing) return existing;
  const stamp = now.toISOString();
  write(COMPLETED_KEY, stamp);
  return stamp;
}

/** Step funnel summary for local diagnostics; counts only ever go 0..3. */
export function onboardingFunnel(): { startedAt: string | null; completedAt: string | null; completed: boolean } {
  const completedAt = onboardingCompletedAt();
  return {
    startedAt: read(STARTED_KEY),
    completedAt,
    completed: completedAt !== null,
  };
}
