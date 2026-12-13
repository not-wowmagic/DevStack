import type { ProgressEntry } from './persistence';

// PR3/T25: pure progress helpers at the store seam. App holds the state
// (smallest store that works); these functions own the honest-progress
// maths so it is testable without DOM or data-loader imports.
// Denominator rule: callers always pass the FULL track lesson count.

export function emptyProgressEntry(): ProgressEntry {
    return { completed: [], passed: [], manuallyCompleted: [] };
}

/** Completed = passed ∪ manuallyCompleted (stored `completed` is derived). */
export function deriveCompletedIds(entry: ProgressEntry): Set<string> {
    return new Set([...entry.passed, ...entry.manuallyCompleted]);
}

// Percent maths lives in lessonUtils.progressPercent (single source);
// callers pass deriveCompletedIds(entry).size over the FULL track total.

function withSyncedCompleted(passed: string[], manuallyCompleted: string[]): ProgressEntry {
    const completed = [...new Set([...passed, ...manuallyCompleted])];
    return { completed, passed, manuallyCompleted };
}

export function markManuallyCompleted(entry: ProgressEntry, lessonId: string): ProgressEntry {
    if (entry.manuallyCompleted.includes(lessonId)) return entry;
    return withSyncedCompleted(entry.passed, [...entry.manuallyCompleted, lessonId]);
}

export function markPassed(entry: ProgressEntry, lessonId: string): ProgressEntry {
    if (entry.passed.includes(lessonId)) return entry;
    return withSyncedCompleted([...entry.passed, lessonId], entry.manuallyCompleted);
}

/** PR9/T87: toggle a guidance step tick by index, keeping numeric order. */
export function toggleStep(checked: string[], index: number): string[] {
    const key = String(index);
    const next = checked.includes(key) ? checked.filter(v => v !== key) : [...checked, key];
    return next.sort((a, b) => Number(a) - Number(b));
}
