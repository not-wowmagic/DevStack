import type { Streak } from './persistence';

// PR12/T126: local-date streak maths with the day injected by the caller.
// No Date.now() here; the app passes a key from localDateKey(new Date()).
// Keys are hand-built YYYY-MM-DD from local getters, so a DST change can never
// shift the day the way UTC/ISO parsing can.

function pad(value: number): string {
    return String(value).padStart(2, '0');
}

export function localDateKey(date: Date): string {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Add days to a YYYY-MM-DD key using local midday (DST-safe date maths). */
export function addDaysToKey(key: string, days: number): string {
    const [year, month, day] = key.split('-').map(Number);
    const date = new Date(year, month - 1, day, 12, 0, 0, 0);
    date.setDate(date.getDate() + days);
    return localDateKey(date);
}

/**
 * Activity definition (PR12): opening the app counts as one visit per local
 * day. Same day -> unchanged; yesterday -> extend; any gap -> current resets
 * to 1; longest is retained. A clock moved backwards leaves state unchanged.
 */
export function nextStreak(streak: Streak, today: string): Streak {
    if (streak.lastActiveDate === today) return streak;
    if (streak.lastActiveDate !== null && today < streak.lastActiveDate) return streak;
    const yesterday = addDaysToKey(today, -1);
    const current = streak.lastActiveDate === yesterday ? Math.max(1, streak.current + 1) : 1;
    return {
        lastActiveDate: today,
        current,
        longest: Math.max(streak.longest, current),
    };
}
