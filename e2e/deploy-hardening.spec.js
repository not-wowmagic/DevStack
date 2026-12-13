import { expect, test } from '@playwright/test';
import { showCodePane } from './helpers';

// PR6/T63+T66: the whole suite now runs behind the vercel.json header set.
// This spec asserts the headers themselves, that no CSP violation fires, and
// that the no-JS static content is readable without JavaScript.

const EXPECTED_CSP =
    "default-src 'self'; script-src 'self' blob: 'wasm-unsafe-eval'; " +
    "style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; " +
    "connect-src 'self'; worker-src 'self' blob:; frame-src 'self'; " +
    "object-src 'none'; base-uri 'self'; frame-ancestors 'none'";

function trackViolations(page) {
    const violations = [];
    page.on('console', msg => {
        if (msg.type() === 'error' && /Content Security Policy/i.test(msg.text())) {
            violations.push(msg.text());
        }
    });
    return violations;
}

test('security headers are served with the exact CSP', async ({ page, request }) => {
    const response = await request.get('/');
    expect(response.status()).toBe(200);
    const headers = response.headers();
    expect(headers['content-security-policy']).toBe(EXPECTED_CSP);
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy']).toBe('camera=(), microphone=(), geolocation=()');
    // Scripts stay locked down: no inline/eval script permission at all.
    // 'unsafe-inline' appears only in style-src (see ADR: CM + srcdoc styles).
    const policy = headers['content-security-policy'];
    // wasm-unsafe-eval permits WebAssembly compilation only (Pyodide), never
    // JS eval: the bare 'unsafe-eval' TOKEN must stay absent (substring check
    // would also match 'wasm-unsafe-eval').
    const scriptDirective = /script-src([^;]*)/.exec(policy)?.[1] ?? '';
    const tokens = scriptDirective.split(/\s+/).filter(Boolean);
    expect(tokens).not.toContain("'unsafe-eval'");
    expect(tokens).not.toContain("'unsafe-inline'");
    expect(tokens).toContain("'wasm-unsafe-eval'");
    await page.goto('/');
    expect(await page.title()).toContain('DevStack');
});

test('hashed assets are cached immutably', async ({ request }) => {
    const html = await (await request.get('/')).text();
    const assetPath = /src="(\/assets\/[^"]+\.js)"/.exec(html)?.[1];
    expect(assetPath).toBeTruthy();
    const response = await request.get(assetPath);
    expect(response.headers()['cache-control']).toBe('public, max-age=31536000, immutable');
});

test('app is fully interactive under the CSP with zero violations', async ({ page }) => {
    const violations = trackViolations(page);
    await page.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', event => {
            (window.__cspViolations ??= []).push(`${event.violatedDirective} ${event.blockedURI}`);
        });
    });
    await page.goto('/#/javascript/variables');
    await expect(page.locator('.lesson-heading')).toHaveText('Variables & Constants');
    await showCodePane(page);
    await expect(page.locator('.cm-content')).toBeVisible();
    await page.click('#run-code-btn');
    await expect(page.locator('.console-output')).toContainText('DevStack');
    expect(await page.evaluate(() => window.__cspViolations ?? [])).toEqual([]);
    expect(violations).toEqual([]);
});

test('no-JS visitors get the static course summary, not a blank page', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    const fallback = page.locator('#static-fallback');
    await expect(fallback).toBeVisible();
    await expect(fallback.locator('h1')).toContainText('Learn Python, JavaScript');
    await expect(fallback).toContainText('Python, 12 lessons');
    await expect(fallback).toContainText('JavaScript, 10 lessons');
    await expect(fallback).toContainText('TypeScript, 6 lessons');
    await expect(fallback).toContainText('Java, 3 lessons');
    await expect(fallback).toContainText('CSS, 6 lessons');
    await expect(fallback).toContainText('localStorage');
    // The React root stays empty without JavaScript; the static block is the page.
    expect(await page.locator('#root').innerHTML()).toBe('');
    await context.close();
});

test('static summary is hidden from assistive tech once the app mounts', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Python');
    await expect(page.locator('html')).toHaveAttribute('data-app-ready', 'true');
    await expect(page.locator('#static-fallback')).toBeHidden();
});

test('theme pre-paint still applies before first paint', async ({ page }) => {
    await page.addInitScript(() => {
        window.localStorage.setItem(
            'devstack.v1',
            JSON.stringify({
                version: 1,
                progress: {},
                code: {},
                xp: 0,
                firstPassAwarded: [],
                badges: [],
                streak: { lastActiveDate: null, current: 0, longest: 0 },
                theme: 'dark',
                consoleOpen: true,
                lastLesson: {},
            }),
        );
    });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
