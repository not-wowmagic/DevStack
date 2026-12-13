import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// PR10/T96: Node execution harness for reference solutions. Each solution
// runs in a child process with a deadline, mirroring the PR4 worker boundary
// (no shared globals, console serialized with serializeValue, stdin queue,
// sucrase TS strip). Vitest cannot host the browser module Worker; this is
// the documented real-execution path.

const CHILD = fileURLToPath(new URL('./node-solution-child.mjs', import.meta.url));
const DEFAULT_TIMEOUT_MS = 3000;

export function runNodeSolution(code, options = {}) {
    const { stripTypes = false, stdinLines = [], timeoutMs = DEFAULT_TIMEOUT_MS } = options;
    return new Promise(resolve => {
        const child = spawn(process.execPath, ['--experimental-strip-types', CHILD], {
            stdio: ['pipe', 'pipe', 'pipe'],
            windowsHide: true,
        });
        let stdout = '';
        let stderr = '';
        let timedOut = false;
        const timer = setTimeout(() => {
            timedOut = true;
            child.kill('SIGKILL');
        }, timeoutMs);

        child.stdout.on('data', chunk => {
            stdout += chunk;
        });
        child.stderr.on('data', chunk => {
            stderr += chunk;
        });
        child.on('close', () => {
            clearTimeout(timer);
            if (timedOut) {
                resolve({
                    lines: [],
                    error: `TimeoutError: solution exceeded ${timeoutMs}ms`,
                });
                return;
            }
            try {
                const parsed = JSON.parse(stdout);
                resolve({ lines: parsed.lines, error: parsed.error });
            } catch {
                resolve({
                    lines: [],
                    error: `Error: solution runner failed${stderr ? ` (${stderr.trim().slice(0, 200)})` : ''}`,
                });
            }
        });
        child.stdin.end(JSON.stringify({ code, stripTypes, stdinLines }));
    });
}
