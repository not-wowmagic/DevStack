import { expect, test } from '@playwright/test';

// PR1/T06 smoke: current behaviour only. Runs on desktop + mobile projects.
// Zero console errors: pageerrors and console.error are collected per test
// and asserted empty at the end of each test (see collectErrors).

function collectErrors(page) {
    const errors = [];
    page.on('pageerror', err => errors.push(`pageerror: ${err.message}`));
    page.on('console', msg => {
        if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
    });
    return errors;
}

test('app loads with title and default lesson heading, no console errors', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await expect(page).toHaveTitle(/DevStack/);
    await expect(page.locator('.logo-text')).toHaveText('DevStack');
    // Default language is Python; first lesson is the intro.
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Python');
    await expect(page.locator('#lang-select')).toHaveValue('python');
    expect(errors).toEqual([]);
});

test('language switch changes the lesson heading', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Python');
    await page.selectOption('#lang-select', 'javascript');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to JavaScript');
    expect(errors).toEqual([]);
});

test('lesson navigation loads the variables lesson', async ({ page }, testInfo) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Python');
    if (testInfo.project.name === 'mobile') {
        // Current CSS hides the sidebar on mobile; Next is the navigation path.
        await page.click('#next-lesson-btn');
    } else {
        await page.click('#lesson-btn-variables');
    }
    await expect(page.locator('.lesson-heading')).toHaveText('Variables');
    expect(errors).toEqual([]);
});
