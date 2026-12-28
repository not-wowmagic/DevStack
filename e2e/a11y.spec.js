import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// PR9/T92: axe-core audit on the key states, both themes, desktop + phone.
// Fails on any critical/serious violation; moderate/minor are printed for the
// report but do not gate. No rule is disabled — a disputed rule needs a
// documented narrow exception in DECISIONS, never a blanket disable.

const STATE = {
    version: 1,
    progress: {},
    code: { 'javascript/intro': 'console.log("wrong")' },
    xp: 0,
    firstPassAwarded: [],
    badges: [],
    streak: { lastActiveDate: null, current: 0, longest: 0 },
    consoleOpen: true,
    lastLesson: { python: 'intro', javascript: 'variables' },
    stepChecks: {},
};

async function seed(page, theme, extra = {}) {
    await page.addInitScript(
        args => window.localStorage.setItem('devstack.v1', JSON.stringify(args)),
        { ...STATE, theme, ...extra },
    );
}

async function scan(page, label) {
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
        violation => violation.impact === 'critical' || violation.impact === 'serious',
    );
    if (results.violations.length > blocking.length) {
        console.log(
            `${label}: non-blocking axe issues: ${results.violations
                .filter(v => !blocking.includes(v))
                .map(v => `${v.id}(${v.impact})`)
                .join(', ')}`,
        );
    }
    expect(
        blocking.map(v => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            targets: v.nodes.map(node => node.target.join(' ')).slice(0, 5),
        })),
        `${label}: critical/serious axe violations`,
    ).toEqual([]);
}

const cases = [
    { name: 'run 1440', width: 1440, height: 900, route: '/#/javascript/variables' },
    {
        name: 'editor 1280',
        width: 1280,
        height: 900,
        route: '/#/javascript/variables',
        state: 'editor-long',
    },
    { name: 'run 390', width: 390, height: 844, route: '/#/javascript/variables' },
    // PR15: a long single code line must not create a scrollable <pre> at the
    // phone width (axe scrollable-region-focusable).
    {
        name: 'interfaces 390',
        width: 390,
        height: 844,
        route: '/#/typescript/interfaces',
    },
    { name: 'css preview 1440', width: 1440, height: 900, route: '/#/css/intro' },
    { name: 'java readonly 1440', width: 1440, height: 900, route: '/#/java/intro' },
    {
        name: 'new lesson 1440',
        width: 1440,
        height: 900,
        route: '/#/python/comprehensions',
    },
    { name: 'drawer 390', width: 390, height: 844, route: '/#/python/intro', state: 'drawer' },
    { name: 'palette 1440', width: 1440, height: 900, route: '/#/python/intro', state: 'palette' },
    { name: 'palette 390', width: 390, height: 844, route: '/#/python/intro', state: 'palette' },
    {
        name: 'check fail 1440',
        width: 1440,
        height: 900,
        route: '/#/javascript/intro',
        state: 'check-fail',
    },
    {
        name: 'check fail 390',
        width: 390,
        height: 844,
        route: '/#/javascript/intro',
        state: 'check-fail',
    },
    {
        name: 'check hints 1440',
        width: 1440,
        height: 900,
        route: '/#/javascript/intro',
        state: 'check-hints',
    },
    {
        name: 'check pass 1440',
        width: 1440,
        height: 900,
        route: '/#/javascript/intro',
        state: 'check-pass',
    },
    {
        name: 'profile 1440',
        width: 1440,
        height: 900,
        route: '/#/javascript/intro',
        state: 'profile',
    },
    {
        name: 'profile 390',
        width: 390,
        height: 844,
        route: '/#/javascript/intro',
        state: 'profile',
    },
];

const PROFILE_SEED = {
    xp: 84,
    firstPassAwarded: ['javascript/intro'],
    badges: ['first-check-pass'],
    manualAwarded: [],
    progress: {
        javascript: { completed: ['intro'], passed: ['intro'], manuallyCompleted: [] },
    },
    streak: { lastActiveDate: '2026-12-13', current: 7, longest: 7 },
};

// A long draft makes the editor scroller genuinely scrollable, so the 1280
// case exercises axe's scrollable-region-focusable rule rather than a short
// document that fits.
const LONG_EDITOR = {
    code: {
        'javascript/variables': Array.from(
            { length: 200 },
            (_, line) => `// filler line ${line + 1}`,
        ).join('\n'),
    },
};

for (const testCase of cases) {
    for (const theme of ['light', 'dark']) {
        test(`axe: ${testCase.name} ${theme}`, async ({ page }) => {
            await page.setViewportSize({ width: testCase.width, height: testCase.height });
            const extra =
                testCase.state === 'profile'
                    ? PROFILE_SEED
                    : testCase.state === 'editor-long'
                      ? LONG_EDITOR
                      : {};
            await seed(page, theme, extra);
            await page.goto(testCase.route);
            await expect(page.locator('.lesson-heading')).toBeVisible();

            if (testCase.state === 'editor-long') {
                const scroller = page.locator('.cm-scroller');
                await scroller.waitFor();
                await expect
                    .poll(() =>
                        scroller
                            .evaluate(el => el.scrollHeight > el.clientHeight)
                            .catch(() => false),
                    )
                    .toBe(true);
            }

            if (testCase.state === 'drawer') {
                await page.click('#menu-toggle');
                await expect(page.locator('#lesson-drawer')).toBeVisible();
            }
            if (testCase.state === 'palette') {
                await page.click(
                    testCase.width < 900 ? '#mobile-search-btn' : '#search-palette-btn',
                );
                await expect(page.locator('#palette-input')).toBeFocused();
                await page.fill('#palette-input', 'variables');
                await expect(page.locator('.palette-option').first()).toBeVisible();
                await expect(page.locator('#palette-input')).toHaveAttribute(
                    'aria-activedescendant',
                    'palette-option-0',
                );
            }
            if (
                testCase.state === 'check-fail' ||
                testCase.state === 'check-hints' ||
                testCase.state === 'check-pass'
            ) {
                await page.click('#check-btn');
                if (testCase.state === 'check-pass') {
                    await page.click('#solution-btn');
                    await page.click('#solution-confirm-btn');
                    await page.click('#use-solution-btn');
                    await expect(page.locator('#check-btn')).toBeEnabled();
                    await page.click('#check-btn');
                    await expect(page.locator('.check-result.pass')).toBeVisible({
                        timeout: 15000,
                    });
                } else {
                    await expect(page.locator('.check-result.fail')).toBeVisible();
                    if (testCase.state === 'check-hints') {
                        await page.click('#hint-btn');
                        await page.click('#hint-btn');
                        await page.click('#solution-btn');
                        await expect(page.locator('.check-confirm-title')).toBeVisible();
                    }
                }
            }

            if (testCase.state === 'profile') {
                if (testCase.width < 900) {
                    await page.click('#menu-toggle');
                    await expect(page.locator('#lesson-drawer')).toBeVisible();
                }
                const panel = page.locator('#profile-panel');
                await expect(panel).toBeVisible();
                await panel.locator('.profile-badges summary').click();
                await expect(panel.locator('.profile-badge.locked').first()).toBeVisible();
            }
            if (testCase.route.includes('/css/')) {
                await expect(page.frameLocator('iframe.css-preview').locator('body')).toBeVisible();
                await page.waitForTimeout(600);
            }

            await scan(page, `${testCase.name} ${theme}`);
        });
    }
}
