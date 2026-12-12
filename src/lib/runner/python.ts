import type { PythonResponse } from './python-worker';
import type { RunResult } from './run';

// PR4/T42+T43: main-thread Python API. The worker caches its Pyodide
// instance after first load; a run timeout (5s AFTER load) terminates and
// respawns the worker, so the next run reloads the runtime honestly.

export const PYTHON_TIMEOUT_MS = 5000;
const LOAD_TIMEOUT_MS = 30000;

export interface PythonRunOptions {
    stdinLines?: string[];
    onLoading?: () => void;
}

/** Split the Input lines textarea into per-call lines (one trailing
 *  newline is typing artifact, not an extra empty line). */
export function splitInputLines(text: string): string[] {
    if (text === '') return [];
    const normalized = text.replaceAll('\r\n', '\n');
    return (normalized.endsWith('\n') ? normalized.slice(0, -1) : normalized).split('\n');
}

let worker: Worker | null = null;
let sequence = 0;
let pending: {
    id: number;
    resolve: (result: RunResult) => void;
    lines: RunResult['lines'];
    timer: number;
    onLoading?: () => void;
} | null = null;

function clearPendingTimer() {
    if (pending) window.clearTimeout(pending.timer);
}

function armTimer(timeoutMs: number, onFire: () => void) {
    if (!pending) return;
    clearPendingTimer();
    pending.timer = window.setTimeout(onFire, timeoutMs);
}

function ensureWorker(): Worker {
    if (worker) return worker;
    // Explicit module worker (Pyodide 314 refuses classic workers).
    const created = new Worker(new URL('./python-worker.ts', import.meta.url), {
        type: 'module',
    });
    created.onmessage = (event: MessageEvent<PythonResponse>) => {
        if (!pending || event.data.id !== pending.id) return;
        const data = event.data;
        if (data.type === 'loading') {
            pending.onLoading?.();
        } else if (data.type === 'ready') {
            // Load excluded from the run timeout: start the 5s clock now.
            armTimer(PYTHON_TIMEOUT_MS, () => {
                const timedOutPending = pending;
                pending = null;
                created.terminate();
                if (worker === created) worker = null;
                timedOutPending?.resolve({ lines: timedOutPending.lines, timedOut: true });
            });
        } else if (data.type === 'line') {
            pending.lines.push({ kind: 'log', text: data.text });
        } else if (data.type === 'done') {
            finish({ lines: pending.lines });
        } else {
            finish({ lines: pending.lines, error: { name: data.name, message: data.message } });
        }
    };
    created.onerror = () => {
        // Guard (sol-loop S11): a stale worker's error must not settle the
        // live run or null the live worker reference.
        if (worker !== created) return;
        worker = null;
        created.terminate();
        finish({
            lines: pending?.lines ?? [],
            error: { name: 'Error', message: 'Python worker crashed while running code' },
        });
    };
    worker = created;
    return created;
}

function finish(result: RunResult) {
    if (!pending) return;
    clearPendingTimer();
    const resolve = pending.resolve;
    pending = null;
    resolve(result);
}

export function runPython(code: string, options: PythonRunOptions = {}): Promise<RunResult> {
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
    return new Promise(resolve => {
        const timer = window.setTimeout(() => {
            const lines = pending?.lines ?? [];
            pending = null;
            active.terminate();
            if (worker === active) worker = null;
            // Distinct from a run timeout: the code never ran (S7).
            resolve({
                lines,
                loadTimedOut: true,
                error: { name: 'Error', message: 'Python runtime took too long to load' },
            });
        }, LOAD_TIMEOUT_MS);
        pending = {
            id,
            resolve,
            lines: [],
            timer,
            onLoading: options.onLoading,
        };
        active.postMessage({ id, code, stdinLines: options.stdinLines ?? [] });
    });
}
