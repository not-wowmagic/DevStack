import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const distDir = 'dist';
const assetsDir = join(distDir, 'assets');
const budgetMode = process.argv.includes('--budget');

// PR1 baseline (docs/AUDIT.md): JS gzip 60,057 B, CSS gzip 2,677 B, HTML gzip 511 B.
// Report-only in PR1; --budget enforces from PR5. Budgets below sit +8% (JS),
// +31% (CSS) and +11% (total incl. HTML) over baseline — tighten at PR5.
const BUDGETS = [
    { label: 'js gzip', match: n => n.endsWith('.js'), limit: 65_000 },
    { label: 'css gzip', match: n => n.endsWith('.css'), limit: 3_500 },
    { label: 'total gzip', match: () => true, limit: 70_000 },
];

if (!existsSync(assetsDir)) {
    console.error(`check-bundle: ${assetsDir} missing — run "npm run build" first`);
    process.exit(1);
}

const files = [];
for (const name of readdirSync(assetsDir)) {
    const path = join(assetsDir, name);
    const body = readFileSync(path);
    files.push({ name: `assets/${name}`, bytes: body.length, gzip: gzipSync(body).length });
}
const htmlPath = join(distDir, 'index.html');
if (existsSync(htmlPath)) {
    const body = readFileSync(htmlPath);
    files.push({ name: 'index.html', bytes: body.length, gzip: gzipSync(body).length });
}
files.sort((a, b) => b.gzip - a.gzip);

console.log('Bundle report (gzip):');
console.log(`  ${'file'.padEnd(40)} ${'bytes'.padStart(10)} ${'gzip'.padStart(10)}`);
let totalGzip = 0;
for (const f of files) {
    totalGzip += f.gzip;
    console.log(
        `  ${f.name.padEnd(40)} ${String(f.bytes).padStart(10)} ${String(f.gzip).padStart(10)}`,
    );
}
console.log(`  ${'TOTAL'.padEnd(40)} ${''.padStart(10)} ${String(totalGzip).padStart(10)}`);

if (budgetMode) {
    let failed = false;
    for (const budget of BUDGETS) {
        const actual = files.filter(f => budget.match(f.name)).reduce((sum, f) => sum + f.gzip, 0);
        const ok = actual <= budget.limit;
        if (!ok) failed = true;
        console.log(`budget ${ok ? 'PASS' : 'FAIL'} ${budget.label}: ${actual} <= ${budget.limit}`);
    }
    process.exit(failed ? 1 : 0);
}
