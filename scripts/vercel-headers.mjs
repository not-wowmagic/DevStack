// PR6/T63: evaluate vercel.json header rules against a pathname so the local
// preview server applies the same set the platform would. Supports the plain
// `source` patterns this repo uses: /assets/(.*), /pyodide/(.*), /(.*) and
// literal paths. Every matching rule applies; later keys win.
function patternFor(source) {
    // Split on the (.*) wildcard FIRST, escape each literal segment, then
    // rejoin with a greedy wildcard (escaping before splitting would turn
    // (.*) into a literal match and no rule would ever apply).
    return new RegExp(
        `^${source
            .split('(.*)')
            .map(part => part.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/:[A-Za-z_]+/g, '[^/]+'))
            .join('.*')}$`,
    );
}

export function parseJsonHeaders(config, pathname) {
    const headers = {};
    for (const rule of config.headers ?? []) {
        if (!patternFor(rule.source).test(pathname)) continue;
        for (const header of rule.headers ?? []) {
            headers[header.key] = header.value;
        }
    }
    return headers;
}
