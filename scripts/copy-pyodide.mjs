import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// PR4/T41: copy Pyodide runtime assets same-origin into public/pyodide/
// (gitignored, regenerated on postinstall). Vite copies public/ to dist/
// verbatim, so <origin>/pyodide/ serves unhashed filenames the loader needs.
// No CDN fallback exists anywhere in the app code.
const src = 'node_modules/pyodide';
const dest = 'public/pyodide';

if (!existsSync(src)) {
    console.warn('copy-pyodide: node_modules/pyodide not found — Python runtime unavailable');
    process.exit(0);
}

mkdirSync(dest, { recursive: true });
const copied = [];
for (const file of readdirSync(src)) {
    if (/\.(mjs|wasm|zip|json)$/.test(file) && !file.endsWith('.map')) {
        copyFileSync(join(src, file), join(dest, file));
        copied.push(file);
    }
}
console.log(`copy-pyodide: copied ${copied.length} files to ${dest} (${copied.join(', ')})`);
