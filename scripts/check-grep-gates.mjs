import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

// §6 item 5 grep gates over shipped code (src/, index.html). scripts/ is
// build tooling, not shipped runtime, so prerender.mjs ($eval, jsDelivr
// strip regexes) is out of scope here — see docs/AUDIT.md finding #12.
// Entries pin the exact pre-existing occurrences (line text), not just
// file+gate: any additional hit in those files is a violation (sol-loop S2).
// PR4 deleted the main-thread new Function path and PR5/PR6 removed Monaco,
// its CDN loader and Google Fonts, so the allowlist is now empty: every gate
// expects zero hits over shipped code.
const ALLOWLIST = [];

const GATES = [
    { id: 'new-function', label: 'no new Function(', re: /\bnew\s+Function\s*\(/ },
    { id: 'eval-call', label: 'no eval(', re: /(?<![\w$.])eval\s*\(/ },
    {
        id: 'python-comment-hack',
        label: 'no #->// comment regex hack (PR4 deleted it)',
        // Matches the deleted forms: .replace(/^(\s*)#/, '$1//') and
        // .replace(/(\s+)#/, '$1//') — # in the pattern, '//' in the result.
        re: /\.replace\(.*#.*['"][^'"]*\/\//,
    },
    {
        // PR6/T65: the removed deploy stack must not creep back in.
        id: 'removed-deploy-stack',
        label: 'no puppeteer/chromium/jsdelivr/monaco references',
        re: /puppeteer|chromium|jsdelivr|monaco/i,
    },
    {
        id: 'cdn-url',
        label: 'no new CDN URLs',
        re: /https?:\/\/[^\s"'<>]*(cdn\.|googleapis\.com|gstatic\.com|unpkg\.com|cdnjs\.cloudflare\.com)/,
    },
];

function shippedFiles() {
    // package.json is scanned too: T59 removed puppeteer/chromium from the
    // dependency list, so re-adding them must fail the gate (sol-loop S5).
    // scripts/ stays excluded because this gate file names the patterns.
    const out = ['index.html', 'package.json'];
    const walk = dir => {
        if (!existsSync(dir)) return;
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
            const path = join(dir, entry.name);
            if (entry.isDirectory()) walk(path);
            else if (/\.(tsx?|jsx?|css|html)$/.test(entry.name)) out.push(path);
        }
    };
    walk('src');
    return out.sort();
}

const allowed = (file, gate, text) =>
    ALLOWLIST.find(a => a.file === file && a.gate === gate && a.match.test(text));

let failures = 0;
const files = shippedFiles();
for (const gate of GATES) {
    const hits = [];
    for (const file of files) {
        const rel = relative('.', file).split('\\').join('/');
        const lines = readFileSync(file, 'utf8').split(/\r?\n/);
        lines.forEach((line, i) => {
            if (!gate.re.test(line)) return;
            const allow = allowed(rel, gate.id, line.trim());
            hits.push({ rel, line: i + 1, text: line.trim(), allow });
        });
    }
    const bad = hits.filter(h => !h.allow);
    const ok = bad.length === 0;
    if (!ok) failures += bad.length;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${gate.id} (${gate.label}): ${hits.length} hit(s)`);
    for (const hit of hits) {
        const tag = hit.allow ? `allowed — ${hit.allow.reason}` : 'VIOLATION';
        console.log(`  ${hit.rel}:${hit.line} [${tag}] ${hit.text.slice(0, 120)}`);
    }
}

console.log(
    failures === 0
        ? 'grep gates: all PASS (allowlisted hits are pre-existing, see docs/AUDIT.md)'
        : `grep gates: ${failures} violation(s)`,
);
process.exit(failures === 0 ? 0 : 1);
