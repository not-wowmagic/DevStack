import { describe, expect, it } from 'vitest';
import { searchAllLessons, searchLessons } from '../src/lib/search';
import { loadLessons } from '../src/data/index';

// PR3/T30+T31: ranked search over title > heading > task > rest
// (intro, steps, syntaxTable). Flips PR1 golden behaviour: query is
// trimmed, task/syntax fields now match, empty query returns input as-is.

function lesson(id, content = {}) {
    return {
        id,
        title: `${id}. ${id}`,
        icon: 'book',
        content: {
            heading: `Heading ${id}`,
            intro: `Intro ${id}`,
            concept: 'Concept',
            task: `Task ${id}`,
            steps: [`Step ${id}`],
            example: 'code',
            starterCode: 'code',
            syntaxTable: [{ syntax: `syn-${id}`, description: `desc ${id}` }],
            ...content,
        },
    };
}

const fixture = [
    lesson('1', { intro: 'all about zeta intro' }),
    lesson('2', { heading: 'Zeta heading' }),
    lesson('3'),
    lesson('4', { task: 'do the zeta task' }),
    lesson('5', { steps: ['zeta step'] }),
    lesson('6', { syntaxTable: [{ syntax: 'zeta()', description: 'calls zeta' }] }),
];
// Give #3 a title match without touching its other fields.
fixture[2] = { ...fixture[2], title: '3. Zeta title' };

describe('searchLessons ranking', () => {
    it('ranks title > heading > task > rest, stable within a tier', () => {
        const result = searchLessons(fixture, 'zeta');
        expect(result.map(l => l.id)).toEqual(['3', '2', '4', '1', '5', '6']);
    });

    it('matches syntaxTable syntax and description (rest tier)', () => {
        const bySyntax = searchLessons(fixture, 'zeta()');
        expect(bySyntax.map(l => l.id)).toEqual(['6']);
    });

    it('trims the query and matches case-insensitively (flips PR1 untrimmed)', () => {
        expect(searchLessons(fixture, '  ZETA  ').map(l => l.id)).toEqual(
            searchLessons(fixture, 'zeta').map(l => l.id),
        );
    });

    it('returns the same list untouched for an empty/whitespace query', () => {
        expect(searchLessons(fixture, '')).toBe(fixture);
        expect(searchLessons(fixture, '   ')).toBe(fixture);
    });

    it('returns [] when nothing matches (empty state source)', () => {
        expect(searchLessons(fixture, 'unobtainium')).toEqual([]);
    });

    it('searches real python lessons by title and heading', async () => {
        const python = await loadLessons('python');
        expect(searchLessons(python, 'variables').map(l => l.id)).toEqual(['variables']);
        expect(searchLessons(python, 'welcome to python').map(l => l.id)).toEqual(['intro']);
    });
});

describe('searchAllLessons (PR9/T88 palette)', () => {
    const index = [
        ...fixture.map(lesson => ({ langId: 'javascript', langLabel: 'JavaScript', lesson })),
        { langId: 'python', langLabel: 'Python', lesson: { ...fixture[2], id: 'py-3' } },
    ];

    it('ranks across tracks and reports the matched field', () => {
        const results = searchAllLessons(index, 'zeta');
        expect(results[0]).toMatchObject({
            langId: 'javascript',
            langLabel: 'JavaScript',
            field: 'title',
        });
        expect(results.map(r => r.lesson.id)).toEqual(['3', 'py-3', '2', '4', '1', '5', '6']);
    });

    it('returns [] for an empty query and keeps track order on ties', () => {
        expect(searchAllLessons(index, '  ')).toEqual([]);
        const ties = searchAllLessons(index, 'zeta step');
        expect(ties.map(r => r.lesson.id)).toEqual(['5']);
    });
});
