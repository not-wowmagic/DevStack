import { describe, expect, it } from 'vitest';
import { compareStdout, normalizeStdout } from '../src/lib/checks/compare';

// PR10/T94: exact normalization contract and comparison table.

describe('normalizeStdout', () => {
    const cases = [
        ['exact text', 'hello', 'hello'],
        ['one trailing newline', 'hello\n', 'hello'],
        ['several trailing blank lines', 'hello\n\n\n', 'hello'],
        ['CRLF line endings', 'a\r\nb\r\n', 'a\nb'],
        ['CR line endings', 'a\rb', 'a\nb'],
        ['trailing spaces/tabs per line', 'a  \nb\t\n', 'a\nb'],
        ['leading indentation is preserved', '  a\n    b', '  a\n    b'],
        ['blank lines in the middle are preserved', 'a\n\nb', 'a\n\nb'],
        ['empty output', '', ''],
        ['only whitespace lines trim to empty', '  \n\t\n', ''],
        ['multibyte characters are untouched', 'héllo 世界 🚀\n', 'héllo 世界 🚀'],
    ];
    for (const [name, input, expected] of cases) {
        it(name, () => {
            expect(normalizeStdout(input)).toBe(expected);
        });
    }
});

describe('compareStdout', () => {
    it('passes equals with trailing whitespace/newline noise', () => {
        const result = compareStdout('one\ntwo  \n\n', {
            expectStdoutEquals: 'one\ntwo\n',
        });
        expect(result).toMatchObject({ pass: true, mode: 'equals', actual: 'one\ntwo' });
    });

    it('fails equals with indentation differences (indentation is significant)', () => {
        const result = compareStdout('  one\ntwo', { expectStdoutEquals: 'one\ntwo' });
        expect(result.pass).toBe(false);
        expect(result.actual).toBe('  one\ntwo');
    });

    it('passes contains regardless of fragment order and line positions', () => {
        const result = compareStdout('beta\nmiddle\nalpha', {
            expectStdoutContains: ['alpha', 'beta'],
        });
        expect(result).toMatchObject({ pass: true, mode: 'contains', missing: [] });
    });

    it('reports missing contains fragments', () => {
        const result = compareStdout('alpha only', {
            expectStdoutContains: ['alpha', 'gamma'],
        });
        expect(result.pass).toBe(false);
        expect(result.missing).toEqual(['gamma']);
    });

    it('multibyte contains and equals compare by code point', () => {
        expect(compareStdout('héllo 世界', { expectStdoutContains: ['世界', 'héllo'] }).pass).toBe(
            true,
        );
        expect(compareStdout('🚀\n', { expectStdoutEquals: '🚀' }).pass).toBe(true);
    });

    it('throws when a spec has neither mode', () => {
        expect(() => compareStdout('x', {})).toThrow(/expectStdoutEquals/);
    });
});
