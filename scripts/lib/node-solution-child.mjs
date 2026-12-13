import { transform } from 'sucrase';
import { serializeValue } from '../../src/lib/runner/serialize.ts';

// PR10/T96: child-process solution runner. Reads one JSON request from stdin
// and mirrors the PR4 worker: ES module import, console serialized with the
// same serializeValue, input() from a stdin queue, optional sucrase strip.

const chunks = [];
for await (const chunk of process.stdin) chunks.push(chunk);
const { code, stripTypes, stdinLines } = JSON.parse(Buffer.concat(chunks).toString('utf8'));

const lines = [];
const queue = [...stdinLines];
globalThis.console = {
    log: (...args) => lines.push(args.map(serializeValue).join(' ')),
    warn: (...args) => lines.push(args.map(serializeValue).join(' ')),
    error: (...args) => lines.push(args.map(serializeValue).join(' ')),
};
globalThis.input = () => {
    const line = queue.shift();
    if (line === undefined) throw new Error('EOF: input() called with no more input lines');
    return line;
};

let error = null;
try {
    const js = stripTypes ? transform(code, { transforms: ['typescript'] }).code : code;
    const url = `data:text/javascript;base64,${Buffer.from(js).toString('base64')}`;
    await import(url);
} catch (err) {
    error = `${err?.name ?? 'Error'}: ${err?.message ?? String(err)}`;
}

process.stdout.write(JSON.stringify({ lines, error }), () => process.exit(0));
