import { describe, expect, it } from 'vitest';
import {
    deriveCompletedIds,
    emptyProgressEntry,
    markManuallyCompleted,
    markPassed,
    toggleStep,
} from '../src/lib/store';
import { progressPercent } from '../src/lib/lessonUtils';

// PR3/T25+T31: flipped §2 golden bugs as fixed-behaviour assertions.
// §2#3 denominator: always the FULL track count, never a filtered length.
// §2#4 final lesson: completable like every other lesson.
// Language-switch preservation: per-track entries are independent.

describe('store progress math (flipped §2 bugs)', () => {
    it('§2#3: percent uses the full track total, not a filtered length', () => {
        const entry = markManuallyCompleted(emptyProgressEntry(), 'intro');
        // 1 of 7 python lessons, even if a search filter shows only 2 rows.
        expect(deriveCompletedIds(entry).size).toBe(1);
        // The contract: callers pass the FULL track total (7), so a search
        // filter narrowing the visible list to 2 must not inflate the %.
        expect(progressPercent(deriveCompletedIds(entry).size, 7)).toBeCloseTo(100 / 7);
        expect(progressPercent(deriveCompletedIds(entry).size, 7)).not.toBeCloseTo(50);
    });

    it('§2#4: the final lesson of a track is completable', () => {
        const entry = markManuallyCompleted(emptyProgressEntry(), 'classes');
        expect(deriveCompletedIds(entry).has('classes')).toBe(true);
        expect(progressPercent(deriveCompletedIds(entry).size, 7)).toBeCloseTo(100 / 7);
    });

    it('language-switch preservation: marking python never touches java entry', () => {
        const progress = {
            python: markManuallyCompleted(emptyProgressEntry(), 'intro'),
            java: emptyProgressEntry(),
        };
        expect(deriveCompletedIds(progress.java).size).toBe(0);
        expect(deriveCompletedIds(progress.python)).toEqual(new Set(['intro']));
    });

    it('completed derives as passed ∪ manuallyCompleted (deduped)', () => {
        let entry = markPassed(emptyProgressEntry(), 'intro');
        entry = markManuallyCompleted(entry, 'intro');
        entry = markManuallyCompleted(entry, 'variables');
        expect(entry.completed).toEqual(expect.arrayContaining(['intro', 'variables']));
        expect(new Set(entry.completed).size).toBe(2);
        expect(deriveCompletedIds(entry)).toEqual(new Set(['intro', 'variables']));
    });

    it('marking is immutable and idempotent', () => {
        const before = emptyProgressEntry();
        const after = markManuallyCompleted(before, 'intro');
        const again = markManuallyCompleted(after, 'intro');
        expect(before.manuallyCompleted).toEqual([]);
        expect(again.manuallyCompleted).toEqual(['intro']);
        expect(deriveCompletedIds(again).size).toBe(1);
    });

    it('percent is 0 for an empty track', () => {
        expect(progressPercent(deriveCompletedIds(emptyProgressEntry()).size, 0)).toBe(0);
    });
});

describe('toggleStep (PR9/T87)', () => {
    it('ticks, unticks and keeps numeric order', () => {
        let steps = toggleStep([], 2);
        steps = toggleStep(steps, 0);
        expect(steps).toEqual(['0', '2']);
        steps = toggleStep(steps, 2);
        expect(steps).toEqual(['0']);
    });

    it('is immutable', () => {
        const before = ['1'];
        expect(toggleStep(before, 0)).toEqual(['0', '1']);
        expect(before).toEqual(['1']);
    });
});
