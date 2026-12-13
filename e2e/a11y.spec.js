import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// PR9/T92: axe-core audit on the key states, both themes, desktop + phone.
// Fails on any critical/serious violation; moderate/minor are printed for the
// report but do not gate. No rule is disabled — a disputed rule needs a
// documented narrow exception in DECISIONS, never a blanket disable.

const STATE = {
    version: 1,
    progress: {},
    code: {},
    xp: 0,
    firstPassAwarded: [],
    badges: [],
    streak: { lastActiveDate: null, current: 0, longest: 0 },
    consoleOpen: true,
    lastLesson: { python: 'intro', javascript: 'variables' },
    stepChecks: {},
};

async function seed(page, theme) {
    await page.addInitScript(
        args => window.localStorage.setItem('devstack.v1', JSON.stringify(args)),
        { ...STATE, theme },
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
    { name: 'run 390', width: 390, height: 844, route: '/#/javascript/variables' },
    { name: 'css preview 1440', width: 1440, height: 900, route: '/#/css/intro' },
    { name: 'java readonly 1440', width: 1440, height: 900, route: '/#/java/intro' },
    { name: 'drawer 390', width: 390, height: 844, route: '/#/python/intro', state: 'drawer' },
    { name: 'palette 1440', width: 1440, height: 900, route: '/#/python/intro', state: 'palette' },
    { name: 'palette 390', width: 390, height: 844, route: '/#/python/intro', state: 'palette' },
];

for (const testCase of cases) {
    for (const theme of ['light', 'dark']) {
        test(`axe: ${testCase.name} ${theme}`, async ({ page }) => {
            await page.setViewportSize({ width: testCase.width, height: testCase.height });
            await seed(page, theme);
            await page.goto(testCase.route);
            await expect(page.locator('.lesson-heading')).toBeVisible();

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

            await scan(page, `${testCase.name} ${theme}`);
        });
    }
}
