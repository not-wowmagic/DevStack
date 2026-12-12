import { serializeValue } from './serialize';

// PR4/T36: JS/TS execution in a dedicated Web Worker (module). The worker
// has no DOM. User code runs by importing a Blob module — there is no
// main-thread execution path, no Function constructor, and no eval call.
// Console output is serialized here before postMessage; input() reads the
// stdin queue (one line per call, clear EOF error when empty).

interface WorkerRequest {
    id: number;
    code: string;
    stripTypes: boolean;
    stdinLines: string[];
}

export type WorkerResponse =
    | { id: number; type: 'line'; kind: 'log' | 'warn' | 'error'; text: string }
    | { id: number; type: 'done' }
    | { id: number; type: 'error'; name: string; message: string };

const ctx = self as unknown as {
    postMessage(message: WorkerResponse): void;
    onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null;
};

const MAX_LINES = 1000;

function errorParts(err: unknown): { name: string; message: string } {
    return err instanceof Error
        ? { name: err.name, message: err.message }
        : { name: 'Error', message: String(err) };
}

ctx.onmessage = async event => {
    const { id, code, stripTypes, stdinLines } = event.data;
    let sent = 0;
    const send = (kind: 'log' | 'warn' | 'error', args: unknown[]) => {
        if (sent >= MAX_LINES) return;
        sent += 1;
        ctx.postMessage({ id, type: 'line', kind, text: args.map(serializeValue).join(' ') });
    };

    const stdinQueue = [...stdinLines];
    const globals = globalThis as unknown as Record<string, unknown>;
    globals.input = () => {
        const line = stdinQueue.shift();
        if (line === undefined) {
            throw new Error('EOF: input() called with no more input lines');
        }
        return line;
    };
    globals.console = {
        log: (...args: unknown[]) => send('log', args),
        warn: (...args: unknown[]) => send('warn', args),
        error: (...args: unknown[]) => send('error', args),
    };

    let js = code;
    if (stripTypes) {
        try {
            const { transform } = await import('sucrase');
            js = transform(code, { transforms: ['typescript'] }).code;
        } catch (err) {
            ctx.postMessage({ id, type: 'error', ...errorParts(err) });
            return;
        }
    }

    const url = URL.createObjectURL(new Blob([js], { type: 'text/javascript' }));
    try {
        await import(url);
        ctx.postMessage({ id, type: 'done' });
    } catch (err) {
        ctx.postMessage({ id, type: 'error', ...errorParts(err) });
    } finally {
        URL.revokeObjectURL(url);
    }
};
