import { expect, test } from '@playwright/test';
import { showCodePane } from './helpers';

// PR7/T72: theme toggle drives data-theme, restyles CodeMirror live (no
// reload), persists across reload, follows the system preference when unset,
// and keeps CSP clean (style-src unchanged).

function trackErrors(page) {
    const errors = [];
    page.on('console', msg => {
        if (msg.type() === 'error') errors.push(msg.text());
    });
    return errors;
}

const cmStyle = (page, prop) =>
    page.locator('.cm-editor').evaluate((el, p) => getComputedStyle(el)[p], prop);

test('toggle switches the theme and CodeMirror re-themes without a reload', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/#/javascript/variables');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await showCodePane(page);
    await expect(page.locator('.cm-editor')).toBeVisible();

    const lightBg = await cmStyle(page, 'backgroundColor');
    const lightText = await page.locator('.cm-content').evaluate(el => getComputedStyle(el).color);
    const toggle = page.locator('#theme-toggle');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => cmStyle(page, 'backgroundColor')).not.toBe(lightBg);
    // Syntax colours ride the same --cm-* tokens, so the text colour moves too.
    await expect
        .poll(() => page.locator('.cm-content').evaluate(el => getComputedStyle(el).color))
        .not.toBe(lightText);

    const bodyBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bodyBg).not.toBe('rgb(255, 255, 255)');
    expect(errors).toEqual([]);
});

test('theme choice persists across reload', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');
    await page.locator('#theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.waitForTimeout(700); // persistence debounce
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(errors).toEqual([]);
});

test('system preference decides the theme before any choice is made', async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('#theme-toggle')).toHaveAttribute('aria-pressed', 'true');
    await context.close();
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

test('chrome buttons stay readable on the dark editor header', async ({ page }) => {
    await page.goto('/#/javascript/variables');
    await showCodePane(page);
    await expect(page.locator('#copy-code-btn')).toBeVisible();
    const contrast = await page.locator('#copy-code-btn').evaluate(el => {
        const parse = c =>
            c
                .match(/\d+(\.\d+)?/g)
                .slice(0, 3)
                .map(Number);
        const lum = rgb => {
            const [r, g, b] = rgb
                .map(v => v / 255)
                .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const fg = lum(parse(getComputedStyle(el).color));
        const bg = lum(parse(getComputedStyle(el.closest('.editor-header')).backgroundColor));
        const [hi, lo] = [fg, bg].sort((a, b) => b - a);
        return (hi + 0.05) / (lo + 0.05);
    });
    expect(contrast).toBeGreaterThanOrEqual(4.5);
});
