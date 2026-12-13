import { expect, test } from '@playwright/test';
import { collectErrors, showCodePane, showLessonPane } from './helpers';

// PR11/T118–T121: real preview markers for the new CSS lessons, plus
// T122–T123 Java answer reveals and one runtime check per new runnable track.

const PREVIEW = {
    'css/variables': async frame => {
        await expect
            .poll(() =>
                frame
                    .locator('.card')
                    .evaluate(el => getComputedStyle(el).backgroundColor)
                    .catch(() => null),
            )
            .toBe('rgb(59, 130, 246)');
    },
    'css/grid': async frame => {
        await expect
            .poll(() =>
                frame
                    .locator('.grid')
                    .evaluate(el => {
                        const cs = getComputedStyle(el);
                        return `${cs.display}|${cs.gridTemplateColumns}`;
                    })
                    .catch(() => null),
            )
            .toMatch(/^grid\|.+\s.+$/);
    },
    'css/responsive': async (frame, page) => {
        const box = frame.locator('.box');
        await page.locator('iframe.css-preview').evaluate(el => {
            el.style.width = '700px';
        });
        await expect
            .poll(() => box.evaluate(el => getComputedStyle(el).backgroundColor).catch(() => null))
            .toBe('rgb(59, 130, 246)');
        await page.locator('iframe.css-preview').evaluate(el => {
            el.style.width = '380px';
        });
        await expect
            .poll(() => box.evaluate(el => getComputedStyle(el).backgroundColor).catch(() => null))
            .toBe('rgb(5, 150, 105)');
    },
    'css/transitions': async frame => {
        await expect
            .poll(() =>
                frame
                    .locator('.pulse')
                    .evaluate(el => {
                        const cs = getComputedStyle(el);
                        return `${cs.transitionDuration}|${cs.backgroundColor}`;
                    })
                    .catch(() => null),
            )
            .toMatch(/^0\.2s[^|]*\|rgb\(59, 130, 246\)$/);
    },
};

for (const [key, assertPreview] of Object.entries(PREVIEW)) {
    test(`${key}: preview renders and key marker holds`, async ({ page }) => {
        const errors = collectErrors(page, ["Blocked script execution in 'about:srcdoc'"]);
        await page.goto(`/#/${key}`);
        await expect(page.locator('.lesson-heading')).toBeVisible();
        await showCodePane(page);
        const frame = page.frameLocator('iframe.css-preview');
        await expect(frame.locator('body')).toBeVisible();
        await assertPreview(frame, page);
        expect(errors).toEqual([]);
    });
}

test('new runnable lessons pass through the real workers', async ({ page }) => {
    test.setTimeout(180_000);
    const errors = collectErrors(page);
    const routes = [
        ['/#/javascript/input', 'Reading Input'],
        ['/#/python/comprehensions', 'List Comprehensions'],
        ['/#/typescript/generics', 'Generics Intro'],
    ];
    for (const [route, heading] of routes) {
        await page.goto(route);
        await expect(page.locator('.lesson-heading')).toHaveText(heading);
        await showLessonPane(page);
        await page.click('#solution-btn');
        await page.click('#solution-confirm-btn');
        await page.click('#use-solution-btn');
        await expect(page.locator('#check-btn')).toBeEnabled();
        await showLessonPane(page);
        await page.click('#check-btn');
        await expect(page.locator('.check-result.pass')).toContainText('Nice', {
            timeout: 90000,
        });
    }
    expect(errors).toEqual([]);
});

test('new Java lessons reveal their predicted answers', async ({ page }) => {
    const errors = collectErrors(page);
    const routes = [
        ['/#/java/variables', 'Ada is 25'],
        ['/#/java/control-flow', '1 is odd'],
    ];
    for (const [route, expected] of routes) {
        await page.goto(route);
        await expect(page.locator('.lesson-heading')).toBeVisible();
        await page.click('#reveal-answer-btn');
        await expect(page.locator('#answer-body')).toContainText(expected);
        await expect(page.locator('#manual-complete-btn')).toHaveCount(0);
    }
    expect(errors).toEqual([]);
});

test('JavaScript stdin lesson shows the Input lines panel', async ({ page }) => {
    await page.goto('/#/javascript/input');
    await expect(page.locator('.lesson-heading')).toHaveText('Reading Input');
    await showCodePane(page);
    await expect(page.locator('#stdin-input')).toBeVisible();
});

test('CSS lesson pages do not create hidden document scroll', async ({ page }) => {
    // PR13/T138: the sr-only CSS guard is absolutely positioned; without a
    // positioned ancestor it escaped every overflow clip and made the whole
    // document scroll into blank space (measured 1332 at 1440, 1537 at 390).
    for (const [width, height] of [
        [1440, 900],
        [390, 844],
    ]) {
        await page.setViewportSize({ width, height });
        await page.goto('/#/css/intro');
        await expect(page.locator('.lesson-heading')).toHaveText('Welcome to CSS');
        const metrics = await page.evaluate(() => ({
            scrollHeight: document.documentElement.scrollHeight,
            innerHeight: window.innerHeight,
        }));
        expect(metrics.scrollHeight, `CSS document scroll at ${width}`).toBe(metrics.innerHeight);
    }
});
