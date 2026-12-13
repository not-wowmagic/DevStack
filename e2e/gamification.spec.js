import { expect, test } from '@playwright/test';
import { collectErrors, showLessonPane } from './helpers';

// PR12/T131: gamification and profile behaviour in the browser. Real checks
// award XP once, a reload persists, export/import round-trips through real
// file handling, hostile files are rejected without touching the store, the
// two-step reset clears progress but keeps the theme, and the streak is shown
// without any streak-shaming copy.

const STORE = 'devstack.v1';

async function passCurrent(page) {
    await showLessonPane(page);
    await page.click('#solution-btn');
    await page.click('#solution-confirm-btn');
    await page.click('#use-solution-btn');
    await expect(page.locator('#check-btn')).toBeEnabled();
    await page.click('#check-btn');
    await expect(page.locator('.check-result.pass')).toBeVisible({ timeout: 120_000 });
}

async function openProfile(page) {
    if ((await page.locator('.app-body > .sidebar').count()) > 0) {
        const panel = page.locator('.app-body > .sidebar #profile-panel');
        await expect(panel).toBeVisible();
        return panel;
    }
    await page.click('#menu-toggle');
    const panel = page.locator('#lesson-drawer #profile-panel');
    await expect(panel).toBeVisible();
    return panel;
}

async function closeProfile(page) {
    if ((await page.locator('.app-body > .sidebar').count()) > 0) return;
    const close = page.locator('#drawer-close');
    if (await close.isVisible()) await close.click();
}

async function stored(page) {
    return page.evaluate(key => {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : {};
    }, STORE);
}

async function expectXp(page, xp) {
    await expect.poll(async () => (await stored(page)).xp, { timeout: 5000 }).toBe(xp);
}

function localKey(date) {
    const pad = value => String(value).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

test('first check pass awards +10 XP and a badge exactly once', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/#/javascript/intro');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to JavaScript');
    await passCurrent(page);
    await expectXp(page, 10);

    let panel = await openProfile(page);
    await expect(panel.locator('#profile-level')).toContainText('Level 1');
    await expect(panel.locator('#profile-xp')).toHaveAttribute('aria-valuenow', '10');
    await expect(panel.locator('#profile-xp')).toHaveAttribute('aria-valuemax', '50');
    await expect(panel).toContainText('10 XP');
    await expect(panel).toContainText('1 of 9 earned');
    await expect(panel.locator('.profile-badge.earned')).toContainText('First Pass');
    await closeProfile(page);

    // Running the same passing check again must not award a second +10.
    await page.click('#check-btn');
    await expect(page.locator('.check-result.pass')).toBeVisible({ timeout: 60_000 });
    await page.waitForTimeout(600);
    await expectXp(page, 10);
    panel = await openProfile(page);
    await expect(panel).toContainText('10 XP');
    await expect(panel).toContainText('1 of 9 earned');
    await closeProfile(page);
    expect(errors).toEqual([]);
});

test('XP, badges and the streak survive a reload', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/#/javascript/intro');
    await passCurrent(page);
    await expectXp(page, 10);
    await page.waitForTimeout(700);
    await page.reload();
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to JavaScript');
    const panel = await openProfile(page);
    await expect(panel).toContainText('10 XP');
    await expect(panel).toContainText('1-day streak');
    await expect(panel.locator('.profile-badge.earned')).toContainText('First Pass');
    await closeProfile(page);
    expect(errors).toEqual([]);
});

test('export downloads a dated file and import restores it exactly', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/#/javascript/intro');
    await passCurrent(page);
    await expectXp(page, 10);

    let panel = await openProfile(page);
    const [download] = await Promise.all([
        page.waitForEvent('download'),
        panel.locator('#profile-export').click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/^devstack-progress-\d{4}-\d{2}-\d{2}\.json$/);
    const exportPath = await download.path();
    expect(exportPath).toBeTruthy();
    await closeProfile(page);

    // Move the live state forward, then restore the export.
    await page.goto('/#/javascript/variables');
    await expect(page.locator('.lesson-heading')).toHaveText('Variables & Constants');
    await passCurrent(page);
    await expectXp(page, 20);

    panel = await openProfile(page);
    await panel.locator('input[type="file"]').setInputFiles(exportPath);
    await expect(panel.locator('#profile-import-status')).toContainText('Progress imported.');
    await expect(panel).toContainText('10 XP');
    await closeProfile(page);

    const state = await stored(page);
    expect(state.xp).toBe(10);
    expect(state.manualAwarded).toEqual([]);
    expect(state.progress.javascript.passed).toEqual(['intro']);
    expect(state.progress.javascript.passed).not.toContain('variables');
    expect(errors).toEqual([]);
});

