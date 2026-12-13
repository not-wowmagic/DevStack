import { describe, expect, it } from 'vitest';
import { defaultPersistedState } from '../src/lib/persistence';
import {
    EXPORT_APP,
    EXPORT_VERSION,
    MAX_IMPORT_BYTES,
    buildExport,
    parseImport,
    serializeExport,
} from '../src/lib/transfer';

// PR12/T129: export/import round-trip and hostile-input rejection. A bad file
// must never crash and must never partially apply; unknown keys are dropped
// and prototype-polluting keys are sanitised.

function sampleState() {
    return {
        ...defaultPersistedState(),
        progress: {
            javascript: {
                completed: ['intro', 'variables'],
                passed: ['intro'],
                manuallyCompleted: ['variables'],
            },
        },
        code: { 'javascript/intro': 'console.log("hi")' },
        xp: 14,
        firstPassAwarded: ['javascript/intro'],
        manualAwarded: ['javascript/variables'],
        badges: ['first-check-pass'],
        streak: { lastActiveDate: '2026-05-10', current: 2, longest: 2 },
        theme: 'dark',
        consoleOpen: true,
        lastLesson: { javascript: 'variables' },
        stepChecks: { 'javascript/intro': ['0'] },
        hintsRevealed: { 'javascript/intro': 1 },
    };
}

const envelope = state => ({
    app: EXPORT_APP,
    exportVersion: EXPORT_VERSION,
    exportedAt: '2026-05-10T10:00:00.000Z',
    state,
});

describe('T129 export', () => {
    it('carries app and version metadata around the v1 state', () => {
        const state = sampleState();
        const exportData = buildExport(state, '2026-05-10T10:00:00.000Z');
        expect(exportData.app).toBe('DevStack');
        expect(exportData.exportVersion).toBe(1);
        expect(exportData.exportedAt).toBe('2026-05-10T10:00:00.000Z');
        expect(exportData.state).toBe(state);
    });

    it('round-trips: export then import is identical', () => {
        const state = sampleState();
        const raw = serializeExport(state);
        const result = parseImport(raw);
        expect(result.ok).toBe(true);
        expect(result.state).toEqual(state);
    });
});

describe('T129 import validation', () => {
    const parse = value => parseImport(JSON.stringify(value));

    it('rejects non-JSON and non-object payloads', () => {
        expect(parseImport('{not json').ok).toBe(false);
        expect(parseImport('null').ok).toBe(false);
        expect(parseImport('[]').ok).toBe(false);
        expect(parseImport('"text"').ok).toBe(false);
        expect(parseImport('42').ok).toBe(false);
    });

    it('rejects an unsupported export version', () => {
        const result = parse({ ...envelope(sampleState()), exportVersion: 2 });
        expect(result.ok).toBe(false);
        expect(result.error).toMatch(/unsupported version/i);
    });

    it('rejects a missing app marker or state', () => {
        expect(parse({ exportVersion: 1, state: sampleState() }).ok).toBe(false);
        expect(parse({ app: 'Other', exportVersion: 1, state: sampleState() }).ok).toBe(false);
        expect(parse({ app: 'DevStack', exportVersion: 1, state: 'nope' }).ok).toBe(false);
    });

    it('rejects arrays where objects belong', () => {
        const base = sampleState();
        expect(parse(envelope({ ...base, progress: [] })).ok).toBe(false);
        expect(parse(envelope({ ...base, code: [] })).ok).toBe(false);
        expect(parse(envelope({ ...base, lastLesson: [] })).ok).toBe(false);
        expect(parse(envelope({ ...base, progress: { javascript: [] } })).ok).toBe(false);
    });

    it('rejects wrong scalar types and bad streak values', () => {
        const base = sampleState();
        expect(parse(envelope({ ...base, xp: '10' })).ok).toBe(false);
        expect(parse(envelope({ ...base, xp: -1 })).ok).toBe(false);
        expect(parse(envelope({ ...base, theme: 'blue' })).ok).toBe(false);
        expect(parse(envelope({ ...base, consoleOpen: 'yes' })).ok).toBe(false);
        expect(
            parse(
                envelope({
                    ...base,
                    streak: { lastActiveDate: '10/05/2026', current: 1, longest: 1 },
                }),
            ).ok,
        ).toBe(false);
        expect(
            parse(envelope({ ...base, streak: { lastActiveDate: null, current: -1, longest: 0 } }))
                .ok,
        ).toBe(false);
    });

    it('rejects an oversized draft string with the size copy', () => {
        const base = sampleState();
        const huge = 'x'.repeat(5_000_001);
        const result = parse(envelope({ ...base, code: { 'javascript/intro': huge } }));
        expect(result.ok).toBe(false);
        expect(result.error).toMatch(/too large/i);
    });

    it('rejects a file over the size cap before parsing', () => {
        const result = parseImport('x'.repeat(MAX_IMPORT_BYTES + 1));
        expect(result.ok).toBe(false);
        expect(result.error).toMatch(/too large/i);
    });

    it('drops unknown keys instead of carrying them through', () => {
        const raw = JSON.parse(serializeExport(sampleState()));
        raw.state.evil = { nested: true };
        raw.state.progress.javascript.extra = ['x'];
        const result = parseImport(JSON.stringify(raw));
        expect(result.ok).toBe(true);
        expect(result.state.evil).toBeUndefined();
        expect(result.state.progress.javascript.extra).toBeUndefined();
    });

    it('rejects __proto__/constructor keys in every record without polluting', () => {
        const withKey = (target, key, value) =>
            Object.defineProperty(target, key, {
                value,
                enumerable: true,
                configurable: true,
                writable: true,
            });
        const cases = [
            ['progress map', raw => withKey(raw.state.progress, '__proto__', { passed: ['x'] })],
            ['progress entry', raw => withKey(raw.state.progress.javascript, 'constructor', ['x'])],
            ['code map', raw => withKey(raw.state.code, '__proto__', 'polluted')],
            ['code value', raw => withKey(raw.state.code, 'constructor', 'polluted')],
            ['lastLesson', raw => withKey(raw.state.lastLesson, '__proto__', 'x')],
            ['stepChecks', raw => withKey(raw.state.stepChecks, 'prototype', ['x'])],
            ['hintsRevealed', raw => withKey(raw.state.hintsRevealed, 'constructor', 1)],
            ['state itself', raw => withKey(raw.state, 'constructor', {})],
            ['envelope itself', raw => withKey(raw, 'prototype', {})],
        ];
        for (const [label, mutate] of cases) {
            const raw = JSON.parse(serializeExport(sampleState()));
            mutate(raw);
            const result = parseImport(JSON.stringify(raw));
            expect(result.ok, label).toBe(false);
        }
        // Nothing global was touched by any attempt.
        expect({}.polluted).toBeUndefined();
        expect(Object.getPrototypeOf({})).toBe(Object.prototype);
    });

    it('filters badge ids that this build does not know', () => {
        const base = sampleState();
        base.badges = ['first-check-pass', 'from-the-future'];
        const result = parse(envelope(base));
        expect(result.ok).toBe(true);
        expect(result.state.badges).toEqual(['first-check-pass']);
    });
});
