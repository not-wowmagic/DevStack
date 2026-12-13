import type { LanguageId } from './schema';

// PR12/T124/T127: data-only levels, badge catalogue and pure evaluator.
// XP never gates lessons and badges never expire; this module owns names,
// thresholds and requirement copy. No DOM, storage or time reads.

/** XP rules (section 12): +10 first passing check, +4 first manual completion. */
export const XP_FIRST_PASS = 10;
export const XP_MANUAL_COMPLETE = 4;

export interface Level {
    level: number;
    name: string;
    minXp: number;
}

export const LEVELS: Level[] = [
    { level: 1, name: 'Newcomer', minXp: 0 },
    { level: 2, name: 'Explorer', minXp: 50 },
    { level: 3, name: 'Builder', minXp: 120 },
    { level: 4, name: 'Confident', minXp: 220 },
    { level: 5, name: 'Maker', minXp: 300 },
];

/** Lesson totals used by track-finisher badges (kept in sync by tests). */
export const TRACK_TOTALS: Record<LanguageId, number> = {
    javascript: 10,
    python: 12,
    typescript: 6,
    css: 6,
    java: 3,
};

const TRACK_LABELS: Record<LanguageId, string> = {
    javascript: 'JavaScript',
    python: 'Python',
    typescript: 'TypeScript',
    css: 'CSS',
    java: 'Java',
};

export interface BadgeDefinition {
    id: string;
    name: string;
    requirement: string;
}

const trackFinishers: BadgeDefinition[] = (
    ['javascript', 'python', 'typescript', 'css', 'java'] as LanguageId[]
).map(id => ({
    id: `track-finisher-${id}`,
    name: `${TRACK_LABELS[id]} Finisher`,
    requirement: `Complete all ${TRACK_TOTALS[id]} ${TRACK_LABELS[id]} lessons (pass or manual).`,
}));

export const BADGES: BadgeDefinition[] = [
    {
        id: 'first-check-pass',
        name: 'First Pass',
        requirement: 'Pass your first lesson check.',
    },
    {
        id: 'polyglot',
        name: 'Polyglot',
        requirement: 'Pass a checked lesson in JavaScript, Python and TypeScript.',
    },
    {
        id: 'ten-checks',
        name: 'Ten Checks',
        requirement: 'Pass checks in 10 different lessons.',
    },
    {
        id: 'seven-day-streak',
        name: 'Seven-Day Streak',
        requirement: 'Open DevStack on seven days in a row.',
    },
    ...trackFinishers,
];

export const BADGE_IDS = BADGES.map(badge => badge.id);

export interface BadgeProgress {
    passed: string[];
    manuallyCompleted: string[];
}

export interface BadgeState {
    progress: Record<string, BadgeProgress>;
    streak: { longest: number };
}

const RUNNABLE: LanguageId[] = ['javascript', 'python', 'typescript'];

/**
 * Evaluated badges, in BADGES order. Pure and idempotent: callers append only
 * ids not already stored. Streak uses `longest` so an earned badge never
 * disappears when the current streak resets.
 */
export function evaluateBadges(state: BadgeState): string[] {
    const entry = (id: string): BadgeProgress =>
        state.progress[id] ?? { completed: [], passed: [], manuallyCompleted: [] };
    const passedCount = (id: string) => new Set(entry(id).passed).size;
    const completedCount = (id: string) =>
        new Set([...entry(id).passed, ...entry(id).manuallyCompleted]).size;
    const totalPassed = Object.keys(TRACK_TOTALS).reduce((sum, id) => sum + passedCount(id), 0);

    const earned = new Set<string>();
    if (totalPassed >= 1) earned.add('first-check-pass');
    if (RUNNABLE.every(id => passedCount(id) >= 1)) earned.add('polyglot');
    if (totalPassed >= 10) earned.add('ten-checks');
    if (state.streak.longest >= 7) earned.add('seven-day-streak');
    for (const id of Object.keys(TRACK_TOTALS) as LanguageId[]) {
        if (completedCount(id) >= TRACK_TOTALS[id]) earned.add(`track-finisher-${id}`);
    }
    return BADGES.map(badge => badge.id).filter(id => earned.has(id));
}
