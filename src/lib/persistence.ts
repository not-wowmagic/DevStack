// PR3/T24: localStorage persistence, schema v1 (exact §9 shape) plus the
// migration-safe `lastLesson` reconciliation field (see DECISIONS.md).
// Safe-parse contract: missing/corrupt/wrong-shape/future data -> defaults
// (+ console.warn), never a crash. Future versions are backed up raw first.
import { XP_FIRST_PASS, XP_MANUAL_COMPLETE } from '@/data/badges';

export const STORAGE_KEY = 'devstack.v1';
export const BACKUP_KEY = 'devstack.v1.backup';

export interface ProgressEntry {
    completed: string[];
    passed: string[];
    manuallyCompleted: string[];
}

export interface Streak {
    lastActiveDate: string | null;
    current: number;
    longest: number;
}

export type Theme = 'light' | 'dark';

export interface PersistedState {
    version: 1;
    progress: Record<string, ProgressEntry>;
    code: Record<string, string>;
    xp: number;
    firstPassAwarded: string[];
    badges: string[];
    /** PR12/T125: lessons whose first manual completion awarded XP. */
    manualAwarded: string[];
    streak: Streak;
    theme: Theme;
    consoleOpen: boolean;
    lastLesson: Record<string, string>;
    /** PR9/T87: ticked guidance steps per `lang/lesson` key (additive in v1). */
    stepChecks: Record<string, string[]>;
    /** PR10/T100: number of hints revealed per `lang/lesson` (0-2). */
    hintsRevealed: Record<string, number>;
}

export interface StorageLike {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
    removeItem(key: string): void;
}

export function systemTheme(): Theme {
    return typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
}

export function defaultPersistedState(): PersistedState {
    return {
        version: 1,
        progress: {},
        code: {},
        xp: 0,
        firstPassAwarded: [],
        badges: [],
        manualAwarded: [],
        streak: { lastActiveDate: null, current: 0, longest: 0 },
        theme: systemTheme(),
        consoleOpen: true,
        lastLesson: {},
        stepChecks: {},
        hintsRevealed: {},
    };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stringArray(value: unknown): string[] {
    return Array.isArray(value) ? value.filter(v => typeof v === 'string') : [];
}

function finiteNumber(value: unknown): number {
    return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function sanitizeProgress(value: unknown): Record<string, ProgressEntry> {
    if (!isRecord(value)) return {};
    const out: Record<string, ProgressEntry> = {};
    for (const [langId, entry] of Object.entries(value)) {
        if (!isRecord(entry)) continue;
        out[langId] = {
            completed: stringArray(entry.completed),
            passed: stringArray(entry.passed),
            manuallyCompleted: stringArray(entry.manuallyCompleted),
        };
    }
    return out;
}

function sanitizeStringRecord(value: unknown): Record<string, string> {
    if (!isRecord(value)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(value)) {
        if (typeof v === 'string' && v.length > 0) out[k] = v;
    }
    return out;
}

function sanitizeStringArrayRecord(value: unknown): Record<string, string[]> {
    if (!isRecord(value)) return {};
    const out: Record<string, string[]> = {};
    for (const [k, v] of Object.entries(value)) {
        if (Array.isArray(v)) out[k] = stringArray(v);
    }
    return out;
}

function sanitizeHintRecord(value: unknown): Record<string, number> {
    if (!isRecord(value)) return {};
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(value)) {
        if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
            out[k] = Math.min(2, Math.floor(v));
        }
    }
    return out;
}

/** Code drafts may legitimately be '' (editor cleared) — keep those. */
function sanitizeCodeRecord(value: unknown): Record<string, string> {
    if (!isRecord(value)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(value)) {
        if (typeof v === 'string') out[k] = v;
    }
    return out;
}

