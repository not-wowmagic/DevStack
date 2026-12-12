import { spawnSync } from 'node:child_process';

// Local CI runner (CD1): same step order as GitHub Actions in PR1.
//   lint -> test -> build -> check-bundle report -> grep gates -> Playwright (full only)
// --fast skips Playwright (used by the pre-push hook).
// No typecheck until PR2: lint is the substitute (stated here and in PR body).
const fast = process.argv.includes('--fast');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const steps = [
    { name: 'lint', cmd: [npm, 'run', 'lint'] },
    { name: 'test', cmd: [npm, 'run', 'test'] },
    { name: 'build', cmd: [npm, 'run', 'build'] },
    { name: 'check-bundle (report-only in PR1)', cmd: [npm, 'run', 'check-bundle'] },
    { name: 'grep gates', cmd: [npm, 'run', 'check-grep-gates'] },
    ...(fast ? [] : [{ name: 'playwright smoke (desktop+mobile)', cmd: [npm, 'run', 'test:e2e'] }]),
];

console.log(`ci:local${fast ? ' --fast' : ''} — steps: ${steps.map(s => s.name).join(' -> ')}`);
console.log('note: no typecheck until PR2, lint-only substitute');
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
