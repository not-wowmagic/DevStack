import { spawnSync } from 'node:child_process';

// Local CI runner (CD1): same step order as GitHub Actions.
//   typecheck -> lint -> test -> audit -> validate:curriculum -> build -> check-bundle report -> grep gates -> Playwright (full only)
// --fast skips Playwright (used by the pre-push hook).
const fast = process.argv.includes('--fast');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const steps = [
    { name: 'typecheck', cmd: [npm, 'run', 'typecheck'] },
    { name: 'lint', cmd: [npm, 'run', 'lint'] },
    { name: 'test', cmd: [npm, 'run', 'test'] },
    { name: 'npm audit (required)', cmd: [npm, 'audit'] },
    { name: 'validate:curriculum', cmd: [npm, 'run', 'validate:curriculum'] },
    {
        name: 'verify:lesson-checks (real JS/TS/Python)',
        cmd: [npm, 'run', 'verify:lesson-checks'],
    },
    { name: 'build', cmd: [npm, 'run', 'build'] },
    {
        name: 'check-bundle (--budget HARD gate)',
        cmd: [npm, 'run', 'check-bundle', '--', '--budget'],
    },
    { name: 'grep gates', cmd: [npm, 'run', 'check-grep-gates'] },
    { name: 'colour tokens (no raw hex outside tokens)', cmd: [npm, 'run', 'check-color-tokens'] },
    ...(fast
        ? []
        : [
              {
                  name: 'playwright smoke + axe (desktop+mobile)',
                  cmd: [npm, 'run', 'test:e2e'],
              },
          ]),
];

console.log(`ci:local${fast ? ' --fast' : ''} — steps: ${steps.map(s => s.name).join(' -> ')}`);
if (fast) console.log('note: Playwright smoke SKIPPED (--fast)');

let failed = 0;
for (const step of steps) {
    console.log(`\n=== ${step.name} ===`);
    // shell:true + fixed internal step strings: spawning npm.cmd directly
    // throws EINVAL on Windows under current Node (CVE-2024-27980 mitigation).
    const result = spawnSync(step.cmd.join(' '), { stdio: 'inherit', shell: true });
    const ok = result.status === 0;
    if (!ok) failed++;
    console.log(
        `${ok ? 'PASS' : 'FAIL'} ${step.name}${ok ? '' : ` (exit ${result.status ?? result.error})`}`,
    );
}

console.log(`\nci:local summary: ${steps.length - failed}/${steps.length} passed`);
process.exit(failed === 0 ? 0 : 1);
