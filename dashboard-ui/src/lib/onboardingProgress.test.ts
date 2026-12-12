import { beforeEach, describe, expect, it } from 'vitest';
import {
  markOnboardingCompleted,
  onboardingCompletedAt,
  onboardingFunnel,
  onboardingStartedAt,
} from './onboardingProgress';

describe('onboardingProgress (PROD-02)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('records the first sight and keeps it stable', () => {
    const first = onboardingStartedAt();
    expect(new Date(first).toString()).not.toBe('Invalid Date');
    expect(onboardingStartedAt()).toBe(first);
    expect(onboardingFunnel().completed).toBe(false);
  });

  it('marks completion once and never overwrites the stamp', () => {
    const stamped = markOnboardingCompleted(new Date('2026-12-12T10:00:00.000Z'));
    expect(stamped).toBe('2026-12-12T10:00:00.000Z');
    expect(markOnboardingCompleted(new Date('2027-01-01T00:00:00.000Z'))).toBe(stamped);
    expect(onboardingCompletedAt()).toBe(stamped);
    expect(onboardingFunnel().completed).toBe(true);
  });
});
