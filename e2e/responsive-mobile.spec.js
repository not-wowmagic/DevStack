import { expect, test } from '@playwright/test';
import { collectErrors, showCodePane } from './helpers';

// PR8/T84: responsive behaviour — phone pane toggle, drawer navigation and
// search, touch targets, mobile run path, back/forward with drawer use, and
// the 768/1024/1440 bands keeping both panes visible with no horizontal
// overflow. Every test asserts zero console/page errors.

const PHONE = { width: 390, height: 844 };

async function gotoPhone(page, route = '/#/javascript/variables') {
    await page.setViewportSize(PHONE);
    await page.goto(route);
    await expect(page.locator('.lesson-heading')).toBeVisible();
}

const horizontalOverflow = page =>
    page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

/**
 * Overflow can hide inside a clipped scroller, where documentElement stays at
 * viewport width (S9). Check the containers that actually own the content.
 */
async function expectNoHorizontalOverflow(page, context) {
    for (const selector of ['.top-nav', '.main-view', '.lesson-panel']) {
        const box = await page
            .locator(selector)
            .first()
            .evaluate(el => ({
                scrollWidth: el.scrollWidth,
                clientWidth: el.clientWidth,
            }));
        expect(
            box.scrollWidth,
            `${context}: ${selector} scrollWidth ${box.scrollWidth} > clientWidth ${box.clientWidth}`,
        ).toBeLessThanOrEqual(box.clientWidth + 1);
    }
}

test('phone: one pane at a time, toggle reaches the editor, console stays in flow', async ({
    page,
}) => {
    const errors = collectErrors(page);
    await gotoPhone(page);

    await expect(page.locator('#pane-tab-lesson')).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('.lesson-panel')).toBeVisible();
    await expect(page.locator('.sandbox-pane')).toBeHidden();
    expect(await horizontalOverflow(page)).toBe(false);
    await expectNoHorizontalOverflow(page, '390 lesson');

    // T79/S5: the reading position survives a round trip to the Code pane.
    const lessonScrollTop = await page.locator('.lesson-panel').evaluate(el => {
        el.scrollTop = 420;
        return el.scrollTop;
    });
    expect(lessonScrollTop).toBeGreaterThan(300);

    await page.click('#pane-tab-code');
    await expect(page.locator('.sandbox-pane')).toBeVisible();
    await expect(page.locator('.lesson-panel')).toBeHidden();
    await expect(page.locator('.cm-content')).toBeVisible();

    // T82: 16px editor text on phones (no iOS zoom-on-focus).
    const fontSize = await page
        .locator('.cm-content')
        .evaluate(el => getComputedStyle(el).fontSize);
    expect(fontSize).toBe('16px');

    // T81: the console is a static sibling in the Code pane, inside it.
    const consoleInfo = await page.evaluate(() => {
        const pane = document.querySelector('.sandbox-pane').getBoundingClientRect();
        const consoleEl = document.querySelector('.console-panel');
        const box = consoleEl.getBoundingClientRect();
        return {
            position: getComputedStyle(consoleEl).position,
            inside: box.top >= pane.top - 1 && box.bottom <= pane.bottom + 1,
        };
    });
    expect(consoleInfo.position).toBe('static');
    expect(consoleInfo.inside).toBe(true);
    expect(await horizontalOverflow(page)).toBe(false);
    await expectNoHorizontalOverflow(page, '390 code');

    await page.click('#pane-tab-lesson');
    const restoredScrollTop = await page.locator('.lesson-panel').evaluate(el => el.scrollTop);
    expect(restoredScrollTop).toBeGreaterThan(300);
    await page.click('#pane-tab-code');

    // Arrow keys move the tab selection and focus (automatic activation).
    await page.locator('#pane-tab-code').focus();
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('#pane-tab-lesson')).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#pane-tab-lesson')).toBeFocused();
    expect(errors).toEqual([]);
});

