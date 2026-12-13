import { expect, test } from '@playwright/test';
import { collectErrors } from './helpers';

// PR9/T93: keyboard-only path. No mouse anywhere. Asserts the skip link,
// top-nav order, palette open/jump/focus return, editor run, drawer path on a
// phone, focus visibility at key stops, and that focus never falls to <body>.

const focus = page =>
    page.evaluate(() => {
        const el = document.activeElement;
        return {
            id: el?.id ?? '',
            tag: el?.tagName ?? '',
            cls: typeof el?.className === 'string' ? el.className : '',
            isBody: el === document.body,
        };
    });

async function tabUntil(page, matches, max = 40, shift = false) {
    for (let i = 0; i < max; i++) {
        await page.keyboard.press(shift ? 'Shift+Tab' : 'Tab');
        const info = await focus(page);
        expect(info.isBody, `focus fell to <body> after ${i + 1} tabs`).toBe(false);
        if (matches(info)) return info;
    }
    throw new Error(`focus target not reached after ${max} key presses`);
}

async function expectVisibleFocus(page, selector) {
    const style = await page.locator(selector).evaluate(el => {
        const cs = getComputedStyle(el);
        return { width: cs.outlineWidth, style: cs.outlineStyle, transform: cs.transform };
    });
    expect(style.style, `${selector} outline style`).not.toBe('none');
    expect(style.width, `${selector} outline width`).not.toBe('0px');
    return style;
}

test('desktop: skip link, tab order, palette jump, editor run, focus return', async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/#/python/intro');
    await expect(page.locator('.lesson-heading')).toBeVisible();

    // 1. Skip link is first, visible on focus, and moves focus to main.
    await page.keyboard.press('Tab');
    await expect(page.locator('#skip-link')).toBeFocused();
    await expect
        .poll(() => page.locator('#skip-link').evaluate(el => getComputedStyle(el).transform), {
            timeout: 3000,
        })
        .toBe('none');
    const skip = await page.locator('#skip-link').evaluate(el => {
        const box = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return { h: box.height, transform: cs.transform, outline: cs.outlineStyle };
    });
    expect(skip.h).toBeGreaterThan(10);
    expect(skip.transform).toBe('none');
    await page.keyboard.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();

    // 2. From the top, Tab reaches the search field and the real palette button.
    await page.reload();
    await expect(page.locator('.lesson-heading')).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(page.locator('#skip-link')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#global-search')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#search-palette-btn')).toBeFocused();
    await expectVisibleFocus(page, '#search-palette-btn');

    // 3. Palette opens from the keyboard, searches cross-track, restores focus.
    await page.keyboard.press('Enter');
    await expect(page.locator('#palette-input')).toBeFocused();
    await page.keyboard.type('variables');
    await expect(page.locator('.palette-option').first()).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.locator('.lesson-heading')).toHaveText('Variables & Constants');
    await expect(page.locator('#search-palette-btn')).toBeFocused();

    // 4. Tab all the way into CodeMirror without falling to <body>.
    await tabUntil(page, info => info.cls.includes('cm-content') || info.cls.includes('cm-line'));
    await expect(page.locator('.cm-content')).toBeFocused();

    // 5. Ctrl+Enter runs without a mouse; the console shows output.
    await page.keyboard.press('Control+Enter');
    await expect(page.locator('.console-output')).toContainText('DevStack', { timeout: 15000 });

    // 6. Ctrl+K inside the editor is ignored (editable-field rule).
    await page.keyboard.press('Control+K');
    await expect(page.locator('#palette-input')).toHaveCount(0);
    await expect(page.locator('.cm-content')).toBeFocused();

    // 7. Escape leaves the editor (no keyboard trap), then Shift+Tab reaches
    //    a stable top-nav invoker: open the palette and jump to another lesson;
    //    focus returns to that invoker.
    await page.keyboard.press('Escape');
    const afterEscape = await focus(page);
    expect(afterEscape.isBody).toBe(false);
    expect(['run-code-btn', 'console-toggle']).toContain(afterEscape.id);
    await tabUntil(page, info => info.id === 'search-palette-btn', 40, true);
    await page.keyboard.press('Control+K');
    await expect(page.locator('#palette-input')).toBeFocused();
    await page.keyboard.type('functions');
    await expect(page.locator('.palette-option').first()).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await expect(page.locator('.lesson-heading')).toHaveText('Functions');
    await expect(page.locator('#search-palette-btn')).toBeFocused();
    expect(errors).toEqual([]);
});

