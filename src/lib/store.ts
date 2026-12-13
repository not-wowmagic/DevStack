import type { PersistedState, ProgressEntry } from './persistence';
import { evaluateBadges, LEVELS, type Level } from '@/data/badges';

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

// ---------------------------------------------------- PR12 gamification
// XP rules (section 12): +10 for the first pass of a check, +4 for the first
// manual completion. Repeats award nothing. The awarded arrays make this
// idempotent independently of the progress sets (imports included).

export const XP_FIRST_PASS = 10;
export const XP_MANUAL_COMPLETE = 4;

export function levelForXp(xp: number): Level {
    const safe = Number.isFinite(xp) ? Math.max(0, xp) : 0;
    let current = LEVELS[0];
    for (const level of LEVELS) {
        if (safe >= level.minXp) current = level;
        else break;
    }
    return current;
}

export function xpIntoLevel(xp: number): number {
    const safe = Number.isFinite(xp) ? Math.max(0, xp) : 0;
    return safe - levelForXp(safe).minXp;
}

/** XP still needed for the next level; 0 at the maximum level. */
export function xpToNext(xp: number): number {
    const safe = Number.isFinite(xp) ? Math.max(0, xp) : 0;
    const index = LEVELS.findIndex(level => level.level === levelForXp(safe).level);
    const next = LEVELS[index + 1];
    return next ? Math.max(0, next.minXp - safe) : 0;
}

/** Width of the current level band, for the progressbar max. */
export function levelSpan(xp: number): number {
    const safe = Number.isFinite(xp) ? Math.max(0, xp) : 0;
    const index = LEVELS.findIndex(level => level.level === levelForXp(safe).level);
    const next = LEVELS[index + 1];
    return next ? next.minXp - LEVELS[index].minXp : Math.max(1, LEVELS[index].minXp + 1);
}

export function awardFirstPass(
    xp: number,
    firstPassAwarded: string[],
    lessonId: string,
): { xp: number; firstPassAwarded: string[]; awarded: number } {
    if (firstPassAwarded.includes(lessonId)) {
        return { xp, firstPassAwarded, awarded: 0 };
    }
    return {
        xp: xp + XP_FIRST_PASS,
        firstPassAwarded: [...firstPassAwarded, lessonId],
        awarded: XP_FIRST_PASS,
    };
}

export function awardManualComplete(
    xp: number,
    manualAwarded: string[],
    lessonId: string,
): { xp: number; manualAwarded: string[]; awarded: number } {
    if (manualAwarded.includes(lessonId)) {
        return { xp, manualAwarded, awarded: 0 };
    }
    return {
        xp: xp + XP_MANUAL_COMPLETE,
        manualAwarded: [...manualAwarded, lessonId],
        awarded: XP_MANUAL_COMPLETE,
    };
}

/** Badge ids newly qualified for, excluding ones already stored. */
export function newlyEarnedBadges(
    state: Pick<PersistedState, 'progress' | 'streak' | 'badges'>,
): string[] {
    return evaluateBadges(state).filter(id => !state.badges.includes(id));
}
