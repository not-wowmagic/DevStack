import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { brotliCompressSync, gzipSync, constants as zlibConstants } from 'node:zlib';
import { parseJsonHeaders } from './vercel-headers.mjs';

// PR6/T63: serve dist/ with the header set from vercel.json so CSP and cache
// behaviour are verifiable locally (vercel CLI not available here). Used as
// the Playwright webServer, so e2e/deploy-hardening.spec.js and every other
// spec run behind these headers. This emulates the plain-`source` subset of
// Vercel's rules that this repo uses (see vercel-headers.mjs); `has`/`missing`
// conditions are not supported and would need the matcher extended.
const dist = resolve('dist');
const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.wasm': 'application/wasm',
    '.zip': 'application/zip',
    '.map': 'application/json',
    '.txt': 'text/plain; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
};

export function startServer(port = 0) {
    const server = createServer((request, response) => {
        const url = new URL(request.url, 'http://127.0.0.1');
        let pathname = decodeURIComponent(url.pathname);
        let filePath = resolve(join(dist, pathname));
        if (!filePath.startsWith(dist)) {
            response.writeHead(403).end('Forbidden');
            return;
        }
        if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
            filePath = existsSync(join(filePath, 'index.html'))
                ? join(filePath, 'index.html')
                : join(dist, 'index.html');
        }
        const headers = parseJsonHeaders(config, pathname);
        const body = readFileSync(filePath);
        const type = mime[extname(filePath).toLowerCase()] ?? 'application/octet-stream';
        const compressible =
            body.length > 1024 && /^(text\/|application\/(json|javascript|xml))|svg/.test(type);
        const acceptEncoding = request.headers['accept-encoding'] ?? '';
        let payload = body;
        let contentEncoding = '';
        if (compressible && /\bbr\b/.test(acceptEncoding)) {
            payload = brotliCompressSync(body, {
                params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 5 },
            });
            contentEncoding = 'br';
        } else if (compressible && /\bgzip\b/.test(acceptEncoding)) {
            payload = gzipSync(body);
            contentEncoding = 'gzip';
        }
        response.writeHead(200, {
            ...headers,
            'Content-Type': type,
            ...(contentEncoding
                ? { 'Content-Encoding': contentEncoding, Vary: 'Accept-Encoding' }
                : {}),
        });
        response.end(payload);
    });
    return new Promise(resolvePort => {
        server.listen(port, '127.0.0.1', () => resolvePort(server));
    });
}

if (process.argv[1] && process.argv[1].endsWith('preview-headers.mjs')) {
    const server = await startServer(Number(process.env.PORT ?? 4173));
    console.log(`preview-headers: serving dist on http://127.0.0.1:${server.address().port}`);
}
