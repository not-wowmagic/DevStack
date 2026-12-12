import { describe, expect, it } from 'vitest';
import { serializeValue } from '../src/lib/runner/serialize';

// PR4/T35: in-worker console serialization contract.

describe('serializeValue', () => {
    it('passes primitives plainly', () => {
        expect(serializeValue('hello')).toBe('hello');
        expect(serializeValue(42)).toBe('42');
        expect(serializeValue(true)).toBe('true');
        expect(serializeValue(null)).toBe('null');
        expect(serializeValue(undefined)).toBe('undefined');
    });

    it('renders bigint with n suffix', () => {
        expect(serializeValue(10n)).toBe('10n');
    });

    it('serializes nested arrays and plain objects', () => {
        expect(serializeValue([1, 'a', [2, 3]])).toBe('[1, a, [2, 3]]');
        expect(serializeValue({ a: 1, b: { c: 'x' } })).toBe('{ a: 1, b: { c: x } }');
    });

    it('caps depth at 4', () => {
        const deep = { a: { b: { c: { d: { e: { f: 1 } } } } } };
        expect(serializeValue(deep)).toBe('{ a: { b: { c: { d: [Object] } } } }');
        const deepArr = [[[[[1]]]]];
        expect(serializeValue(deepArr)).toBe('[[[[[Array]]]]]');
    });

    it('renders circular references as [circular]', () => {
        const obj = { name: 'loop' };
        obj.self = obj;
        expect(serializeValue(obj)).toBe('{ name: loop, self: [circular] }');
        const arr = [1];
        arr.push(arr);
        expect(serializeValue(arr)).toBe('[1, [circular]]');
    });

    it('renders functions as [Function name]', () => {
        function greet() {}
        expect(serializeValue(greet)).toBe('[Function greet]');
        expect(serializeValue(() => {})).toBe('[Function anonymous]');
    });

    it('renders Error objects readably', () => {
        expect(serializeValue(new TypeError('bad type'))).toBe('TypeError: bad type');
    });

    it('never throws on throwing getters', () => {
        const evil = {};
        Object.defineProperty(evil, 'boom', {
            enumerable: true,
            get() {
                throw new Error('nope');
            },
        });
        expect(serializeValue(evil)).toBe('{ boom: [unserializable] }');
        expect(serializeValue({ ok: 1, evil })).toContain('[unserializable]');
    });

    it('caps breadth and total length', () => {
        const huge = Array.from({ length: 200 }, (_, i) => i);
        const out = serializeValue(huge);
        expect(out).toContain('(+150 more)');
        expect(out.length).toBeLessThan(300);
        expect(serializeValue('x'.repeat(5000)).length).toBeLessThanOrEqual(2001);
    });

    it('bounds shared/dense structures by node budget', () => {
        const shared = { v: 1 };
        let acc = shared;
        for (let i = 0; i < 4; i++) acc = [acc, acc, acc, acc, acc, acc, acc, acc];
        const out = serializeValue(acc);
        expect(out).toContain('…');
        expect(out.length).toBeLessThanOrEqual(2001);
    });

    it('renders nested undefined/null inside structures', () => {
        expect(serializeValue([undefined, null])).toBe('[undefined, null]');
        expect(serializeValue({ x: undefined })).toBe('{ x: undefined }');
    });
});
