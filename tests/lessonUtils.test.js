import { describe, expect, it } from 'vitest';
import { progressPercent } from '../src/lib/lessonUtils';

// PR3/T31 flips: the PR1 filterLessons suite moved to tests/search.test.js
// (ranked searchLessons, trimmed) and the §2#3/#4 .todo bugs now assert
// fixed behaviour in tests/store.test.js. progressPercent maths unchanged.

describe('progressPercent (maths, given its inputs)', () => {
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

// §2#2 FLIPPED in PR4: the fake main-thread runner is deleted. Coverage now
// lives in the grep gates (0 new Function / 0 eval / 0 python-hack) and
// e2e/honest-execution.spec.js (real per-mode execution), not a unit todo.
