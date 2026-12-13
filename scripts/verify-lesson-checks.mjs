import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { languages, loadLessons } from '../src/data/index.ts';
import { compareStdout } from '../src/lib/checks/compare.ts';
import { runNodeSolution } from './lib/node-executor.mjs';

// PR10/T96/T97: real-execution verification for every run-mode lesson check.
// JS/TS use the Node module harness (same semantics as the PR4 worker).
// Python uses the same Pyodide runtime package the app ships, loaded from
// public/pyodide in Node (the PR4 Node spike path); no fake grading anywhere.
// Run with: node --experimental-strip-types scripts/verify-lesson-checks.mjs

const root = process.cwd();
const pyodideDir = path.join(root, 'public', 'pyodide');
const indexURL = pyodideDir;

// Targeted near-misses for reading-comprehension checks (contains/loose
// fragments): a plausible partial answer must fail.
const NEAR_MISS = {
    'javascript/arrays': 'console.log("JavaScript");\nconsole.log("Python");',
    'javascript/conditionals': 'console.log("Fail");',
    'javascript/loops': 'for (let i = 0; i <= 4; i++) console.log(i);',
    'javascript/strings': 'console.log(`Hello, Ada!`);',
    'javascript/errors': 'console.log("DevStack");',
    'javascript/input': 'console.log("Hello, DevStack!");',
    'typescript/functions':
        'function greet(name: string): string { return "Hello, Dev!"; }\nconsole.log(greet("DevStack"));',
    'typescript/unions': 'console.log("number:5");',
    'typescript/typed-collections': 'console.log("Book:12");',
    'typescript/generics': 'console.log("10");',
    'python/conditionals': 'print("Fail")',
    'python/strings': 'print("  DevStack  ")',
    'python/comprehensions': 'print([1, 4, 9])',
    'python/errors': 'print(42)',
    'python/modules': 'print(9.0)',
    'python/variables': 'print("Name: DevStack")',
};

function lastErrorLine(error) {
    const text = error instanceof Error ? error.message : String(error);
    const lines = text
        .split('\n')
        .map(line => line.trim())
        .filter(Boolean);
    return lines[lines.length - 1] ?? 'Error';
}

async function makePythonRunner() {
    const mod = await import(pathToFileURL(path.join(pyodideDir, 'pyodide.mjs')).href);
    const py = await mod.loadPyodide({ indexURL });
    return async (code, stdinLines) => {
        const lines = [];
        py.setStdout({ batched: text => lines.push(text) });
        py.setStderr({ batched: text => lines.push(text) });
        const stdinText = stdinLines.length > 0 ? `${stdinLines.join('\n')}\n` : '';
        const bytes = new TextEncoder().encode(stdinText);
        let pos = 0;
        py.setStdin({ stdin: () => (pos < bytes.length ? bytes[pos++] : null) });
        const globals = py.toPy({ __name__: '__main__' });
        let error = null;
        try {
            await py.runPythonAsync(code, { globals });
        } catch (err) {
            error = lastErrorLine(err);
        }
        try {
            await py.runPythonAsync('import sys; sys.stdout.flush(); sys.stderr.flush()');
        } catch {
            // best effort
        }
        try {
            globals.destroy?.();
        } catch {
            // best effort
        }
        return { lines, error };
    };
}

async function main() {
    const python = await makePythonRunner();
    const rows = [];
    let failures = 0;

    for (const lang of languages.filter(l => l.mode === 'run')) {
        const lessons = await loadLessons(lang.id);
        for (const lesson of lessons) {
            const check = lesson.check;
            if (!check) {
                failures += 1;
                rows.push([lang.id, lesson.id, 'MISSING CHECK', 'FAIL', 'FAIL']);
                continue;
            }
            const stdin = check.stdin ?? [];
            const solution =
                lang.id === 'python'
                    ? await python(lesson.solution, stdin)
                    : await runNodeSolution(lesson.solution, {
                          stripTypes: lang.id === 'typescript',
                          stdinLines: stdin,
                      });
            const solutionResult = compareStdout(solution.lines.join('\n'), check);

            const example =
                lang.id === 'python'
                    ? await python(lesson.content.example, stdin)
                    : await runNodeSolution(lesson.content.example, {
                          stripTypes: lang.id === 'typescript',
                          stdinLines: stdin,
                      });
            const exampleOk = !example.error && compareStdout(example.lines.join('\n'), check).pass;

            const wrong =
                lang.id === 'python'
                    ? await python('print("unrelated output")', [])
                    : await runNodeSolution('console.log("unrelated output")', {
                          stripTypes: lang.id === 'typescript',
                      });
            const wrongResult = compareStdout(wrong.lines.join('\n'), check);

            const nearMiss = NEAR_MISS[`${lang.id}/${lesson.id}`];
            let nearOk = true;
            if (nearMiss) {
                const near =
                    lang.id === 'python'
                        ? await python(nearMiss, [])
                        : await runNodeSolution(nearMiss, {
                              stripTypes: lang.id === 'typescript',
                          });
                nearOk = !compareStdout(near.lines.join('\n'), check).pass;
            }

            const passOk = solutionResult.pass && !solution.error;
            const wrongOk = !wrongResult.pass;
            if (!passOk || !wrongOk || !nearOk || !exampleOk) failures += 1;
            rows.push([
                lang.id,
                lesson.id,
                check.expectStdoutEquals !== undefined ? 'equals' : 'contains',
                passOk ? 'PASS' : `FAIL${solution.error ? ` (${solution.error})` : ''}`,
                exampleOk ? 'PASS' : 'FAIL',
                wrongOk ? 'FAIL' : 'PASSED',
                nearMiss ? (nearOk ? 'FAIL' : 'PASSED') : '',
            ]);
        }
    }

    console.log('lesson checks (solution must pass; unrelated and near-miss code must fail)');
    for (const row of rows) console.log(`  ${row.join('  |  ')}`);
    console.log(
        `verify:lesson-checks ${failures === 0 ? 'PASS' : `FAIL (${failures})`} (${rows.length} lessons)`,
    );
    process.exit(failures === 0 ? 0 : 1);
}

await main();
