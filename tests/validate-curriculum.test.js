import { describe, expect, it } from 'vitest';
import { validateCurriculum } from '../scripts/validate-curriculum.mjs';
import { languages, loadLessons } from '../src/data/index';

const curriculum = {};
for (const lang of languages) {
    curriculum[lang.id] = { lessons: await loadLessons(lang.id) };
}

// PR2/T19 validator seam: validateCurriculum({ languages, curriculum })
// returns string[] of human-readable errors ([] = valid). Red-first:
// fixtures below are independent literals, not derived from the validator.

function lesson(overrides = {}) {
    return {
        id: 'intro',
        title: '1. Introduction',
        icon: 'book',
        content: {
            heading: 'Heading',
            intro: 'Intro',
            concept: 'Concept',
            task: 'Task',
            steps: ['Step one'],
            example: 'example code',
            starterCode: 'starter code',
            syntaxTable: [{ syntax: 'x', description: 'y' }],
        },
        check: { expectStdoutEquals: 'ok' },
        hints: ['First hint', 'Second hint'],
        solution: 'print("ok")',
        ...overrides,
    };
}

function previewLesson(overrides = {}) {
    const base = { ...lesson(overrides) };
    delete base.check;
    delete base.hints;
    delete base.solution;
    return { ...base, previewHtml: '<p>x</p>', ...overrides };
}

function readonlyLesson(overrides = {}) {
    const base = { ...lesson(overrides) };
    delete base.check;
    delete base.hints;
    delete base.solution;
    return { ...base, answer: 'Expected output', ...overrides };
}

function track(lessons) {
    return { python: { lessons } };
}

const meta = [{ id: 'python', label: 'Python', editorLang: 'python', mode: 'run' }];
const cssMeta = [{ id: 'css', label: 'CSS', editorLang: 'css', mode: 'preview' }];
const javaMeta = [{ id: 'java', label: 'Java', editorLang: 'java', mode: 'readonly' }];

describe('validateCurriculum', () => {
    it('accepts the real curriculum', () => {
        expect(validateCurriculum({ languages, curriculum })).toEqual([]);
    });

    it('accepts a minimal valid fixture', () => {
        expect(validateCurriculum({ languages: meta, curriculum: track([lesson()]) })).toEqual([]);
    });

    it('flags duplicate lesson ids within a track', () => {
        const bad = track([lesson(), lesson({ title: '2. Again' })]);
        const errors = validateCurriculum({ languages: meta, curriculum: bad });
        expect(errors.some(e => e.includes('duplicate'))).toBe(true);
    });

    it('flags empty required fields', () => {
        const bad = track([lesson({ content: { ...lesson().content, heading: '' } })]);
        const errors = validateCurriculum({ languages: meta, curriculum: bad });
        expect(errors.some(e => e.includes('heading'))).toBe(true);
    });

    it('flags empty starterCode and example', () => {
        const bad = track([
            lesson({ content: { ...lesson().content, starterCode: '', example: ' ' } }),
        ]);
        const errors = validateCurriculum({ languages: meta, curriculum: bad });
        expect(errors.some(e => e.includes('starterCode'))).toBe(true);
        expect(errors.some(e => e.includes('example'))).toBe(true);
    });

    it('flags non-sequential title numbering', () => {
        const bad = track([lesson(), lesson({ id: 'next', title: '3. Skipped two' })]);
        const errors = validateCurriculum({ languages: meta, curriculum: bad });
        expect(errors.some(e => e.includes('sequential'))).toBe(true);
    });

    it('flags an empty lessons array', () => {
        const errors = validateCurriculum({ languages: meta, curriculum: track([]) });
        expect(errors.some(e => e.includes('no lessons'))).toBe(true);
    });

    it('requires previewHtml for preview-mode lessons', () => {
        const errors = validateCurriculum({
            languages: cssMeta,
            curriculum: { css: { lessons: [previewLesson({ previewHtml: undefined })] } },
        });
        expect(errors.some(e => e.includes('previewHtml'))).toBe(true);
        const ok = validateCurriculum({
            languages: cssMeta,
            curriculum: { css: { lessons: [previewLesson()] } },
        });
        expect(ok).toEqual([]);
    });

    it('forbids previewHtml outside preview mode', () => {
        const errors = validateCurriculum({
            languages: meta,
            curriculum: track([lesson({ previewHtml: '<p>x</p>' })]),
        });
        expect(errors.some(e => e.includes('previewHtml'))).toBe(true);
    });

    it('flags a track missing from curriculum for a language', () => {
        const errors = validateCurriculum({ languages: meta, curriculum: {} });
        expect(errors.length).toBeGreaterThan(0);
    });

    // PR10/T94/T100 coherence rules.
    it('requires check, two hints and solution for run-mode lessons', () => {
        const missing = validateCurriculum({
            languages: meta,
            curriculum: track([
                lesson({ check: undefined, hints: undefined, solution: undefined }),
            ]),
        });
        expect(missing.some(e => e.includes('needs a check'))).toBe(true);
        expect(missing.some(e => e.includes('exactly two'))).toBe(true);
        expect(missing.some(e => e.includes('runnable solution'))).toBe(true);

        const oneHint = validateCurriculum({
            languages: meta,
            curriculum: track([lesson({ hints: ['only one'] })]),
        });
        expect(oneHint.some(e => e.includes('exactly two'))).toBe(true);
    });

    it('requires exactly one check mode and non-empty expectations', () => {
        const both = validateCurriculum({
            languages: meta,
            curriculum: track([
                lesson({
                    check: { expectStdoutEquals: 'x', expectStdoutContains: ['x'] },
                }),
            ]),
        });
        expect(both.some(e => e.includes('not both'))).toBe(true);

        const neither = validateCurriculum({
            languages: meta,
            curriculum: track([lesson({ check: {} })]),
        });
        expect(neither.some(e => e.includes('needs expectStdout'))).toBe(true);

        const emptyContains = validateCurriculum({
            languages: meta,
            curriculum: track([lesson({ check: { expectStdoutContains: [] } })]),
        });
        expect(emptyContains.some(e => e.includes('expectStdoutContains is empty'))).toBe(true);
    });

    it('forbids run-only fields on preview and read-only lessons', () => {
        const preview = validateCurriculum({
            languages: cssMeta,
            curriculum: {
                css: { lessons: [{ ...previewLesson(), check: { expectStdoutEquals: 'x' } }] },
            },
        });
        expect(preview.some(e => e.includes('check only allowed'))).toBe(true);

        const readonly = validateCurriculum({
            languages: javaMeta,
            curriculum: { java: { lessons: [{ ...readonlyLesson(), solution: 'x' }] } },
        });
        expect(readonly.some(e => e.includes('solution only allowed'))).toBe(true);
    });

    it('requires answer text for read-only lessons', () => {
        const errors = validateCurriculum({
            languages: javaMeta,
            curriculum: { java: { lessons: [readonlyLesson({ answer: '' })] } },
        });
        expect(errors.some(e => e.includes('needs an answer'))).toBe(true);
    });
});