test('phone: drawer opens from the hamburger, traps focus and returns it on Escape', async ({
    page,
}) => {
    const errors = collectErrors(page);
    await gotoPhone(page, '/#/python/intro');

    const layoutBefore = await page.evaluate(() => ({
        width: Math.round(document.querySelector('.app-root').getBoundingClientRect().width),
        navX: Math.round(document.querySelector('.top-nav').getBoundingClientRect().x),
    }));

    await expect(page.locator('#menu-toggle')).toBeVisible();
    await page.click('#menu-toggle');
    await expect(page.locator('#lesson-drawer')).toBeVisible();
    await expect(page.locator('#menu-toggle')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#drawer-close')).toBeFocused();
    await expect(page.locator('#lesson-drawer')).toHaveAttribute('aria-modal', 'true');

    // No layout shift: the fixed overlay never resizes the shell.
    const layoutAfter = await page.evaluate(() => ({
        width: Math.round(document.querySelector('.app-root').getBoundingClientRect().width),
        navX: Math.round(document.querySelector('.top-nav').getBoundingClientRect().x),
    }));
    expect(layoutAfter).toEqual(layoutBefore);

    // Drawer search still filters its own lesson list (T88 decision).
    await page.fill('#drawer-search', 'variables');
    await expect(page.locator('.sidebar-search-count')).toContainText('1 matching');
    await expect(page.locator('#lesson-btn-variables')).toBeVisible();
    await page.fill('#drawer-search', '');

    // Focus stays inside the dialog across a full Tab cycle.
    for (let i = 0; i < 12; i++) {
        await page.keyboard.press('Tab');
        expect(
            await page.evaluate(
                () => !!document.querySelector('#lesson-drawer')?.contains(document.activeElement),
            ),
        ).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(page.locator('#lesson-drawer')).toHaveCount(0);
    await expect(page.locator('#menu-toggle')).toBeFocused();
    await expect(page.locator('#menu-toggle')).toHaveAttribute('aria-expanded', 'false');

    // Clicking the overlay (outside the 340px panel) also closes it.
    await page.click('#menu-toggle');
    await expect(page.locator('#lesson-drawer')).toBeVisible();
    await page.mouse.click(380, 420);
    await expect(page.locator('#lesson-drawer')).toHaveCount(0);
    expect(errors).toEqual([]);
});

test('phone: search affordance opens the cross-track palette and opens a result', async ({
    page,
}) => {
    const errors = collectErrors(page);
    await gotoPhone(page, '/#/python/intro');

    await expect(page.locator('#mobile-search-btn')).toBeVisible();
    await expect(page.locator('#mobile-search-btn')).toHaveAttribute('aria-haspopup', 'dialog');
    await page.click('#mobile-search-btn');
    await expect(page.locator('#palette-input')).toBeFocused();
    await page.fill('#palette-input', 'variables');
    await expect(page.locator('.palette-option').first()).toContainText('JavaScript');
    await expect(page.locator('.palette-option').first()).toContainText('Variables');

    await page.keyboard.press('Enter');
    await expect(page.locator('#palette-input')).toHaveCount(0);
    await expect(page.locator('.lesson-heading')).toHaveText('Variables & Constants');
    // Focus returns to the trigger that opened the palette.
    await expect(page.locator('#mobile-search-btn')).toBeFocused();
    expect(errors).toEqual([]);
});

test('phone: edit and run from the Code pane', async ({ page }) => {
    const errors = collectErrors(page);
    await gotoPhone(page);

    await showCodePane(page);
    await expect(page.locator('.cm-content')).toContainText('Declare variables here');
    await page.locator('.cm-content').click();
    await page.keyboard.press('ControlOrMeta+a');
    // Digits only: mobile touch keyboards can autocorrect quotes typed with
    // keyboard.type(); insertText bypasses that and hits the editor directly.
    await page.keyboard.insertText('console.log(4242)');
    await page.click('#run-code-btn');
    await expect(page.locator('.console-output')).toContainText('4242', {
        timeout: 15000,
    });

    // S11: a long file must scroll inside the editor, not grow the pane and
    // push the console below the fold.
    const longCode = Array.from({ length: 60 }, (_, i) => `console.log(${i})`).join('\n');
    await page.locator('.cm-content').click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.insertText(longCode);
    await expect
        .poll(() =>
            page.locator('.cm-scroller').evaluate(el => el.scrollHeight > el.clientHeight + 1),
        )
        .toBe(true);
    const longPane = await page.evaluate(() => {
        const pane = document.querySelector('.sandbox-pane').getBoundingClientRect();
        const consoleBox = document.querySelector('.console-panel').getBoundingClientRect();
        return {
            height: Math.round(pane.height),
            consoleInside: consoleBox.bottom <= pane.bottom + 1,
        };
    });
    expect(longPane.height).toBeLessThan(760);
    expect(longPane.consoleInside).toBe(true);
    expect(errors).toEqual([]);
});

test('phone: back and forward still work after navigating from the drawer', async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize(PHONE);
    await page.goto('/');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Python');

    // Scrolled reading position must not carry into the next lesson.
    const beforeScroll = await page.locator('.lesson-panel').evaluate(el => {
        el.scrollTop = el.scrollHeight;
        return el.scrollTop;
    });
    expect(beforeScroll).toBeGreaterThan(50);

    await page.click('#menu-toggle');
    await page.click('#lesson-btn-variables');
    await expect(page.locator('.lesson-heading')).toHaveText('Variables');
    await expect(page.locator('#lesson-drawer')).toHaveCount(0);
    const afterScroll = await page.locator('.lesson-panel').evaluate(el => el.scrollTop);
    expect(afterScroll).toBe(0);

    await page.goBack();
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Python');
    await page.goForward();
    await expect(page.locator('.lesson-heading')).toHaveText('Variables');
    expect(errors).toEqual([]);
});

test('tablet and desktop: both panes render without horizontal overflow', async ({ page }) => {
    const errors = collectErrors(page);
    for (const [width, height] of [
        [768, 600],
        [1024, 768],
        [1440, 900],
    ]) {
        await page.setViewportSize({ width, height });
        await page.goto('/#/javascript/variables');
        await expect(page.locator('.lesson-heading')).toHaveText('Variables & Constants');
        await expect(page.locator('.lesson-panel')).toBeVisible();
        await expect(page.locator('.sandbox-pane')).toBeVisible();
        await expect(page.locator('.pane-tabs')).toHaveCount(0);
        // S1 regression: the stacked lesson must take its content height, not
        // collapse to a 109px nested peephole.
        const lessonBox = await page.locator('.lesson-panel').boundingBox();
        expect(lessonBox.height, `${width}x${height} lesson height`).toBeGreaterThan(300);
        expect(await horizontalOverflow(page), `${width}x${height} overflow`).toBe(false);
        await expectNoHorizontalOverflow(page, `${width}x${height}`);

        // The stacked sandbox must own its console (no 131px squeeze).
        const stackedConsole = await page.evaluate(() => {
            const sandbox = document.querySelector('.sandbox-pane').getBoundingClientRect();
            const consoleEl = document.querySelector('.console-panel').getBoundingClientRect();
            return {
                height: Math.round(consoleEl.height),
                inside: consoleEl.top >= sandbox.top - 1 && consoleEl.bottom <= sandbox.bottom + 1,
            };
        });
        expect(stackedConsole.height, `${width}x${height} console height`).toBeGreaterThanOrEqual(
            200,
        );
        expect(stackedConsole.inside, `${width}x${height} console in pane`).toBe(true);

        if (width >= 900) {
            await expect(page.locator('.app-body > .sidebar')).toBeVisible();
            await expect(page.locator('#menu-toggle')).toBeHidden();
        } else {
            await expect(page.locator('.app-body > .sidebar')).toHaveCount(0);
            await expect(page.locator('#menu-toggle')).toBeVisible();
        }
    }
    expect(errors).toEqual([]);
});

test('crossing 900px closes the drawer and it does not reopen on return', async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 820, height: 800 });
    await page.goto('/#/python/intro');
    await expect(page.locator('.lesson-heading')).toBeVisible();
    await page.click('#menu-toggle');
    await expect(page.locator('#lesson-drawer')).toBeVisible();

    await page.setViewportSize({ width: 1180, height: 800 });
    await expect(page.locator('#lesson-drawer')).toHaveCount(0);
    await expect(page.locator('#menu-toggle')).toHaveAttribute('aria-expanded', 'false');
    expect(await page.locator('.app-body').getAttribute('inert')).toBeNull();

    await page.setViewportSize({ width: 820, height: 800 });
    await expect(page.locator('#lesson-drawer')).toHaveCount(0);
    expect(errors).toEqual([]);
});

