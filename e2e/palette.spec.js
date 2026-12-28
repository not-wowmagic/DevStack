import { expect, test } from '@playwright/test';

// PR9/T88/T89: hand-rolled command palette behaviour — cross-track search,
// recents, empty state, listbox keyboard model, Esc/focus restore, and the
// editable-field shortcut rule. axe covers the ARIA shape separately.

const STORAGE = {
    version: 1,
    progress: {},
    code: {},
    xp: 0,
    firstPassAwarded: [],
    badges: [],
    streak: { lastActiveDate: null, current: 0, longest: 0 },
    consoleOpen: true,
    theme: 'light',
    lastLesson: { python: 'intro', javascript: 'variables' },
    stepChecks: {},
};

async function openFresh(page) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(
        state => window.localStorage.setItem('devstack.v1', JSON.stringify(state)),
        STORAGE,
    );
    await page.goto('/#/python/intro');
    await expect(page.locator('.lesson-heading')).toBeVisible();
}

test('palette: recents, cross-track search, arrows and Enter', async ({ page }) => {
    await openFresh(page);
    await page.keyboard.press('Control+K');
    await expect(page.locator('#palette-input')).toBeFocused();
    await expect(page.locator('.palette-count')).toContainText('Recent lessons (2)');
    await expect(page.locator('.palette-option')).toHaveCount(2);

    await page.keyboard.type('arrays');
    await expect(page.locator('.palette-option')).toHaveCount(2);
    await expect(page.locator('.palette-option').first()).toContainText('JavaScript');
    await expect(page.locator('.palette-option').first()).toContainText('Arrays');
    await expect(page.locator('.palette-option').nth(1)).toContainText('TypeScript');
    await expect(page.locator('.palette-option').nth(1)).toContainText('Typed Arrays');
    await page.keyboard.press('Enter');
    await expect(page.locator('.lesson-heading')).toHaveText('Arrays');

    // Cross-track + listbox active option.
    await page.keyboard.press('Control+K');
    await page.fill('#palette-input', 'welcome');
    await expect(page.locator('.palette-option').first()).toBeVisible();
    await expect(page.locator('.palette-option').first()).toContainText('JavaScript');
    const firstSelected = await page
        .locator('.palette-option')
        .first()
        .getAttribute('aria-selected');
    expect(firstSelected).toBe('true');
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#palette-input')).toHaveAttribute(
        'aria-activedescendant',
        'palette-option-1',
    );
    const secondSelected = await page
        .locator('.palette-option')
        .nth(1)
        .getAttribute('aria-selected');
    expect(secondSelected).toBe('true');

    // PR14: Alt+Home/End jump to the first/last option (APG listbox, optional).
    // Plain Home/End stay native so the caret still moves in this text input.
    await page.keyboard.press('Alt+End');
    const lastIndex = (await page.locator('.palette-option').count()) - 1;
    await expect(page.locator('#palette-input')).toHaveAttribute(
        'aria-activedescendant',
        `palette-option-${lastIndex}`,
    );
    await page.keyboard.press('Alt+Home');
    await expect(page.locator('#palette-input')).toHaveAttribute(
        'aria-activedescendant',
        'palette-option-0',
    );
    // Plain Home/End must keep editing the query text and must not move the
    // active list option.
    await page.fill('#palette-input', 'arrays');
    await page.keyboard.press('Home');
    expect(await page.locator('#palette-input').evaluate(el => el.selectionStart)).toBe(0);
    await expect(page.locator('#palette-input')).toHaveAttribute(
        'aria-activedescendant',
        'palette-option-0',
    );
    await page.keyboard.press('End');
    expect(await page.locator('#palette-input').evaluate(el => el.selectionStart)).toBe(6);
    await expect(page.locator('#palette-input')).toHaveAttribute(
        'aria-activedescendant',
        'palette-option-0',
    );
});

test('palette: empty state, result count, Esc restores the trigger', async ({ page }) => {
    await openFresh(page);
    await page.locator('#search-palette-btn').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#palette-input')).toBeFocused();
    await page.fill('#palette-input', 'zzzz-no-match');
    await expect(page.locator('.palette-empty')).toContainText('No lessons match');
    await expect(page.locator('.palette-count')).toContainText('0 results');
    await expect(page.locator('#palette-listbox')).toHaveCount(0);

    // Focus trap: Tab stays inside the dialog.
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    expect(
        await page.evaluate(
            () => !!document.querySelector('.palette')?.contains(document.activeElement),
        ),
    ).toBe(true);

    await page.keyboard.press('Escape');
    await expect(page.locator('#palette-input')).toHaveCount(0);
    await expect(page.locator('#search-palette-btn')).toBeFocused();
});

test('palette: Ctrl/Cmd-K is ignored while typing in inputs and the editor', async ({ page }) => {
    await openFresh(page);
    await page.locator('#global-search').focus();
    await page.keyboard.press('Control+K');
    await expect(page.locator('#palette-input')).toHaveCount(0);
    await expect(page.locator('#global-search')).toBeFocused();

    await page.goto('/#/javascript/variables');
    await expect(page.locator('.cm-content')).toBeVisible();
    await page.locator('.cm-content').click();
    await page.keyboard.press('Control+K');
    await expect(page.locator('#palette-input')).toHaveCount(0);
    await expect(page.locator('.cm-content')).toBeFocused();
});
