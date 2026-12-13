import { describe, expect, it } from 'vitest';
import { BADGES, TRACK_TOTALS, evaluateBadges } from '../src/data/badges';
import {
    XP_FIRST_PASS,
    XP_MANUAL_COMPLETE,
    awardFirstPass,
    awardManualComplete,
    levelForXp,
    levelSpan,
    newlyEarnedBadges,
    xpIntoLevel,
    xpToNext,
} from '../src/lib/store';
import { addDaysToKey, localDateKey, nextStreak } from '../src/lib/streak';

// PR12/T124/T126/T127: pure gamification maths. Levels, XP awards, local-date
// streak and badge evaluation are tested at their boundaries; nothing reads
// the clock or the DOM.

const streak = (lastActiveDate, current = 0, longest = 0) => ({
    lastActiveDate,
    current,
    longest,
});

describe('T124 levels', () => {
    it('maps every exact threshold', () => {
        expect(levelForXp(0).level).toBe(1);
        expect(levelForXp(50).level).toBe(2);
        expect(levelForXp(120).level).toBe(3);
        expect(levelForXp(220).level).toBe(4);
        expect(levelForXp(300).level).toBe(5);
    });

    it('stays on the lower level one XP before a threshold', () => {
        expect(levelForXp(49).level).toBe(1);
        expect(levelForXp(119).level).toBe(2);
        expect(levelForXp(219).level).toBe(3);
        expect(levelForXp(299).level).toBe(4);
        expect(levelForXp(301).level).toBe(5);
    });

    it('handles zero, negative and non-finite input', () => {
        for (const value of [0, -10, Number.NaN, Infinity]) {
            expect(levelForXp(value).level).toBe(1);
            expect(xpIntoLevel(value)).toBe(0);
        }
    });

    it('computes progress inside the current band', () => {
        expect(xpIntoLevel(0)).toBe(0);
        expect(xpIntoLevel(49)).toBe(49);
        expect(xpIntoLevel(50)).toBe(0);
        expect(xpIntoLevel(130)).toBe(10);
        expect(xpToNext(0)).toBe(50);
        expect(xpToNext(130)).toBe(90);
        expect(levelSpan(0)).toBe(50);
        expect(levelSpan(60)).toBe(70);
    });

    it('clamps at the maximum level', () => {
        expect(xpToNext(300)).toBe(0);
        expect(xpToNext(100000)).toBe(0);
        expect(levelForXp(100000).level).toBe(5);
        expect(Number.isFinite(levelSpan(100000))).toBe(true);
    });
});

describe('T124/T125 XP awards', () => {
    it('awards +10 on the first pass and nothing on a repeat', () => {
        const first = awardFirstPass(0, [], 'javascript/intro');
        expect(first).toEqual({
            xp: XP_FIRST_PASS,
            firstPassAwarded: ['javascript/intro'],
            awarded: 10,
        });
        const repeat = awardFirstPass(first.xp, first.firstPassAwarded, 'javascript/intro');
        expect(repeat.xp).toBe(10);
        expect(repeat.awarded).toBe(0);
        expect(repeat.firstPassAwarded).toBe(first.firstPassAwarded);
    });

    it('awards +4 once for a manual completion', () => {
        const first = awardManualComplete(10, [], 'css/flexbox');
        expect(first.xp).toBe(14);
        expect(first.awarded).toBe(XP_MANUAL_COMPLETE);
        const repeat = awardManualComplete(first.xp, first.manualAwarded, 'css/flexbox');
        expect(repeat.xp).toBe(14);
        expect(repeat.awarded).toBe(0);
    });

    it('keys awards by track/lesson so repeated ids do not collide', () => {
        let state = { xp: 0, firstPassAwarded: [] };
        for (const key of ['javascript/intro', 'python/intro']) {
            const award = awardFirstPass(state.xp, state.firstPassAwarded, key);
            state = { xp: award.xp, firstPassAwarded: award.firstPassAwarded };
        }
        expect(state.xp).toBe(20);
        expect(state.firstPassAwarded).toEqual(['javascript/intro', 'python/intro']);
    });
});