/** Pure parse of a raw stored string. Never throws. */
export function parsePersisted(raw: string | null): PersistedState {
    if (raw === null) return defaultPersistedState();
    let parsed: unknown;
    try {
        parsed = JSON.parse(raw);
    } catch {
        console.warn('devstack: ignoring corrupt persisted state');
        return defaultPersistedState();
    }
    if (!isRecord(parsed) || parsed.version !== 1) {
        console.warn('devstack: ignoring persisted state with unknown version/shape');
        return defaultPersistedState();
    }
    const streakRaw = isRecord(parsed.streak) ? parsed.streak : {};
    const progress = sanitizeProgress(parsed.progress);
    // PR12 migration: a PR11 payload has no manualAwarded. Seed both award
    // lists from real progress and derive the XP they imply, so a returning
    // learner neither re-earns XP for an old pass nor gets badges without XP.
    const legacy = parsed.manualAwarded === undefined;
    const keysFor = (field: 'passed' | 'manuallyCompleted') => [
        ...new Set(
            Object.entries(progress).flatMap(([track, entry]) =>
                entry[field].map(id => `${track}/${id}`),
            ),
        ),
    ];
    const firstPassAwarded = legacy ? keysFor('passed') : stringArray(parsed.firstPassAwarded);
    const manualAwarded = legacy ? keysFor('manuallyCompleted') : stringArray(parsed.manualAwarded);
    const xp = legacy
        ? firstPassAwarded.length * XP_FIRST_PASS + manualAwarded.length * XP_MANUAL_COMPLETE
        : finiteNumber(parsed.xp);
    return {
        version: 1,
        progress,
        code: sanitizeCodeRecord(parsed.code),
        xp,
        firstPassAwarded,
        badges: stringArray(parsed.badges),
        manualAwarded,
        streak: {
            lastActiveDate:
                typeof streakRaw.lastActiveDate === 'string' &&
                /^\d{4}-\d{2}-\d{2}$/.test(streakRaw.lastActiveDate)
                    ? streakRaw.lastActiveDate
                    : null,
            current: finiteNumber(streakRaw.current),
            longest: finiteNumber(streakRaw.longest),
        },
        theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : systemTheme(),
        consoleOpen: typeof parsed.consoleOpen === 'boolean' ? parsed.consoleOpen : true,
        lastLesson: sanitizeStringRecord(parsed.lastLesson),
        stepChecks: sanitizeStringArrayRecord(parsed.stepChecks),
        hintsRevealed: sanitizeHintRecord(parsed.hintsRevealed),
    };
}

function defaultStorage(): StorageLike | null {
    try {
        return globalThis.localStorage ?? null;
    } catch {
        return null;
    }
}

/** migrate() stub: only v1 exists; anything else defaults (see parse). */
export function migrate(raw: string | null): PersistedState {
    return parsePersisted(raw);
}

export function loadPersisted(storage: StorageLike | null = defaultStorage()): PersistedState {
    if (!storage) return defaultPersistedState();
    let raw: string | null;
    try {
        raw = storage.getItem(STORAGE_KEY);
    } catch {
        console.warn('devstack: persisted state unreadable, using defaults');
        return defaultPersistedState();
    }
    if (raw !== null) {
        // Future version: preserve the raw payload before defaulting.
        try {
            const peek: unknown = JSON.parse(raw);
            if (isRecord(peek) && typeof peek.version === 'number' && peek.version > 1) {
                storage.setItem(BACKUP_KEY, raw);
                console.warn(
                    `devstack: persisted version ${peek.version} not understood; raw backed up to ${BACKUP_KEY}`,
                );
            }
        } catch {
            // parsePersisted below handles corrupt JSON with a warn.
        }
    }
    return parsePersisted(raw);
}

export function savePersisted(
    state: PersistedState,
    storage: StorageLike | null = defaultStorage(),
): void {
    if (!storage) return;
    try {
        storage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        console.warn('devstack: persisted state could not be saved');
    }
}

/**
 * PR12/T130 reset scope: clear progress, XP, badges, streak, code drafts,
 * ticks, hints, console and last-lesson memory; keep the theme preference so
 * the interface does not flash to another theme mid-reset.
 */
export function resetProgress(state: PersistedState): PersistedState {
    return {
        ...defaultPersistedState(),
        theme: state.theme,
        consoleOpen: state.consoleOpen,
    };
}
