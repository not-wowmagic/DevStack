import { describe, expect, it } from 'vitest';
import { languages, loadLessons } from '../src/data/index';

const curriculum = {};
for (const lang of languages) {
    curriculum[lang.id] = { lessons: await loadLessons(lang.id) };
}

// Characterises CURRENT curriculum shape (PR1/T05). Counts are the AUDIT.md
// baseline: python 7, javascript 5, typescript 2, java 1, css 2 (17 total).

describe('curriculum shape', () => {
    it('exports the five languages in current order', () => {
        expect(languages.map(l => l.id)).toEqual([
            'javascript',
            'python',
            'typescript',
            'java',
            'css',
        ]);
        for (const lang of languages) {
            expect(lang.label).toBeTruthy();
            expect(lang.editorLang).toBeTruthy();
        }
    });

    it('has the current lesson count per track', () => {
        const counts = Object.fromEntries(
            Object.entries(curriculum).map(([id, track]) => [id, track.lessons.length]),
        );
        expect(counts).toEqual({ javascript: 5, python: 7, typescript: 2, java: 1, css: 2 });
        expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(17);
    });

    it('every lesson has the fields LessonPanel/CodeSandbox render', () => {
        for (const track of Object.values(curriculum)) {
            for (const lesson of track.lessons) {
                expect(lesson.id).toBeTruthy();
                expect(lesson.title).toBeTruthy();
                expect(lesson.icon).toBeTruthy();
                const c = lesson.content;
                for (const key of [
                    'heading',
                    'intro',
                    'concept',
                    'task',
                    'example',
                    'starterCode',
                ]) {
                    expect(typeof c[key]).toBe('string');
                    expect(c[key].length).toBeGreaterThan(0);
                }
                expect(c.steps.length).toBe(3);
                expect(c.syntaxTable.length).toBeGreaterThanOrEqual(3);
                for (const row of c.syntaxTable) {
                    expect(row.syntax).toBeTruthy();
                    expect(row.description).toBeTruthy();
                }
            }
        }
    });

    it('lesson ids are unique within each track', () => {
        for (const track of Object.values(curriculum)) {
            const ids = track.lessons.map(l => l.id);
            expect(new Set(ids).size).toBe(ids.length);
        }
    });
});
