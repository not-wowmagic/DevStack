import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const distDir = 'dist';
const assetsDir = join(distDir, 'assets');
const budgetMode = process.argv.includes('--budget');

// PR5/T57 HARD budget gate (§3): INITIAL JS <=120kB gzip, CSS <=20kB gzip,
// where "initial" means assets referenced by dist/index.html (entry script +
// stylesheet). Lazy chunks (workers, editor, per-language data) are reported
// in the table but never counted toward the initial budgets.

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
    const html = existsSync(htmlPath) ? readFileSync(htmlPath, 'utf8') : '';
    const initialNames = new Set(
        [...html.matchAll(/(?:src|href)="\/assets\/([^"]+)"/g)].map(m => `assets/${m[1]}`),
    );
    const initial = files.filter(f => initialNames.has(f.name));
    console.log(`initial assets (${initial.length}): ${initial.map(f => f.name).join(', ')}`);
    const budgets = [
        { label: 'initial js gzip', limit: 120_000, match: n => n.endsWith('.js') },
        { label: 'initial css gzip', limit: 20_000, match: n => n.endsWith('.css') },
    ];
    // Fail closed (S2): a missed JS or CSS ref must not vacuously pass at 0.
    const hasJs = initial.some(f => f.name.endsWith('.js'));
    const hasCss = initial.some(f => f.name.endsWith('.css'));
    let failed = !hasJs || !hasCss;
    if (!hasJs)
        console.log('budget FAIL initial js gzip: no initial JS asset matched in index.html');
    if (!hasCss)
        console.log('budget FAIL initial css gzip: no initial CSS asset matched in index.html');
    for (const budget of budgets) {
        const actual = initial
            .filter(f => budget.match(f.name))
            .reduce((sum, f) => sum + f.gzip, 0);
        const ok = actual <= budget.limit;
        if (!ok) failed = true;
        console.log(`budget ${ok ? 'PASS' : 'FAIL'} ${budget.label}: ${actual} <= ${budget.limit}`);
    }
    process.exit(failed ? 1 : 0);
}