test.describe('320px coarse phone header', () => {
    test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });

    test('header triggers do not overlap', async ({ page }) => {
        const errors = collectErrors(page);
        await page.goto('/#/python/intro');
        await expect(page.locator('.lesson-heading')).toBeVisible();

        const header = await page.evaluate(() => {
            const left = document.querySelector('.nav-left').getBoundingClientRect();
            const right = document.querySelector('.nav-right').getBoundingClientRect();
            const logo = document.querySelector('.logo');
            return {
                leftRight: Math.round(left.right),
                rightLeft: Math.round(right.left),
                rightRight: Math.round(right.right),
                innerWidth: window.innerWidth,
                logoDisplay: getComputedStyle(logo).display,
            };
        });
        expect(header.logoDisplay).toBe('none');
        expect(header.rightLeft).toBeGreaterThanOrEqual(header.leftRight - 1);
        expect(header.rightRight).toBeLessThanOrEqual(header.innerWidth);
        expect(await horizontalOverflow(page)).toBe(false);
        expect(errors).toEqual([]);
    });
});

test('coarse pointers: header, drawer and pane controls meet the 44px target', async ({
    page,
}, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'touch emulation only in the mobile project');
    const errors = collectErrors(page);
    await gotoPhone(page, '/#/python/intro');

    const headerTargets = ['#menu-toggle', '#mobile-search-btn', '#theme-toggle', '#lang-select'];
    for (const selector of headerTargets) {
        const box = await page.locator(selector).boundingBox();
        expect(box, selector).not.toBeNull();
        expect(box.height, `${selector} height`).toBeGreaterThanOrEqual(44);
        expect(box.width, `${selector} width`).toBeGreaterThanOrEqual(44);
    }

    const paneTab = await page.locator('#pane-tab-lesson').boundingBox();
    expect(paneTab.height).toBeGreaterThanOrEqual(44);

    await page.click('#menu-toggle');
    for (const selector of ['#drawer-close']) {
        const box = await page.locator(selector).boundingBox();
        expect(box.height, `${selector} height`).toBeGreaterThanOrEqual(44);
        expect(box.width, `${selector} width`).toBeGreaterThanOrEqual(44);
    }
    await expect(page.locator('#drawer-close')).toBeVisible();
    // S6: the field the drawer can focus must not trigger iOS zoom.
    const searchFont = await page
        .locator('#drawer-search')
        .evaluate(el => getComputedStyle(el).fontSize);
    expect(searchFont).toBe('16px');
    expect(errors).toEqual([]);
});

