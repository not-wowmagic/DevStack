import type { PyodideAPI } from 'pyodide';

// PR4/T42+T43: Python execution in its own module worker so a hung run can
// be terminated/respawned from the main thread. Pyodide assets are
// same-origin only: loadPyodide indexURL <origin>/pyodide/ (copied by
// scripts/copy-pyodide.mjs at install). There is NO CDN path in this code;
// a load failure posts an honest error instead of falling back.
// The loader itself is imported at runtime from its same-origin URL (not
// bundled), and this worker must be a MODULE worker (python.ts creates it
// with {type:'module'}): Vite 8's ?worker default emitted a classic worker,
// and Pyodide 314 throws "Classic web workers are not supported" there
// (proven by bundle inspection + browser debug run in PR4).

interface PythonRequest {
    id: number;
    code: string;
    stdinLines: string[];
}

export type PythonResponse =
    | { id: number; type: 'line'; text: string }
    | { id: number; type: 'loading' }
    | { id: number; type: 'ready' }
    | { id: number; type: 'done' }
    | { id: number; type: 'error'; name: string; message: string };

const ctx = self as unknown as {
    postMessage(message: PythonResponse): void;
    onmessage: ((event: MessageEvent<PythonRequest>) => void) | null;
    location: Location;
};

type Pyodide = PyodideAPI;

const MAX_LINES = 1000;

let pyodide: Pyodide | null = null;
let loadPromise: Promise<Pyodide> | null = null;

async function ensurePyodide(id: number): Promise<Pyodide> {
    if (pyodide) return pyodide;
    if (!loadPromise) {
        ctx.postMessage({ id, type: 'loading' });
        loadPromise = (async () => {
            const base = `${ctx.location.origin}/pyodide/`;
            const mod = (await import(/* @vite-ignore */ `${base}pyodide.mjs`)) as {
                loadPyodide: (options: { indexURL: string }) => Promise<Pyodide>;
            };
            const py = await mod.loadPyodide({ indexURL: base });
            pyodide = py;
            return py;
        })();
    }
    try {
        return await loadPromise;
    } catch (err) {
        loadPromise = null;
        throw err;
    }
}

function lastErrorLine(err: unknown): { name: string; message: string } {
    const text = err instanceof Error ? err.message : String(err);
    const lines = text
        .split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 0);
    const last = lines[lines.length - 1] ?? 'Error';
    const sep = last.indexOf(': ');
    if (sep > 0) {
        return { name: last.slice(0, sep), message: last.slice(sep + 2) };
    }
    return { name: 'Error', message: last };
}

ctx.onmessage = async event => {
    const { id, code, stdinLines } = event.data;
    let py: Pyodide;
    try {
        py = await ensurePyodide(id);
        // Every run signals ready (cached or fresh) so the main thread
        // starts the post-load 5s timeout clock for this run.
        ctx.postMessage({ id, type: 'ready' });
    } catch (err) {
        const detail = err instanceof Error ? err.message : String(err);
        ctx.postMessage({
            id,
            type: 'error',
            name: 'Error',
            message: `Python runtime failed to load (${detail}). Check your connection and try again.`,
        });
        return;
    }

    let buffer = '';
    let sent = 0;
    const sendLine = (text: string) => {
        if (sent >= MAX_LINES) return;
        sent += 1;
        ctx.postMessage({ id, type: 'line', text });
    };
    py.setStdout({
        batched: (chunk: string) => {
            buffer += chunk;
            let nl = buffer.indexOf('\n');
            while (nl >= 0) {
                sendLine(buffer.slice(0, nl));
                buffer = buffer.slice(nl + 1);
                nl = buffer.indexOf('\n');
            }
        },
    });
    py.setStderr({
        batched: (chunk: string) => {
            sendLine(chunk);
        },
    });

    const stdinText = stdinLines.length > 0 ? `${stdinLines.join('\n')}\n` : '';
    const bytes = new TextEncoder().encode(stdinText);
    let pos = 0;
    py.setStdin({ stdin: () => (pos < bytes.length ? bytes[pos++] : null) });

    // Fresh globals per run (sol-loop S1): assignments must not leak into
    // the next run on this cached instance.
    const globals = py.toPy({});
    let runError: { name: string; message: string } | null = null;
    try {
        await py.runPythonAsync(code, { globals });
    } catch (err) {
        runError = lastErrorLine(err);
    }
    // Flush Python-level buffers (print(..., end=""), input(prompt)) on BOTH
    // paths, then flush the JS partial-line buffer, before done/error (S2).
    try {
        await py.runPythonAsync('import sys; sys.stdout.flush(); sys.stderr.flush()');
    } catch {
        // Flush is best-effort; the run's own error (if any) is what matters.
    }
    if (buffer.length > 0) {
        sendLine(buffer);
        buffer = '';
    }
    (globals as { destroy?: () => void }).destroy?.();

    if (runError) {
        ctx.postMessage({
            id,
            type: 'error',
            // EOF errors surface from input() — name it for the learner.
            name: runError.name === 'EOFError' ? 'EOFError' : runError.name,
            message:
                runError.name === 'EOFError'
                    ? 'input() called with no more input lines (add lines in the Input lines box)'
                    : runError.message,
        });
    } else {
        ctx.postMessage({ id, type: 'done' });
    }
};
