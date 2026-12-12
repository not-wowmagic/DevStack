// PR4/T35: serialize console values inside the worker before postMessage
// (structured clone would keep live objects; we ship readable strings).
// Contract: primitives plain; bigint `10n`; arrays/objects to depth 4
// (beyond: [Array]/[Object]); circular -> [circular]; functions ->
// [Function name]; Errors -> "Name: message".

const MAX_DEPTH = 4;

function serializeInner(value: unknown, depth: number, seen: WeakSet<object>): string {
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
                    return `[${value.map(v => serializeInner(v, depth + 1, seen)).join(', ')}]`;
                }
                const entries = Object.entries(value).map(
                    ([k, v]) => `${k}: ${serializeInner(v, depth + 1, seen)}`,
                );
                return `{ ${entries.join(', ')} }`;
            } finally {
                seen.delete(value);
            }
        }
        default:
            return String(value);
    }
}

export function serializeValue(value: unknown): string {
    return serializeInner(value, 0, new WeakSet());
}