test('390: input and interfaces lessons add no hidden document overflow', async ({ page }) => {
    // PR14: the check announcer is absolutely positioned; without a
    // positioned check panel it escaped the mobile main-view scroller and
    // added 23-27px of document overflow. Assert both axes and the containers.
    const errors = collectErrors(page);
    for (const route of ['/#/javascript/input', '/#/typescript/interfaces']) {
        await gotoPhone(page, route);
        const metrics = await page.evaluate(() => ({
            scrollWidth: document.documentElement.scrollWidth,
            clientWidth: document.documentElement.clientWidth,
            scrollHeight: document.documentElement.scrollHeight,
            innerHeight: window.innerHeight,
        }));
        expect(metrics.scrollWidth, `${route} horizontal overflow`).toBeLessThanOrEqual(
            metrics.clientWidth,
        );
        expect(metrics.scrollHeight, `${route} hidden vertical overflow`).toBe(metrics.innerHeight);
        await expectNoHorizontalOverflow(page, route);
        // PR15: lesson example code must always wrap rather than scroll. This
        // pins the property itself, not the content of one particular lesson.
        const pres = await page.locator('.lesson-panel pre').evaluateAll(nodes =>
            nodes.map(node => ({
                scrollWidth: node.scrollWidth,
                clientWidth: node.clientWidth,
            })),
        );
        expect(pres.length, `${route} has an example block`).toBeGreaterThan(0);
        for (const box of pres) {
            expect(box.scrollWidth, `${route} pre scrolls horizontally`).toBeLessThanOrEqual(
                box.clientWidth,
            );
        }
    }
    expect(errors).toEqual([]);
});

