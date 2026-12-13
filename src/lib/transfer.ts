import type { PersistedState, ProgressEntry, Theme } from './persistence';
import { BADGE_IDS } from '@/data/badges';
import { PROFILE_COPY } from './profileCopy';

// PR12/T129: export envelope and strict import validation. Import rejects
// wrong versions/shapes/types with friendly copy and leaves the store
// untouched; unknown keys are dropped and dangerous prototype keys reject the
// whole file. Caps are sized so any state localStorage can hold round-trips.

export const EXPORT_APP = 'DevStack';
export const EXPORT_VERSION = 1;
/** 8 MB of JSON: above any state a browser can store, so own exports import. */
export const MAX_IMPORT_BYTES = 8_000_000;
/** A single draft/string cap, also above a realistic editor draft. */
const MAX_STRING = 5_000_000;
const MAX_LIST = 1_000;

export interface ProgressExport {
    app: typeof EXPORT_APP;
    exportVersion: typeof EXPORT_VERSION;
    exportedAt: string;
    state: PersistedState;
}

export type ImportResult = { ok: true; state: PersistedState } | { ok: false; error: string };

export function buildExport(
    state: PersistedState,
    exportedAt = new Date().toISOString(),
): ProgressExport {
    return { app: EXPORT_APP, exportVersion: EXPORT_VERSION, exportedAt, state };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function safeKey(key: string): boolean {
    return key !== '__proto__' && key !== 'constructor' && key !== 'prototype';
}

function safeStringArray(value: unknown): string[] | null {
    if (!Array.isArray(value) || value.length > MAX_LIST) return null;
    if (value.some(item => typeof item !== 'string' || item.length > MAX_STRING)) return null;
    return value;
}

function safeNumber(value: unknown, min = 0, max = 1_000_000): number | null {
    return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max
        ? value
        : null;
}

function safeProgress(value: unknown): Record<string, ProgressEntry> | null {
    if (!isRecord(value)) return null;
    const out: Record<string, ProgressEntry> = {};
    for (const [key, raw] of Object.entries(value)) {
        if (!safeKey(key)) return null;
        if (!isRecord(raw)) return null;
        const passed = safeStringArray(raw.passed);
        const manual = safeStringArray(raw.manuallyCompleted);
        const completed = safeStringArray(raw.completed);
        if (!passed || !manual || !completed) return null;
        out[key] = { completed, passed, manuallyCompleted: manual };
    }
    return out;
}

function safeStringRecord(value: unknown): Record<string, string> | null {
    if (!isRecord(value)) return null;
    const out: Record<string, string> = {};
    for (const [key, raw] of Object.entries(value)) {
        if (!safeKey(key)) return null;
        if (typeof raw !== 'string' || raw.length > MAX_STRING) return null;
        out[key] = raw;
    }
    return out;
}

function safeArrayRecord(value: unknown): Record<string, string[]> | null {
    if (!isRecord(value)) return null;
    const out: Record<string, string[]> = {};
    for (const [key, raw] of Object.entries(value)) {
        if (!safeKey(key)) return null;
        const list = safeStringArray(raw);
        if (!list) return null;
        out[key] = list;
    }
    return out;
}

function safeHintRecord(value: unknown): Record<string, number> | null {
    if (!isRecord(value)) return null;
    const out: Record<string, number> = {};
    for (const [key, raw] of Object.entries(value)) {
        if (!safeKey(key)) return null;
        const count = safeNumber(raw, 0, 2);
        if (count === null) return null;
        out[key] = Math.floor(count);
    }
    return out;
}

/** Validate one state object; null means a shape/type failure. */
function parseState(value: unknown): PersistedState | null {
    if (!isRecord(value) || value.version !== 1) return null;
    const progress = safeProgress(value.progress);
    const code = safeStringRecord(value.code);
    const xp = safeNumber(value.xp);
    const firstPassAwarded = safeStringArray(value.firstPassAwarded);
    const badges = safeStringArray(value.badges);
    const manualAwarded = safeStringArray(value.manualAwarded);
    const lastLesson = safeStringRecord(value.lastLesson);
    const stepChecks = safeArrayRecord(value.stepChecks);
    const hintsRevealed = safeHintRecord(value.hintsRevealed);
    const streak = value.streak;
    if (!progress || !code || xp === null || !firstPassAwarded || !badges) return null;
    if (!manualAwarded || !lastLesson || !stepChecks || !hintsRevealed) return null;
    if (!isRecord(streak)) return null;
    const current = safeNumber(streak.current);
    const longest = safeNumber(streak.longest);
    const lastActiveDate =
        streak.lastActiveDate === null ||
        (typeof streak.lastActiveDate === 'string' &&
            /^\d{4}-\d{2}-\d{2}$/.test(streak.lastActiveDate))
            ? (streak.lastActiveDate as string | null)
            : undefined;
    if (current === null || longest === null || lastActiveDate === undefined) return null;
    if (value.theme !== 'light' && value.theme !== 'dark') return null;
    if (typeof value.consoleOpen !== 'boolean') return null;
    const theme = value.theme as Theme;
    return {
        version: 1,
        progress,
        code,
        xp,
        firstPassAwarded,
        badges: badges.filter(id => BADGE_IDS.includes(id)),
        manualAwarded,
        streak: {
            lastActiveDate,
            current: Math.floor(current),
            longest: Math.floor(longest),
        },
        theme,
        consoleOpen: value.consoleOpen,
        lastLesson,
        stepChecks,
        hintsRevealed,
    };
}

function hasOversizedString(value: unknown, depth = 0): boolean {
    if (depth > 8) return false;
    if (typeof value === 'string') return value.length > MAX_STRING;
    if (Array.isArray(value)) return value.some(item => hasOversizedString(item, depth + 1));
    if (isRecord(value))
        return Object.values(value).some(item => hasOversizedString(item, depth + 1));
    return false;
}

function hasDangerousKey(value: unknown, depth = 0): boolean {
    if (depth > 8 || value === null || typeof value !== 'object') return false;
    if (Array.isArray(value)) return value.some(item => hasDangerousKey(item, depth + 1));
    const record = value as Record<string, unknown>;
    if (['__proto__', 'constructor', 'prototype'].some(key => Object.hasOwn(record, key))) {
        return true;
    }
    return Object.values(record).some(item => hasDangerousKey(item, depth + 1));
}

/**
 * Parse an exported JSON string. Unknown keys are dropped; version/shape/type
 * failures reject the whole import so the live store is never partially
 * applied. Dangerous `__proto__`/constructor/prototype keys reject the file.
 */
export function parseImport(raw: string): ImportResult {
    if (raw.length > MAX_IMPORT_BYTES) {
        return { ok: false, error: PROFILE_COPY.importSize };
    }
    let parsed: unknown;
    try {
        parsed = JSON.parse(raw);
    } catch {
        return { ok: false, error: PROFILE_COPY.importInvalid };
    }
    if (!isRecord(parsed)) return { ok: false, error: PROFILE_COPY.importInvalid };
    if (parsed.exportVersion !== EXPORT_VERSION) {
        return { ok: false, error: PROFILE_COPY.importVersion };
    }
    if (parsed.app !== EXPORT_APP || !isRecord(parsed.state)) {
        return { ok: false, error: PROFILE_COPY.importInvalid };
    }
    if (hasDangerousKey(parsed)) {
        return { ok: false, error: PROFILE_COPY.importShape };
    }
    if (hasOversizedString(parsed.state)) {
        return { ok: false, error: PROFILE_COPY.importSize };
    }
    const state = parseState(parsed.state);
    return state ? { ok: true, state } : { ok: false, error: PROFILE_COPY.importShape };
}

/** Metadata is exported for humans; only state is imported. */
export function serializeExport(state: PersistedState, exportedAt?: string): string {
    return JSON.stringify(buildExport(state, exportedAt), null, 2);
}
