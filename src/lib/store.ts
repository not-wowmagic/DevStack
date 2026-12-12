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

export function completedCount(entry: ProgressEntry): number {
    return deriveCompletedIds(entry).size;
}

export function progressPercentFor(entry: ProgressEntry, totalCount: number): number {
    return totalCount ? (completedCount(entry) / totalCount) * 100 : 0;
}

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