test('a bad import shows a friendly error and leaves progress untouched', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/#/javascript/intro');
    await passCurrent(page);
    await expectXp(page, 10);
    const panel = await openProfile(page);

    await panel.locator('input[type="file"]').setInputFiles({
        name: 'future.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify({ app: 'DevStack', exportVersion: 2, state: {} })),
    });
    const status = panel.locator('#profile-import-status');
    await expect(status).toContainText('unsupported version');
    await expect(status).toHaveAttribute('role', 'alert');

    await panel.locator('input[type="file"]').setInputFiles({
        name: 'broken.json',
        mimeType: 'application/json',
        buffer: Buffer.from('{not json'),
    });
    await expect(status).toContainText('not a valid DevStack progress export');

    await panel.locator('input[type="file"]').setInputFiles({
        name: 'array-state.json',
        mimeType: 'application/json',
        buffer: Buffer.from(
            JSON.stringify({
                app: 'DevStack',
                exportVersion: 1,
                state: { version: 1, progress: [] },
            }),
        ),
    });
    await expect(status).toContainText('wrong kind of progress data');

    await expect(panel).toContainText('10 XP');
    const state = await stored(page);
    expect(state.xp).toBe(10);
    expect(state.progress.javascript.passed).toEqual(['intro']);
    await closeProfile(page);
    expect(errors).toEqual([]);
});

test('two-step reset clears progress, keeps the theme and returns to the first lesson', async ({
    page,
}) => {
    const errors = collectErrors(page);
    await page.goto('/#/javascript/intro');
    await page.click('#theme-toggle');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await passCurrent(page);
    await expectXp(page, 10);

    const panel = await openProfile(page);
    await panel.locator('#profile-reset').click();
    await expect(panel.locator('.profile-reset-confirm')).toContainText('Reset everything?');
    await expect(panel.locator('.profile-reset-confirm')).toContainText(
        'clears XP, streaks, badges, lesson completion and saved code drafts',
    );
    await expect(panel.locator('.profile-reset-confirm')).toContainText(
        'theme and console preferences stay',
    );
    await expect(panel.locator('.profile-reset-confirm')).toBeFocused();
    await panel.locator('#profile-reset-cancel').click();
    await expect(panel.locator('.profile-reset-confirm')).toHaveCount(0);
    await expect(panel).toContainText('10 XP');

    await page.evaluate(() => window.localStorage.setItem('devstack.v1.backup', '{"raw":1}'));
    await panel.locator('#profile-reset').click();
    await panel.locator('#profile-reset-confirm').click();
    await expect(page).toHaveURL(/#\/python\/intro$/);
    await expect(page.locator('#main-content')).toBeFocused();
    await expect(page.locator('#app-announcer')).toContainText('Progress reset.');
    const after = await openProfile(page);
    await expect(after).toContainText('0 XP');
    await expect(after).toContainText('No badges yet');

    const state = await stored(page);
    expect(state.xp).toBe(0);
    expect(state.badges).toEqual([]);
    expect(state.firstPassAwarded).toEqual([]);
    expect(state.manualAwarded).toEqual([]);
    expect(state.progress).toEqual({});
    expect(state.code).toEqual({});
    expect(state.theme).toBe('dark');
    expect(await page.evaluate(() => window.localStorage.getItem('devstack.v1.backup'))).toBeNull();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await closeProfile(page);
    expect(errors).toEqual([]);
});

test('a visiting streak extends once per local day and shows neutral copy', async ({ page }) => {
    const errors = collectErrors(page);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    await page.addInitScript(
        args => window.localStorage.setItem(args.key, JSON.stringify(args.state)),
        {
            key: STORE,
            state: {
                version: 1,
                progress: {},
                code: {},
                xp: 100,
                firstPassAwarded: [],
                badges: [],
                manualAwarded: [],
                streak: { lastActiveDate: localKey(yesterday), current: 6, longest: 6 },
                theme: 'light',
                consoleOpen: false,
                lastLesson: {},
                stepChecks: {},
                hintsRevealed: {},
            },
        },
    );
    await page.goto('/#/python/intro');
    await expect(page.locator('.lesson-heading')).toBeVisible();
    const panel = await openProfile(page);
    await expect(panel).toContainText('7-day streak');
    await expect(panel).toContainText('Missing a day just starts a new count');
    await expect(panel).not.toContainText('missed');
    await expect(panel).not.toContainText('lost');
    await expect(panel).toContainText('1 of 9 earned');
    await expect(panel.locator('.profile-badge.earned')).toContainText('Seven-Day Streak');
    await expect.poll(async () => (await stored(page)).streak?.current, { timeout: 5000 }).toBe(7);
    const state = await stored(page);
    expect(state.streak).toMatchObject({ current: 7, longest: 7 });
    await closeProfile(page);
    expect(errors).toEqual([]);
});
