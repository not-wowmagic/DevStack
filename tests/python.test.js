import { describe, expect, it } from 'vitest';
import { splitInputLines } from '../src/lib/runner/python';

// PR4/T43: Input lines textarea semantics — one line per input() call.

describe('splitInputLines', () => {
    it('empty textarea means no lines (immediate EOF)', () => {
        expect(splitInputLines('')).toEqual([]);
    });

    it('splits lines in order', () => {
        expect(splitInputLines('Ada\n42')).toEqual(['Ada', '42']);
    });

    it('a single trailing newline is not an extra empty line', () => {
        expect(splitInputLines('Ada\n')).toEqual(['Ada']);
        expect(splitInputLines('Ada\n\n')).toEqual(['Ada', '']);
    });

    it('normalizes CRLF', () => {
        expect(splitInputLines('a\r\nb\r\n')).toEqual(['a', 'b']);
    });
});