test('Escape from preview-mode editor lands on a real control, not body', async ({ page }) => {
    // Sandboxed srcdoc logs a blocked-script notice by design; filter that.
    const errors = collectErrors(page, ["Blocked script execution in 'about:srcdoc'"]);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/#/css/intro');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to CSS');
    await page.locator('.cm-content').focus();
    await page.keyboard.press('Escape');
    const info = await focus(page);
    expect(info.isBody).toBe(false);
    // Preview has no Run button; the console toggle is the enabled target.
    expect(info.id).toBe('console-toggle');
    expect(errors).toEqual([]);
});

test('phone: drawer by keyboard, tabs, editor run, palette and focus return', async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/#/python/intro');
    await expect(page.locator('.lesson-heading')).toBeVisible();

    await page.keyboard.press('Tab');
    await expect(page.locator('#skip-link')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();

    await page.reload();
    await expect(page.locator('.lesson-heading')).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(page.locator('#skip-link')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#menu-toggle')).toBeFocused();

    // Drawer: Enter opens, focus starts on Close, then search and lesson rows.
    await page.keyboard.press('Enter');
    await expect(page.locator('#lesson-drawer')).toBeVisible();
    await expect(page.locator('#drawer-close')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#drawer-search')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#lesson-btn-intro')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#lesson-btn-variables')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('.lesson-heading')).toHaveText('Variables');
    await expect(page.locator('#lesson-drawer')).toHaveCount(0);
    await expect(page.locator('#menu-toggle')).toBeFocused();

    // Tabs: roving tabindex — Tab to the selected Lesson tab, ArrowRight
    // activates and focuses Code, then Tab into the editor.
    await tabUntil(page, info => info.id === 'pane-tab-lesson');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#pane-tab-code')).toBeFocused();
    await expect(page.locator('#pane-tab-code')).toHaveAttribute('aria-selected', 'true');
    await expectVisibleFocus(page, '#pane-tab-code');
    await tabUntil(page, info => info.cls.includes('cm-content') || info.cls.includes('cm-line'));
    await expect(page.locator('.cm-content')).toBeFocused();
    await page.keyboard.press('Control+Enter');
    await expect(page.locator('.console-output')).toContainText('DevStack', { timeout: 15000 });

    // Ctrl+K in the editor is ignored; Escape leaves it; from the top-nav it
    // opens and jumps, restoring focus to the mobile search trigger.
    await page.keyboard.press('Control+K');
    await expect(page.locator('#palette-input')).toHaveCount(0);
    await page.keyboard.press('Escape');
    const afterEscape = await focus(page);
    expect(afterEscape.isBody).toBe(false);
    expect(['run-code-btn', 'console-toggle']).toContain(afterEscape.id);
    await tabUntil(page, info => info.id === 'mobile-search-btn', 40, true);
    await page.keyboard.press('Control+K');
    await expect(page.locator('#palette-input')).toBeFocused();
    await page.keyboard.type('functions');
    await expect(page.locator('.palette-option').first()).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.locator('.lesson-heading')).toHaveText('Functions');
    await expect(page.locator('#mobile-search-btn')).toBeFocused();
    expect(errors).toEqual([]);
});

test('editor scroller is a labelled tab stop and Tab reaches the textbox', async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/#/javascript/variables');
    await expect(page.locator('.lesson-heading')).toBeVisible();
    const scroller = page.locator('.cm-scroller');
    await expect(scroller).toHaveAttribute('tabindex', '0');
    await expect(scroller).toHaveAttribute('role', 'group');
    await expect(scroller).toHaveAttribute('aria-label', 'Code editor scroll area');

    await scroller.focus();
    await expect(scroller).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('.cm-content')).toBeFocused();
    await expect(page.locator('.cm-content')).toHaveAttribute('role', 'textbox');
    // Shift-Tab is CodeMirror's outdent (indentWithTab), not a focus move;
    // Escape is the documented way out, covered by the desktop path above.
    expect(errors).toEqual([]);
});
