import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// PR7/T68: colour literals belong to tokens.css and themes.css only.
// Scope: application styling (src/styles/*.css and every .ts/.tsx under src/).
// Excluded: src/data/** (lesson bodies are the student's own CSS samples, not
// app styling) and the two token files.
//
// Allowlist entries are exact line matches with a reason; anything else fails.

const ALLOWLIST = [
    {
        file: 'index.html',
        match: /<meta name="theme-color" content="#3b82f6" \/>/,
        reason: 'browser UI tint for the default light theme; not a stylesheet value (ADR PR7)',
    },
];

// Hex plus functional colour notation: `rgb()`/`hsl()` literals are raw colour
// too, and would otherwise slip past a hex-only check (sol-loop S7).
// `color-mix(in srgb, var(--x) …)` contains no literal and stays allowed.
const HEX = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/;

function walk(dir, out = []) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) {
            if (entry.name === 'data') continue;
            walk(path, out);
        } else if (/\.(css|ts|tsx|html)$/.test(entry.name)) {
            out.push(path.split('\\').join('/'));
        }
    }
    return out;
}

const files = [...walk('src'), 'index.html'].filter(
    file => !file.endsWith('styles/tokens.css') && !file.endsWith('styles/themes.css'),
);

let failures = 0;
let checked = 0;
for (const file of files) {
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, index) => {
        if (!HEX.test(line)) return;
        checked += 1;
        const allowed = ALLOWLIST.some(a => a.file === file && a.match.test(line));
        if (allowed) {
            console.log(`ALLOWED ${file}:${index + 1} ${line.trim().slice(0, 100)}`);
        } else {
            failures += 1;
            console.log(
                `FAIL ${file}:${index + 1} raw colour outside tokens: ${line.trim().slice(0, 100)}`,
            );
        }
    });
}

console.log(
    failures === 0
        ? `colour tokens: PASS (${files.length} files, ${checked} allowlisted literal(s))`
        : `colour tokens: FAIL (${failures} literal(s) outside tokens.css/themes.css)`,
);
process.exit(failures === 0 ? 0 : 1);
