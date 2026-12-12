import { describe, expect, it } from 'vitest';
import { curriculum } from '../src/data/curriculum.js';
import { filterLessons, progressPercent } from '../src/lib/lessonUtils.js';

// Characterises CURRENT search-filter + progress behaviour (PR1/T05).
// Known §2 bugs are .todo below and flip green with their fix PRs:
// AUDIT.md findings #3 (search-filtered progress denominator),
// #4 (final lesson never completes) — PR3; #2 (fake-runner) — PR4.

const python = curriculum.python.lessons;

describe('filterLessons (current behaviour)', () => {
    it('returns the same list untouched for an empty query', () => {
        expect(filterLessons(python, '')).toBe(python);
    });

    it('matches lesson titles case-insensitively', () => {
        expect(filterLessons(python, 'VARIABLES').map(l => l.id)).toEqual(['variables']);
        expect(filterLessons(python, 'loops').map(l => l.id)).toEqual(['loops']);
    });

    it('matches content headings, not only titles', () => {
        // Title is "1. Introduction"; only the heading contains this text.
        expect(filterLessons(python, 'welcome to python').map(l => l.id)).toEqual(['intro']);
    });

    it('returns [] when nothing matches', () => {
        expect(filterLessons(python, 'rust-borrow-checker')).toEqual([]);
    });

    it('does not trim the query (current behaviour)', () => {
        expect(filterLessons(python, ' variables ')).toEqual([]);
    });
});

describe('progressPercent (current maths, given its inputs)', () => {
    it('is 0 with nothing completed and 100 when count equals total', () => {
        expect(progressPercent(0, 7)).toBe(0);
        expect(progressPercent(7, 7)).toBe(100);
    });

    it('scales linearly', () => {
        expect(progressPercent(1, 7)).toBeCloseTo(100 / 7);
        expect(progressPercent(1, 2)).toBe(50);
    });

    it('is 0 when total is 0 (no divide-by-zero)', () => {
        expect(progressPercent(0, 0)).toBe(0);
    });
});

// §2 bugs, characterised as intended behaviour. Flip to it() in the fix PR.
it.todo(
    '§2#3/PR3: progress denominator is the unfiltered lesson total even while searching ' +
        '(today App passes filteredLessons to Sidebar, so searching inflates percent)',
);
it.todo(
    '§2#4/PR3: completing the final lesson marks it complete so 100% is reachable ' +
        '(today handleNext only marks complete when hasNext)',
);
it.todo(
    '§2#2/PR4: only JavaScript is executed as JS; other languages are not fake-run ' +
        '(today CodeSandbox runs every language through the JS Function constructor)',
);
