import { expect, test } from '@playwright/test';
import { showCodePane } from './helpers';

// PR3/T34: deep links, back/forward, per-track position memory, refresh
// persistence (progress, code draft, theme), search basics.
// Zero console errors asserted like the smoke spec (corrupt-storage warns
// are unit-level only, never seeded here).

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

async function gotoVariables(page) {
    await page.goto('/');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Python');
    const sidebarVisible = await page.locator('#lesson-btn-variables').isVisible();
    if (sidebarVisible) {
        await page.click('#lesson-btn-variables');
    } else {
        await page.click('#next-lesson-btn');
    }
    await expect(page.locator('.lesson-heading')).toHaveText('Variables');
}

async function readPersisted(page) {
    return page.evaluate(() => JSON.parse(window.localStorage.getItem('devstack.v1')));
}

test('deep link loads the correct lesson directly', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/#/javascript/arrays');
    await expect(page.locator('.lesson-heading')).toHaveText('Arrays');
    expect(errors).toEqual([]);
});

test('back and forward navigation moves between lessons', async ({ page }) => {
    const errors = collectErrors(page);
    await gotoVariables(page);
    await page.goBack();
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Python');
    await page.goForward();
    await expect(page.locator('.lesson-heading')).toHaveText('Variables');
    expect(errors).toEqual([]);
});

test('switching language and back preserves per-track position', async ({ page }) => {
    const errors = collectErrors(page);
    await gotoVariables(page);
    await page.selectOption('#lang-select', 'javascript');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to JavaScript');
    await page.selectOption('#lang-select', 'python');
    await expect(page.locator('.lesson-heading')).toHaveText('Variables');
    expect(errors).toEqual([]);
});

test('manual completion survives refresh', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Python');
    await page.click('#manual-complete-btn');
    // Run-mode manual completion is an explicit override (PR10/T101).
    await page.click('#confirm-manual-complete-btn');
    await expect(page.locator('#manual-complete-btn')).toHaveText('Completed');
    await page.waitForTimeout(700); // persistence debounce (~400ms)
    const saved = await readPersisted(page);
    expect(saved.progress.python.manuallyCompleted).toContain('intro');
    await page.reload();
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Python');
    await expect(page.locator('#manual-complete-btn')).toHaveText('Completed');
    expect(errors).toEqual([]);
});

test('code draft survives refresh', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Python');
    await showCodePane(page);
    // Wait for the lazy CodeMirror editor to actually render before typing —
    // keystrokes sent during load are partially lost.
    await expect(page.locator('.cm-content')).toContainText('Write your first Python program');
    await page.locator('.cm-content').click();
    await page.keyboard.type(' # draft-marker-42', { delay: 20 });
    await page.waitForTimeout(700);
    const saved = await readPersisted(page);
    expect(saved.code['python/intro']).toContain('draft-marker-42');
    await page.reload();
    await expect(page.locator('.cm-content')).toContainText('draft-marker-42');
    expect(errors).toEqual([]);
});

test('persisted dark theme is applied on load', async ({ page }) => {
    const errors = collectErrors(page);
    // Seed storage before any page script runs (the realistic flow: theme
    // was persisted by a previous session). Editing storage behind the
    // loaded app's back is not a real flow — its pagehide flush would win.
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
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Python');
    expect(errors).toEqual([]);
});

test('search filters, counts, clears with button and Escape', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Python');
    if (!(await page.locator('#global-search').isVisible())) {
        // Existing <=768px CSS hides the whole search box (and sidebar);
        // search is desktop-only until the PR7 responsive pass.
        await expect(page.locator('.search-box')).toBeHidden();
        expect(errors).toEqual([]);
        return;
    }
    await page.fill('#global-search', 'variables');
    await expect(page.locator('.search-clear')).toBeVisible();
    const sidebarVisible = await page.locator('.sidebar-search-count').isVisible();
    if (sidebarVisible) {
        await expect(page.locator('.sidebar-search-count')).toContainText('1 matching');
        await expect(page.locator('#lesson-btn-variables')).toBeVisible();
    }
    await page.click('.search-clear');
    await expect(page.locator('#global-search')).toHaveValue('');
    await page.fill('#global-search', 'variables');
    await page.keyboard.press('Escape');
    await expect(page.locator('#global-search')).toHaveValue('');
    expect(errors).toEqual([]);
});

test('lesson guidance steps are real persisted checkboxes, per lesson', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/#/javascript/variables');
    await expect(page.locator('.lesson-heading')).toHaveText('Variables & Constants');
    const first = page.locator('.task-check').first();
    await expect(first).not.toBeChecked();
    await first.check();
    await expect(first).toBeChecked();
    await page.waitForTimeout(700);

    const saved = await readPersisted(page);
    expect(saved.stepChecks['javascript/variables']).toContain('0');

    await page.reload();
    await expect(page.locator('.lesson-heading')).toHaveText('Variables & Constants');
    await expect(page.locator('.task-check').first()).toBeChecked();

    // Another lesson has its own tick state.
    await page.goto('/#/javascript/functions');
    await expect(page.locator('.lesson-heading')).toHaveText('Functions');
    await expect(page.locator('.task-check').first()).not.toBeChecked();
    expect(errors).toEqual([]);
});

test('new parity lessons deep-link and render their headings', async ({ page }) => {
    const errors = collectErrors(page, ["Blocked script execution in 'about:srcdoc'"]);
    const routes = [
        ['/#/javascript/conditionals', 'Conditionals'],
        ['/#/python/comprehensions', 'List Comprehensions'],
        ['/#/typescript/generics', 'Generics Intro'],
        ['/#/css/grid', 'CSS Grid'],
        ['/#/java/control-flow', 'Conditionals & Loops'],
    ];
    for (const [route, heading] of routes) {
        await page.goto(route);
        await expect(page.locator('.lesson-heading')).toHaveText(heading);
    }
    expect(errors).toEqual([]);
});
