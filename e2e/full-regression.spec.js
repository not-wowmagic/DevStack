import { expect, test } from '@playwright/test';
import { languages, loadLessons } from '../src/data/index.ts';
import { showLessonPane } from './helpers';

// PR13/T137: the full regression proof. Every runnable lesson's own solution
// is loaded through the real UI and must pass its real check (JS 10, Python 12,
// TypeScript 6); every CSS preview must render its documented marker; every
// Java read-only lesson must reveal its answer. Desktop only: the mobile
// project gets the same interaction coverage from the existing specs, and the
// Python runtime makes a second full pass unnecessarily slow.

const tracks = {};
for (const language of languages) {
    tracks[language.id] = await loadLessons(language.id);
}

const RUN_TRACKS = ['javascript', 'python', 'typescript'];

test.describe('full regression', () => {
    test.skip(({ isMobile }) => isMobile, 'desktop-only full regression');

    test('every runnable lesson solution passes its real check', async ({ page }) => {
        test.setTimeout(900_000);
        const failures = [];
        let passed = 0;
        for (const track of RUN_TRACKS) {
            for (const lesson of tracks[track]) {
                await page.goto(`/#/${track}/${lesson.id}`);
                await expect(page.locator('.lesson-heading')).toHaveText(lesson.content.heading, {
                    timeout: 30_000,
                });
                await showLessonPane(page);
                await page.click('#solution-btn');
                await page.click('#solution-confirm-btn');
                await page.click('#use-solution-btn');
                await expect(page.locator('#check-btn')).toBeEnabled();
                await page.click('#check-btn');
                const result = page.locator('.check-result.pass');
                try {
                    await expect(result).toContainText('Nice', { timeout: 120_000 });
                    passed++;
                } catch {
                    failures.push(`${track}/${lesson.id}`);
                }
            }
        }
        console.log(`full-regression run: ${passed}/${passed + failures.length} passed`);
        expect(failures, 'lessons whose solution failed its own check').toEqual([]);
        expect(passed).toBe(28);
    });

    test('every CSS preview renders its expected marker', async ({ page }) => {
        test.setTimeout(120_000);
        const checks = {
            intro: async () => {
                const button = page.frameLocator('iframe.css-preview').locator('.button');
                await expect(button).toBeVisible();
                await expect(button).toHaveText('Click me');
            },
            flexbox: async () => {
                const container = page.frameLocator('iframe.css-preview').locator('.container');
                await expect(container).toBeVisible();
                await expect
                    .poll(() =>
                        container.evaluate(el => getComputedStyle(el).display).catch(() => null),
                    )
                    .toBe('flex');
                await expect(page.frameLocator('iframe.css-preview').locator('.item')).toHaveCount(
                    3,
                );
            },
            variables: async () => {
                const card = page.frameLocator('iframe.css-preview').locator('.card');
                await expect(card).toBeVisible();
                await expect
                    .poll(() =>
                        card.evaluate(el => getComputedStyle(el).backgroundColor).catch(() => null),
                    )
                    .toBe('rgb(59, 130, 246)');
            },
            grid: async () => {
                const grid = page.frameLocator('iframe.css-preview').locator('.grid');
                await expect(grid).toBeVisible();
                await expect
                    .poll(() =>
                        grid
                            .evaluate(el => {
                                const cs = getComputedStyle(el);
                                return `${cs.display}|${cs.gridTemplateColumns}`;
                            })
                            .catch(() => null),
                    )
                    .toMatch(/^grid\|.+\s.+$/);
            },
            responsive: async () => {
                const frame = page.frameLocator('iframe.css-preview');
                const box = frame.locator('.box');
                await page.locator('iframe.css-preview').evaluate(el => {
                    el.style.width = '700px';
                });
                await expect
                    .poll(() =>
                        box.evaluate(el => getComputedStyle(el).backgroundColor).catch(() => null),
                    )
                    .toBe('rgb(59, 130, 246)');
                await page.locator('iframe.css-preview').evaluate(el => {
                    el.style.width = '380px';
                });
                await expect
                    .poll(() =>
                        box.evaluate(el => getComputedStyle(el).backgroundColor).catch(() => null),
                    )
                    .toBe('rgb(5, 150, 105)');
            },
            transitions: async () => {
                const pulse = page.frameLocator('iframe.css-preview').locator('.pulse');
                await expect(pulse).toBeVisible();
                await expect
                    .poll(() =>
                        pulse
                            .evaluate(el => {
                                const cs = getComputedStyle(el);
                                return `${cs.transitionDuration}|${cs.backgroundColor}`;
                            })
                            .catch(() => null),
                    )
                    .toMatch(/^0\.2s[^|]*\|rgb\(59, 130, 246\)$/);
            },
        };
        const failures = [];
        for (const lesson of tracks.css) {
            await page.goto(`/#/css/${lesson.id}`);
            await expect(page.locator('.lesson-heading')).toHaveText(lesson.content.heading);
            await expect(page.frameLocator('iframe.css-preview').locator('body')).toBeVisible();
            try {
                const check = checks[lesson.id];
                if (!check) throw new Error(`no marker for css/${lesson.id}`);
                await check();
            } catch {
                failures.push(`css/${lesson.id}`);
            }
        }
        expect(failures, 'CSS previews missing their marker').toEqual([]);
        expect(Object.keys(checks)).toHaveLength(tracks.css.length);
    });

    test('every Java read-only lesson reveals its answer', async ({ page }) => {
        test.setTimeout(60_000);
        for (const lesson of tracks.java) {
            await page.goto(`/#/java/${lesson.id}`);
            await expect(page.locator('.lesson-heading')).toHaveText(lesson.content.heading);
            await page.click('#reveal-answer-btn');
            await expect(page.locator('#answer-body')).toContainText(lesson.answer.split('\n')[0]);
            await expect(page.locator('#check-btn')).toHaveCount(0);
        }
        expect(tracks.java).toHaveLength(3);
    });
});
