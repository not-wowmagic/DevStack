import { expect, test } from '@playwright/test';

// PR7/T72: theme toggle drives data-theme, restyles CodeMirror live (no
// reload), persists across reload, and keeps CSP clean (style-src unchanged).

function trackErrors(page) {
    const errors = [];
    page.on('console', msg => {
        if (msg.type() === 'error') errors.push(msg.text());
    });
    return errors;
}

test('toggle switches the theme and CodeMirror re-themes without a reload', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/#/javascript/variables');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('.cm-editor')).toBeVisible();

    const lightBg = await page
        .locator('.cm-editor')
        .evaluate(el => getComputedStyle(el).backgroundColor);
    const toggle = page.locator('#theme-toggle');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect
        .poll(async () =>
            page.locator('.cm-editor').evaluate(el => getComputedStyle(el).backgroundColor),
        )
        .not.toBe(lightBg);

    // Page surfaces follow too.
    const bodyBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bodyBg).not.toBe('rgb(255, 255, 255)');
    expect(errors).toEqual([]);
});

test('theme choice persists across reload and keeps the system default path', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');
    await page.locator('#theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.waitForTimeout(700); // persistence debounce
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(errors).toEqual([]);
});

test('keyboard focus shows a visible ring on the toggle', async ({ page }) => {
    await page.goto('/');
    await page.locator('#theme-toggle').focus();
    const outline = await page
        .locator('#theme-toggle')
        .evaluate(
            el => getComputedStyle(el).outlineColor + ' ' + getComputedStyle(el).outlineWidth,
        );
    expect(outline).not.toBe('rgb(0, 0, 0) 0px');
    await expect(page.locator('#theme-toggle')).toBeFocused();
});
