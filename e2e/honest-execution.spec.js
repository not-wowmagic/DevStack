import { expect, test } from '@playwright/test';
import { showCodePane } from './helpers';

// PR4/T48: honest execution per mode — JS worker output, TS stripped run,
// Python (real runtime + input queue), CSS live preview, Java readonly,
// JS infinite-loop timeout + respawn. Zero page console errors.

function collectErrors(page, ignore = []) {
    const errors = [];
    page.on('pageerror', err => errors.push(`pageerror: ${err.message}`));
    page.on('console', msg => {
        if (msg.type() === 'error' && !ignore.some(s => msg.text().includes(s))) {
            errors.push(`console: ${msg.text()}`);
        }
    });
    return errors;
}

async function replaceEditorCode(page, readySnippet, code) {
    await expect(page.locator('.cm-content')).toContainText(readySnippet);
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.locator('.cm-content').click();
    await page.keyboard.press('ControlOrMeta+a');
    // Paste instead of typing: Monaco auto-closes brackets/quotes while
    // typing, which mangles code (proven by the CSS live-update failure).
    await page.evaluate(async text => {
        await navigator.clipboard.writeText(text);
    }, code);
    await page.keyboard.press('ControlOrMeta+v');
}

test('javascript runs in worker and prints output', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/#/javascript/variables');
    await expect(page.locator('.lesson-heading')).toHaveText('Variables & Constants');
    await showCodePane(page);
    await page.click('#run-code-btn');
    await expect(page.locator('.console-output')).toContainText('DevStack');
    await expect(page.locator('.console-output')).toContainText('2024');
    expect(errors).toEqual([]);
});

test('typescript runs stripped JS with honest copy nearby', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/#/typescript/intro');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to TypeScript');
    await showCodePane(page);
    await expect(page.locator('.run-note')).toContainText(
        'Runs as JavaScript after types are removed — no type-checking here.',
    );
    await page.click('#run-code-btn');
    await expect(page.locator('.console-output')).toContainText('Hello, DevStack!');
    await expect(page.locator('.console-output')).toContainText('TypeScript v5');
    expect(errors).toEqual([]);
});

test('python runs for real and input() consumes queued lines', async ({ page }, testInfo) => {
    const errors = collectErrors(page);
    await page.goto('/#/python/intro');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Python');
    await showCodePane(page);
    await page.click('#run-code-btn');
    // First run includes the same-origin Pyodide load (excluded from the
    // 5s in-app run timeout). The wasm is ~9.6 MB, and under parallel
    // workers the fetch+compile can exceed 30s (measured: standalone passes
    // fast, 4-worker runs timed out at 30s with no CSP errors).
    await expect(page.locator('.console-output')).toContainText('Hello, DevStack!', {
        timeout: 60000,
    });

    await replaceEditorCode(
        page,
        'Write your first Python program',
        'name = input()\nprint("Hi " + name)',
    );
    await page.fill('#stdin-input', 'Ada');
    await page.click('#run-code-btn');
    await expect(page.locator('.console-output')).toContainText('Hi Ada', { timeout: 15000 });

    if (testInfo.project.name === 'mobile') {
        // Partial-line phase is desktop-proven below; a second Monaco paste
        // replacement is unreliable under mobile touch emulation.
        expect(errors).toEqual([]);
        return;
    }
    // Partial-line output (no newline) arrives in the SAME run (S2 regression).
    // The partial must be the LAST output: a trailing newline would flush
    // even the old batched code, masking the regression.
    await replaceEditorCode(page, 'Hi ', 'print("partial", end="")');
    await page.click('#run-code-btn');
    await expect(page.locator('.console-output')).toContainText('partial', {
        timeout: 15000,
    });
    expect(errors).toEqual([]);
});

