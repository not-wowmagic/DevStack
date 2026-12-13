import { describe, expect, it } from 'vitest';
import { languages, loadLessons } from '../src/data/index';
import { compareStdout } from '../src/lib/checks/compare';
import { runNodeSolution } from '../scripts/lib/node-executor.mjs';

// PR10/T96: every JavaScript/TypeScript solution is executed for real (ES
// module import, same sucrase TS strip) and must pass its own check; an
// unrelated program must fail. Python runs in scripts/verify-lesson-checks.mjs
// with real Pyodide (the Node harness cannot share Pyodide's worker).

const runnableTracks = languages.filter(lang => lang.mode === 'run' && lang.id !== 'python');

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
};

const cases = [];
for (const lang of runnableTracks) {
    for (const lesson of await loadLessons(lang.id)) {
        cases.push({ lang, lesson });
    }
}

describe('runnable JavaScript/TypeScript solution checks', () => {
    it('feeds stdin lines to input() in the harness', async () => {
        const run = await runNodeSolution('console.log(input())', { stdinLines: ['Ada'] });
        expect(run.lines).toEqual(['Ada']);
    });

    for (const { lang, lesson } of cases) {
        it(`${lang.id}/${lesson.id}: solution passes, unrelated code fails`, async () => {
            const stripTypes = lang.id === 'typescript';
            const solution = await runNodeSolution(lesson.solution, {
                stripTypes,
                stdinLines: lesson.check.stdin ?? [],
            });
            expect(solution.error).toBeNull();
            const pass = compareStdout(solution.lines.join('\n'), lesson.check);
            expect(pass, `${lang.id}/${lesson.id} solution`).toMatchObject({ pass: true });

            const example = await runNodeSolution(lesson.content.example, {
                stripTypes,
                stdinLines: lesson.check.stdin ?? [],
            });
            expect(
                compareStdout(example.lines.join('\n'), lesson.check).pass,
                `${lang.id}/${lesson.id} example`,
            ).toBe(true);

            const wrong = await runNodeSolution('console.log("unrelated output")', {
                stripTypes,
            });
            const fail = compareStdout(wrong.lines.join('\n'), lesson.check);
            expect(fail.pass, `${lang.id}/${lesson.id} wrong variant`).toBe(false);

            const nearMiss = NEAR_MISS[`${lang.id}/${lesson.id}`];
            if (nearMiss) {
                const near = await runNodeSolution(nearMiss, { stripTypes });
                expect(
                    compareStdout(near.lines.join('\n'), lesson.check).pass,
                    `${lang.id}/${lesson.id} near-miss`,
                ).toBe(false);
            }
        });
    }
});
