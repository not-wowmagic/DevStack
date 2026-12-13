import { describe, expect, it } from 'vitest';
import {
    BACKUP_KEY,
    STORAGE_KEY,
    defaultPersistedState,
    loadPersisted,
    parsePersisted,
    resetProgress,
    savePersisted,
} from '../src/lib/persistence';

// PR3/T24: safe parse — missing/corrupt/wrong-shape/future data must default
// and never crash. Fake storage stands in for localStorage (node env).

function fakeStorage(initial = {}) {
    const map = new Map(Object.entries(initial));
    return {
        getItem: k => (map.has(k) ? map.get(k) : null),
        setItem: (k, v) => map.set(k, String(v)),
        removeItem: k => map.delete(k),
        map,
    };
}

describe('parsePersisted', () => {
    it('defaults on missing raw', () => {
        expect(parsePersisted(null)).toEqual(defaultPersistedState());
    });

    it('defaults on corrupt JSON', () => {
        expect(parsePersisted('{not json')).toEqual(defaultPersistedState());
        expect(parsePersisted('42')).toEqual(defaultPersistedState());
        expect(parsePersisted('"light"')).toEqual(defaultPersistedState());
    });

    it('defaults on pre-v1 or unknown shape', () => {
        expect(parsePersisted(JSON.stringify({ version: 0, xp: 99 }))).toEqual(
            defaultPersistedState(),
        );
        expect(parsePersisted(JSON.stringify({ hello: 'world' }))).toEqual(defaultPersistedState());
    });

    it('sanitizes wrong-typed fields to defaults per field', () => {
        const raw = JSON.stringify({
            version: 1,
            xp: 'lots',
            theme: 'neon',
            consoleOpen: 'yes',
            progress: { python: { completed: 'x', passed: [1, 'intro'], manuallyCompleted: [] } },
            code: { 'python/intro': 42 },
            lastLesson: { python: 7 },
            stepChecks: { 'python/intro': [1, '0'], 'bad/key': 'nope' },
            hintsRevealed: { 'python/intro': 5, 'java/intro': -2, 'css/intro': 'x' },
        });
        const state = parsePersisted(raw);
        // No manualAwarded = PR11 payload; the sanitized pass seeds 10 XP.
        expect(state.xp).toBe(10);
        expect(state.manualAwarded).toEqual([]);
        expect(state.theme).toBe(defaultPersistedState().theme);
        expect(state.consoleOpen).toBe(true);
        expect(state.progress.python.passed).toEqual(['intro']);
        expect(state.progress.python.completed).toEqual([]);
        expect(state.code).toEqual({});
        expect(state.lastLesson).toEqual({});
        expect(state.stepChecks).toEqual({ 'python/intro': ['0'] });
        expect(state.hintsRevealed).toEqual({ 'python/intro': 2 });
    });

    it('keeps a deliberately cleared editor draft (empty string)', () => {
        const raw = JSON.stringify({
            ...defaultPersistedState(),
            code: { 'python/intro': '' },
        });
        expect(parsePersisted(raw).code).toEqual({ 'python/intro': '' });
    });

    it('preserves well-formed v1 state incl. lastLesson', () => {
        const good = {
            ...defaultPersistedState(),
            xp: 30,
            theme: 'dark',
            progress: {
                python: { completed: ['intro'], passed: [], manuallyCompleted: ['intro'] },
            },
            code: { 'python/intro': 'print("hi")' },
            lastLesson: { python: 'variables' },
            stepChecks: { 'python/intro': ['0', '2'] },
            hintsRevealed: { 'python/intro': 1 },
        };
        expect(parsePersisted(JSON.stringify(good))).toEqual(good);
    });
});

describe('load/save with storage', () => {
    it('round-trips through storage', () => {
        const storage = fakeStorage();
        const state = { ...defaultPersistedState(), xp: 12, theme: 'dark' };
        savePersisted(state, storage);
        expect(storage.map.get(STORAGE_KEY)).toContain('"version":1');
        expect(loadPersisted(storage)).toEqual(state);
    });

    it('backs up a future-version payload raw before defaulting', () => {
        const future = JSON.stringify({ version: 99, xp: 500 });
        const storage = fakeStorage({ [STORAGE_KEY]: future });
        expect(loadPersisted(storage)).toEqual(defaultPersistedState());
        expect(storage.map.get(BACKUP_KEY)).toBe(future);
    });

    it('defaults when storage throws (private mode)', () => {
        const hostile = {
            getItem() {
                throw new Error('denied');
            },
            setItem() {
                throw new Error('denied');
            },
            removeItem() {},
        };
        expect(loadPersisted(hostile)).toEqual(defaultPersistedState());
        expect(() => savePersisted(defaultPersistedState(), hostile)).not.toThrow();
    });
});

describe('PR12 reset and additive migration', () => {
    it('migrates a PR11 profile by seeding awards and the XP they imply', () => {
        const old = JSON.stringify({
            version: 1,
            xp: 0,
            progress: {
                javascript: {
                    completed: ['intro', 'variables', 'arrays'],
                    passed: ['intro', 'variables'],
                    manuallyCompleted: ['arrays'],
                },
                python: {
                    completed: ['intro'],
                    passed: ['intro'],
                    manuallyCompleted: [],
                },
            },
        });
        const state = parsePersisted(old);
        expect(state.firstPassAwarded).toEqual([
            'javascript/intro',
            'javascript/variables',
            'python/intro',
        ]);
        expect(state.manualAwarded).toEqual(['javascript/arrays']);
        expect(state.xp).toBe(3 * 10 + 4);
    });

    it('keeps PR12 xp and award lists once manualAwarded is present', () => {
        const current = JSON.stringify({
            version: 1,
            xp: 10,
            firstPassAwarded: ['javascript/intro'],
            manualAwarded: [],
            progress: {
                javascript: {
                    completed: ['intro', 'variables'],
                    passed: ['intro', 'variables'],
                    manuallyCompleted: [],
                },
            },
        });
        const state = parsePersisted(current);
        expect(state.xp).toBe(10);
        expect(state.firstPassAwarded).toEqual(['javascript/intro']);
    });

    it('defaults a malformed stored streak date to null', () => {
        const state = parsePersisted(
            JSON.stringify({
                version: 1,
                manualAwarded: [],
                streak: { lastActiveDate: '2026-5-9', current: 3, longest: 3 },
            }),
        );
        expect(state.streak.lastActiveDate).toBeNull();
    });

    it('reset clears data but keeps theme and console preferences', () => {
        const before = {
            ...defaultPersistedState(),
            xp: 84,
            badges: ['first-check-pass'],
            progress: {
                javascript: { completed: ['intro'], passed: ['intro'], manuallyCompleted: [] },
            },
            code: { 'javascript/intro': 'x' },
            streak: { lastActiveDate: '2026-12-13', current: 7, longest: 7 },
            stepChecks: { 'javascript/intro': ['0'] },
            hintsRevealed: { 'javascript/intro': 2 },
            lastLesson: { javascript: 'intro' },
            consoleOpen: false,
            theme: 'dark',
        };
        const after = resetProgress(before);
        expect(after).toEqual({
            ...defaultPersistedState(),
            theme: 'dark',
            consoleOpen: false,
        });
        expect(after.xp).toBe(0);
        expect(after.badges).toEqual([]);
        expect(after.progress).toEqual({});
        expect(after.streak).toEqual({ lastActiveDate: null, current: 0, longest: 0 });
        expect(after.theme).toBe('dark');
        expect(after.consoleOpen).toBe(false);
    });
});