describe('T126 streak local-date maths', () => {
    it('formats local parts, never UTC', () => {
        expect(localDateKey(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
        expect(localDateKey(new Date(2026, 11, 31, 0, 1))).toBe('2026-12-31');
    });

    it('same day changes nothing', () => {
        const state = streak('2026-05-10', 3, 8);
        expect(nextStreak(state, '2026-05-10')).toBe(state);
    });

    it('the next day extends current and longest', () => {
        expect(nextStreak(streak('2026-05-10', 3, 3), '2026-05-11')).toEqual(
            streak('2026-05-11', 4, 4),
        );
        expect(nextStreak(streak('2026-05-10', 2, 9), '2026-05-11')).toEqual(
            streak('2026-05-11', 3, 9),
        );
    });

    it('a one-day miss resets current but keeps longest', () => {
        expect(nextStreak(streak('2026-05-10', 5, 12), '2026-05-12')).toEqual(
            streak('2026-05-12', 1, 12),
        );
        expect(nextStreak(streak('2026-05-10', 30, 30), '2026-06-30')).toEqual(
            streak('2026-06-30', 1, 30),
        );
    });

    it('a first visit starts at one', () => {
        expect(nextStreak(streak(null), '2026-05-10')).toEqual(streak('2026-05-10', 1, 1));
    });

    it('handles month and year boundaries', () => {
        expect(nextStreak(streak('2026-01-31', 1, 1), '2026-02-01')).toEqual(
            streak('2026-02-01', 2, 2),
        );
        expect(nextStreak(streak('2026-12-31', 4, 4), '2027-01-01')).toEqual(
            streak('2027-01-01', 5, 5),
        );
        expect(nextStreak(streak('2028-02-28', 1, 1), '2028-02-29')).toEqual(
            streak('2028-02-29', 2, 2),
        );
    });

    it('the day after a leap day continues', () => {
        expect(nextStreak(streak('2028-02-29', 2, 2), '2028-03-01')).toEqual(
            streak('2028-03-01', 3, 3),
        );
    });

    it('is DST-safe: the local day, not a 24h division', () => {
        // 2026-03-08 is the US spring-forward day (23 local hours).
        expect(addDaysToKey('2026-03-07', 1)).toBe('2026-03-08');
        expect(addDaysToKey('2026-03-08', 1)).toBe('2026-03-09');
        // 2026-11-01 is the fall-back day (25 local hours).
        expect(addDaysToKey('2026-10-31', 1)).toBe('2026-11-01');
        expect(addDaysToKey('2026-11-01', 1)).toBe('2026-11-02');
    });

    it('a clock moved backwards leaves the streak alone', () => {
        const state = streak('2026-05-10', 3, 3);
        expect(nextStreak(state, '2026-05-09')).toBe(state);
    });
});

function progressFor(map) {
    return Object.fromEntries(
        Object.entries(map).map(([track, { passed = [], manual = [] }]) => [
            track,
            { completed: [...new Set([...passed, ...manual])], passed, manuallyCompleted: manual },
        ]),
    );
}

describe('T127 badge evaluator', () => {
    it('defines the six required badges plus one finisher per track', () => {
        const ids = BADGES.map(badge => badge.id);
        expect(ids).toContain('first-check-pass');
        expect(ids).toContain('polyglot');
        expect(ids).toContain('ten-checks');
        expect(ids).toContain('seven-day-streak');
        for (const track of Object.keys(TRACK_TOTALS)) {
            expect(ids).toContain(`track-finisher-${track}`);
        }
    });

    it('earns nothing on an empty profile', () => {
        expect(evaluateBadges({ progress: {}, streak: streak(null) })).toEqual([]);
    });

    it('first-check-pass needs exactly one passed lesson', () => {
        expect(
            evaluateBadges({
                progress: progressFor({ python: { passed: ['intro'] } }),
                streak: streak(null),
            }),
        ).toEqual(['first-check-pass']);
        expect(
            evaluateBadges({
                progress: progressFor({ python: { passed: ['intro'], manual: ['loops'] } }),
                streak: streak(null),
            }),
        ).toEqual(['first-check-pass']);
    });

    it('polyglot needs one real pass in each runnable track', () => {
        expect(
            evaluateBadges({
                progress: progressFor({
                    javascript: { passed: ['intro'] },
                    python: { passed: ['intro'] },
                }),
                streak: streak(null),
            }),
        ).not.toContain('polyglot');
        // Manual completions do not count as passes.
        expect(
            evaluateBadges({
                progress: progressFor({
                    javascript: { passed: ['intro'] },
                    python: { passed: ['intro'] },
                    typescript: { manual: ['intro'] },
                }),
                streak: streak(null),
            }),
        ).not.toContain('polyglot');
        expect(
            evaluateBadges({
                progress: progressFor({
                    javascript: { passed: ['intro'] },
                    python: { passed: ['intro'] },
                    typescript: { passed: ['intro'] },
                }),
                streak: streak(null),
            }),
        ).toContain('polyglot');
    });

    it('ten-checks counts passed lessons across tracks', () => {
        const nine = progressFor({
            javascript: { passed: Array.from({ length: 5 }, (_, i) => `l${i}`) },
            python: { passed: Array.from({ length: 4 }, (_, i) => `l${i}`) },
        });
        expect(evaluateBadges({ progress: nine, streak: streak(null) })).not.toContain(
            'ten-checks',
        );
        const ten = progressFor({
            javascript: { passed: Array.from({ length: 5 }, (_, i) => `l${i}`) },
            python: { passed: Array.from({ length: 5 }, (_, i) => `l${i}`) },
        });
        expect(evaluateBadges({ progress: ten, streak: streak(null) })).toContain('ten-checks');
    });

    it('seven-day-streak reads longest so a resetting current cannot remove it', () => {
        expect(evaluateBadges({ progress: {}, streak: streak('2026-01-01', 6, 6) })).not.toContain(
            'seven-day-streak',
        );
        expect(evaluateBadges({ progress: {}, streak: streak('2026-01-01', 1, 7) })).toContain(
            'seven-day-streak',
        );
    });

    it('track finishers use passed plus manual against the real totals', () => {
        const jsPassed = Array.from({ length: 9 }, (_, i) => `j${i}`);
        const short = progressFor({ javascript: { passed: jsPassed } });
        expect(evaluateBadges({ progress: short, streak: streak(null) })).not.toContain(
            'track-finisher-javascript',
        );
        const full = progressFor({
            javascript: { passed: jsPassed, manual: ['j9'] },
        });
        expect(evaluateBadges({ progress: full, streak: streak(null) })).toContain(
            'track-finisher-javascript',
        );
        const css = progressFor({
            css: { manual: Array.from({ length: 6 }, (_, i) => `c${i}`) },
        });
        expect(evaluateBadges({ progress: css, streak: streak(null) })).toContain(
            'track-finisher-css',
        );
    });

    it('is idempotent: already stored badges are never re-returned', () => {
        const state = {
            progress: progressFor({ python: { passed: ['intro'] } }),
            streak: streak(null),
            badges: [],
        };
        const first = newlyEarnedBadges(state);
        expect(first).toEqual(['first-check-pass']);
        expect(newlyEarnedBadges({ ...state, badges: first })).toEqual([]);
    });
});
