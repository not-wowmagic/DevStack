import type { CheckSpec } from '@/data/schema';

// PR10/T94: pure stdout comparison for lesson checks.
//
// Normalization (unit-tested): CRLF/CR -> LF; trailing spaces/tabs on every
// line are removed; trailing blank lines are removed; leading indentation is
// preserved; the result never ends with a newline. Contains fragments are
// normalized the same way before the substring test, so the exact/newline
// rules do not depend on how a lesson spells its expected text.

export type CheckMode = 'equals' | 'contains';

export interface CheckResult {
    pass: boolean;
    expected: string;
    actual: string;
    mode: CheckMode;
    /** Contains mode only: fragments absent from the actual output. */
    missing?: string[];
}

export function normalizeStdout(text: string): string {
    const lines = text
        .replaceAll('\r\n', '\n')
        .replaceAll('\r', '\n')
        .split('\n')
        .map(line => line.replace(/[ \t]+$/, ''));
    while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
    return lines.join('\n');
}

export function compareStdout(actualText: string, check: CheckSpec): CheckResult {
    const actual = normalizeStdout(actualText);
    if (typeof check.expectStdoutEquals === 'string') {
        const expected = normalizeStdout(check.expectStdoutEquals);
        return { pass: actual === expected, expected, actual, mode: 'equals' };
    }
    if (Array.isArray(check.expectStdoutContains)) {
        const fragments = check.expectStdoutContains.map(normalizeStdout);
        const missing = fragments.filter(fragment => !actual.includes(fragment));
        return {
            pass: missing.length === 0,
            expected: fragments.join('\n'),
            actual,
            mode: 'contains',
            missing,
        };
    }
    throw new Error('CheckSpec needs expectStdoutEquals or expectStdoutContains');
}
