import type { CheckSpec } from '@/data/schema';
import { run } from '@/lib/runner/run';
import { runPython } from '@/lib/runner/python';
import { CHECK_COPY } from '@/lib/copy';
import { compareStdout, type CheckResult } from './compare';

// PR10/T94: execute a lesson check through the PR4 worker runners. The code
// is the learner's current draft; this never writes the draft or console.
// JS/TS use the existing 3s timeout and TS strip semantics; Python reuses the
// cached Pyodide worker (run then check does not load it twice) and the 5s
// post-load timeout. Any crash/timeout is a failed check even when earlier
// lines happened to match (S1).

export type CheckLanguage = 'javascript' | 'typescript' | 'python';

export async function runLessonCheck(
    code: string,
    language: CheckLanguage,
    check: CheckSpec,
    options: { onLoading?: () => void } = {},
): Promise<CheckResult> {
    const result =
        language === 'python'
            ? await runPython(code, { stdinLines: check.stdin ?? [], onLoading: options.onLoading })
            : await run(code, {
                  language,
                  stdinLines: check.stdin ?? [],
              });

    const lines = result.lines.map(line => line.text);
    if (result.error) lines.push(`${result.error.name}: ${result.error.message}`);
    if (result.timedOut) lines.push(CHECK_COPY.timeout);
    if (result.loadTimedOut) lines.push(CHECK_COPY.pythonLoadTimeout);
    const comparison = compareStdout(lines.join('\n'), check);
    const unfinished = Boolean(result.error || result.timedOut || result.loadTimedOut);
    return unfinished ? { ...comparison, pass: false } : comparison;
}
