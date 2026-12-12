import type { WorkerResponse } from './worker';

// PR4/T36+T37: main-thread runner API over the JS/TS worker.
// run(code, {language, stdinLines}) -> RunResult. Timeout (default 3s)
// terminates and respawns the worker; the next run starts clean.

export interface RunLine {
    kind: 'log' | 'warn' | 'error';
    text: string;
}

export interface RunResult {
    lines: RunLine[];
    error?: { name: string; message: string };
    timedOut?: boolean;
    /** Python only: runtime load itself timed out (code never ran). */
    loadTimedOut?: boolean;
}

export interface RunOptions {
    language: 'javascript' | 'typescript';
    stdinLines?: string[];
    timeoutMs?: number;
}

export const JS_TIMEOUT_MS = 3000;

let worker: Worker | null = null;
let sequence = 0;
let pending: {
    id: number;
    resolve: (result: RunResult) => void;
    lines: RunLine[];
    timer: number;
} | null = null;

function settle(result: RunResult) {
    if (!pending) return;
    window.clearTimeout(pending.timer);
    const resolve = pending.resolve;
    pending = null;
    // Respawn-per-run (sol-loop S8): terminating kills leftover timers/async
    // work and globals mutations from the finished run. Completion is
    // therefore synchronous-import resolution; late async logs are dropped.
    worker?.terminate();
    worker = null;
    resolve(result);
}

function ensureWorker(): Worker {
    if (worker) return worker;
    // Explicit module worker: Vite's ?worker default emits a classic worker
    // (proven in PR4 — Pyodide refuses classic workers, and module type is
    // the correct semantics for both runners).
    const created = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    created.onmessage = (event: MessageEvent<WorkerResponse>) => {
        if (!pending || event.data.id !== pending.id) return;
        const data = event.data;
        if (data.type === 'line') {
            pending.lines.push({ kind: data.kind, text: data.text });
        } else if (data.type === 'done') {
            settle({ lines: pending.lines });
        } else {
            settle({
                lines: pending.lines,
                error: { name: data.name, message: data.message },
            });
        }
    };
    created.onerror = () => {
        // Guard (sol-loop S10): a stale worker's error must not null the
        // live worker reference or settle the new run.
        if (worker !== created) return;
        worker = null;
        created.terminate();
        settle({
            lines: pending?.lines ?? [],
            error: { name: 'Error', message: 'Worker crashed while running code' },
        });
    };
    worker = created;
    return created;
}

export function run(code: string, options: RunOptions): Promise<RunResult> {
    // Supersede any in-flight run: resolve it (never leave it hanging, S4),
    // terminate its worker, then start fresh.
    if (pending) {
        const superseded = pending;
        pending = null;
        window.clearTimeout(superseded.timer);
        worker?.terminate();
        worker = null;
        superseded.resolve({ lines: superseded.lines, timedOut: true });
    }
    const active = ensureWorker();
    const id = ++sequence;
    const timeoutMs = options.timeoutMs ?? JS_TIMEOUT_MS;
    return new Promise(resolve => {
        const timer = window.setTimeout(() => {
            const lines = pending?.lines ?? [];
            pending = null;
            active.terminate();
            if (worker === active) worker = null;
            resolve({ lines, timedOut: true });
        }, timeoutMs);
        pending = { id, resolve, lines: [], timer };
        active.postMessage({
            id,
            code,
            stripTypes: options.language === 'typescript',
            stdinLines: options.stdinLines ?? [],
        });
    });
}