test('concept callout has no left accent strip', async ({ page }) => {
    // PR16: the CONCEPT card's blue border-left read as a stray vertical bar
    // at the column edge (3px wide, 100px tall at 1440 and 151px at 390).
    // The accent was removed outright; the tinted background marks the card.
    const errors = collectErrors(page);
    for (const size of [
        { width: 1440, height: 900 },
        { width: 390, height: 844 },
    ]) {
        for (const theme of ['light', 'dark']) {
            await page.setViewportSize(size);
            await page.goto('/#/python/intro');
            await expect(page.locator('.lesson-heading')).toBeVisible();
            const current = await page.evaluate(() => document.documentElement.dataset.theme);
            if (current !== theme) await page.click('#theme-toggle');
            await page.waitForFunction(t => document.documentElement.dataset.theme === t, theme);

            const callout = page.locator('.lesson-callout.concept');
            await expect(callout).toBeVisible();
            const measured = await callout.evaluate(el => {
                const cs = getComputedStyle(el);
                const rgb = c => {
                    const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
                    return m ? [+m[1], +m[2], +m[3]] : null;
                };
                const left = rgb(cs.borderLeftColor);
                const blueLeft =
                    parseFloat(cs.borderLeftWidth) > 0 &&
                    left &&
                    left[2] > 150 &&
                    left[2] - left[0] > 40;
                return {
                    leftWidth: parseFloat(cs.borderLeftWidth),
                    rightWidth: parseFloat(cs.borderRightWidth),
                    topWidth: parseFloat(cs.borderTopWidth),
                    bottomWidth: parseFloat(cs.borderBottomWidth),
                    blueLeft,
                    background: cs.backgroundColor,
                    radius: cs.borderRadius,
                    clientWidth: el.clientWidth,
                    scrollWidth: el.scrollWidth,
                };
            });
            const label = `${size.width} ${theme}`;
            expect(measured.leftWidth, `${label}: left accent width`).toBe(0);
            expect(measured.blueLeft, `${label}: blue left accent`).toBe(false);
            // No replacement ring on any other side.
            for (const side of ['rightWidth', 'topWidth', 'bottomWidth']) {
                expect(measured[side], `${label}: ${side}`).toBe(0);
            }
            // The card must still read as a card: the primary tint, the large
            // radius, and no overflow. Compare against the panel behind it so
            // a plain white card cannot pass.
            const panelBg = await page
                .locator('.lesson-panel-inner')
                .evaluate(el => getComputedStyle(el).backgroundColor);
            expect(measured.background, `${label}: tinted background`).not.toBe(panelBg);
            expect(measured.background, `${label}: not transparent`).not.toBe('rgba(0, 0, 0, 0)');
            expect(measured.radius, `${label}: large radius`).toBe('12px');
            expect(measured.clientWidth, `${label}: no overflow`).toBe(measured.scrollWidth);
        }
    }
    expect(errors).toEqual([]);
});
