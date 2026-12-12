import { describe, expect, it } from 'vitest';
import { DEFAULT_ROUTE, parseHash, serializeRoute } from '../src/lib/router';

// PR3/T23: parse/serialize are pure — round-trip property over every
// language and a sample lesson id per track.

describe('router parse/serialize', () => {
    it('serializes the default route to #/python/intro', () => {
        expect(serializeRoute(DEFAULT_ROUTE)).toBe('#/python/intro');
        expect(DEFAULT_ROUTE).toEqual({ langId: 'python', lessonId: 'intro' });
    });

    it('round-trips every language', () => {
        for (const langId of ['javascript', 'python', 'typescript', 'java', 'css']) {
            for (const lessonId of ['intro', 'variables', 'flexbox']) {
                const route = { langId, lessonId };
                expect(parseHash(serializeRoute(route))).toEqual(route);
            }
        }
    });

    it('parses known deep links', () => {
        expect(parseHash('#/javascript/arrays')).toEqual({
            langId: 'javascript',
            lessonId: 'arrays',
        });
        expect(parseHash('#/css/flexbox')).toEqual({ langId: 'css', lessonId: 'flexbox' });
    });

    it('returns null for malformed or unknown hashes (never throws)', () => {
        const bad = [
            '',
            '#',
            '#/',
            '#/python',
            '#/python/',
            '#/klingon/intro',
            '#/python/intro/extra',
            'python/intro',
            '#/Python/intro',
            '#/python/Intro Lesson',
            '#learn',
        ];
        for (const hash of bad) {
            expect(parseHash(hash)).toBeNull();
        }
    });
});