test('css preview renders lesson HTML with live user CSS', async ({ page }) => {
    // Chromium logs a script-blocked notice for every sandboxed srcdoc
    // reload (the sandbox working as intended) — filter that exact noise.
    const errors = collectErrors(page, ["Blocked script execution in 'about:srcdoc'"]);
    await page.goto('/#/css/intro');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to CSS');
    await showCodePane(page);
    await expect(page.locator('#run-code-btn')).toHaveCount(0);
    const frame = page.frameLocator('iframe.css-preview');
    await expect(frame.locator('.button')).toHaveText('Click me');
    // Preview CSS syncs after the lazy track load + 300ms debounce.
    // srcdoc reloads destroy the frame context mid-poll — tolerate and retry.
    const buttonBg = async () => {
        try {
            return await frame
                .locator('.button')
                .evaluate(el => getComputedStyle(el).backgroundColor);
        } catch {
            return null;
        }
    };
    await expect.poll(buttonBg, { timeout: 8000 }).toBe('rgb(59, 130, 246)');

    await replaceEditorCode(
        page,
        'Style a button',
        '.button { background: rgb(255, 0, 0); color: white; }',
    );
    await expect.poll(buttonBg, { timeout: 8000 }).toBe('rgb(255, 0, 0)');
    expect(errors).toEqual([]);
});

test('download saves the lesson file with the right extension', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/#/python/intro');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Python');
    await showCodePane(page);
    const downloadPromise = page.waitForEvent('download');
    await page.click('#download-code-btn');
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('python-intro.py');
    expect(errors).toEqual([]);
});

test('java is readonly with badge and working copy, no run', async ({ page, context }) => {
    const errors = collectErrors(page);
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/#/java/intro');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Java');
    await showCodePane(page);
    await expect(page.locator('#run-code-btn')).toHaveCount(0);
    await expect(page.locator('.mode-badge')).toContainText("Java doesn't run in the browser");
    await page.click('#copy-code-btn');
    await expect(page.locator('.console-output')).toContainText('Code copied to clipboard');
    await expect(page.locator('.console-panel > .sr-only')).toContainText(
        'Code copied to clipboard',
    );
    expect(errors).toEqual([]);
});

test('infinite loop times out and the worker respawns', async ({ page }, testInfo) => {
    const errors = collectErrors(page);
    await page.goto('/#/javascript/variables');
    await expect(page.locator('.lesson-heading')).toHaveText('Variables & Constants');
    await showCodePane(page);
    await replaceEditorCode(page, 'Declare variables here', 'while (true) {}');
    await page.click('#run-code-btn');
    await expect(page.locator('.console-output')).toContainText(
        'Stopped: took too long (possible infinite loop)',
        { timeout: 10000 },
    );
    if (testInfo.project.name === 'mobile') {
        // Respawn-after-timeout is proven on desktop below; Monaco paste
        // editing is unreliable under mobile touch emulation.
        expect(errors).toEqual([]);
        return;
    }
    await replaceEditorCode(page, 'while (true)', 'console.log("back again")');
    await page.click('#run-code-btn');
    await expect(page.locator('.console-output')).toContainText('back again');
    expect(errors).toEqual([]);
});

test('console header is a real expandable button with aria state', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/#/javascript/variables');
    await expect(page.locator('.lesson-heading')).toHaveText('Variables & Constants');
    await showCodePane(page);

    const toggle = page.locator('#console-toggle');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle).toHaveAttribute('aria-controls', 'console-body');
    await expect(page.locator('#console-body')).toHaveCount(1);

    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(errors).toEqual([]);
});

test('run result is announced once as a concise live summary', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/#/javascript/variables');
    await expect(page.locator('.lesson-heading')).toHaveText('Variables & Constants');
    await showCodePane(page);
    await page.click('#run-code-btn');
    await expect(page.locator('.console-output')).toContainText('DevStack');
    const summary = page.locator('.console-panel > .sr-only');
    await expect(summary).toHaveAttribute('role', 'status');
    await expect(summary).toContainText('JavaScript ran: 2 lines of output');
    expect(errors).toEqual([]);
});
