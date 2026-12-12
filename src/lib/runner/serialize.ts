// PR4/T35: serialize console values inside the worker before postMessage
// (structured clone would keep live objects; we ship readable strings).
// Contract: primitives plain; bigint `10n`; arrays/objects to depth 4
// (beyond: [Array]/[Object]); circular -> [circular]; functions ->
// [Function name]; Errors -> "Name: message".

const MAX_DEPTH = 4;
const MAX_ENTRIES = 50;
const MAX_LENGTH = 2000;
// Total node budget across the whole serialization (S14): shared/dense
// structures re-expand per branch, so per-level caps alone still allow
// ~50^depth work before the length slice. Stop emitting past the budget.
const MAX_NODES = 500;

function safeValue(thunk: () => string): string {
    try {
        return thunk();
    } catch {
        return '[unserializable]';
    }
}

function serializeInner(
    value: unknown,
    depth: number,
    seen: WeakSet<object>,
    budget: { nodes: number },
): string {
    if (--budget.nodes < 0) return '…';
    if (value === undefined) return 'undefined';
    if (value === null) return 'null';
    switch (typeof value) {
        case 'string':
            return value;
        case 'number':
        case 'boolean':
            return String(value);
        case 'bigint':
            return `${value}n`;
        case 'symbol':
            return String(value);
        case 'function':
            return `[Function ${value.name || 'anonymous'}]`;
        case 'object': {
            if (value instanceof Error) return `${value.name}: ${value.message}`;
            if (value instanceof Date) return value.toString();
            if (seen.has(value)) return '[circular]';
            if (depth >= MAX_DEPTH) return Array.isArray(value) ? '[Array]' : '[Object]';
            seen.add(value);
            try {
                if (Array.isArray(value)) {
                    const parts = value
                        .slice(0, MAX_ENTRIES)
                        .map(v => safeValue(() => serializeInner(v, depth + 1, seen, budget)));
                    const extra =
                        value.length > MAX_ENTRIES
                            ? `, … (+${value.length - MAX_ENTRIES} more)`
                            : '';
                    return `[${parts.join(', ')}${extra}]`;
                }
                // Object.keys does not invoke getters; access each value
                // inside safeValue so one throwing getter degrades one key.
                const keys = Object.keys(value);
                const entries = keys.slice(0, MAX_ENTRIES).map(k => {
                    let v: unknown;
                    try {
                        v = (value as Record<string, unknown>)[k];
                    } catch {
                        return `${k}: [unserializable]`;
                    }
                    return `${k}: ${safeValue(() => serializeInner(v, depth + 1, seen, budget))}`;
                });
                const extra =
                    keys.length > MAX_ENTRIES ? `, … (+${keys.length - MAX_ENTRIES} more)` : '';
                return `{ ${entries.join(', ')}${extra} }`;
            } catch {
                return '[unserializable]';
            } finally {
                seen.delete(value);
            }
        }
        default:
            return String(value);
    }
}

export function serializeValue(value: unknown): string {
    const out = safeValue(() => serializeInner(value, 0, new WeakSet(), { nodes: MAX_NODES }));
    return out.length > MAX_LENGTH ? `${out.slice(0, MAX_LENGTH)}…` : out;
}
