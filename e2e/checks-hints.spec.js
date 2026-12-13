import { expect, test } from '@playwright/test';
import { collectErrors, showCodePane, showLessonPane } from './helpers';

// PR10/T103: real checks and hints in the browser. The check executes through
// the PR4 worker (JS/TS worker, Python Pyodide); nothing here pattern-matches
// source text.

async function setCode(page, code) {
    await showCodePane(page);
    await expect(page.locator('.cm-content')).toBeVisible();
    await page.locator('.cm-content').click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.insertText(code);
}

async function check(page) {
    await showLessonPane(page);
    await page.click('#check-btn');
}

async function sidebarItemClass(page, lessonId) {
    const direct = page.locator('.app-body > .sidebar');
    if ((await direct.count()) > 0) {
        return direct.locator(`#lesson-btn-${lessonId}`).getAttribute('class');
    }
    await page.click('#menu-toggle');
    const cls = await page.locator(`#lesson-btn-${lessonId}`).getAttribute('class');
    await page.click('#drawer-close');
    return cls;
}

test('wrong code fails with expected vs actual; solution then passes and persists', async ({
    page,
}) => {
    const errors = collectErrors(page);
    await page.goto('/#/javascript/intro');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to JavaScript');

    await setCode(page, 'console.log("not the greeting")');
    await check(page);
    const failed = page.locator('.check-result.fail');
    await expect(failed).toContainText('Almost');
    await expect(failed).toContainText('Expected');
    await expect(failed).toContainText('Hello, DevStack!');
    await expect(failed).toContainText('Your output');
    await expect(failed).toContainText('not the greeting');

    // Progressive hints 1 then 2, persisted.
    await page.click('#hint-btn');
    await expect(page.locator('.check-hint').first()).toContainText('console.log');
    await expect(page.locator('#check-hint-1')).toBeFocused();
    await page.click('#hint-btn');
    await expect(page.locator('.check-hint')).toHaveCount(2);
    await expect(page.locator('#check-hint-2')).toBeFocused();
    await page.waitForTimeout(700);
    await page.reload();
    await expect(page.locator('.check-hint')).toHaveCount(2);

    // Solution needs an explicit confirmation and can be used in the editor.
    await page.click('#solution-btn');
    await expect(page.locator('.check-confirm-title')).toContainText('Show the solution?');
    await expect(page.locator('#solution-confirm-btn')).toBeFocused();
    await page.click('#solution-confirm-btn');
    await expect(page.locator('.check-solution-code')).toContainText('Hello, DevStack!');
    await expect(page.locator('.check-solution-code')).toBeFocused();
    await page.click('#use-solution-btn');
    await expect(page.locator('#check-btn')).toBeEnabled();
    await check(page);
    await expect(page.locator('.check-result.pass')).toContainText('Nice');
    await expect(page.locator('.check-badge')).toBeVisible();
    await expect(page.locator('#manual-complete-btn')).toHaveText('Completed');
    // Navigate away so the completed lesson shows its passed marker.
    await page.click('#next-lesson-btn');
    await expect(page.locator('.lesson-heading')).toHaveText('Variables & Constants');
    await expect(page.locator('#next-lesson-btn')).toBeFocused();
    expect(await sidebarItemClass(page, 'intro')).toContain('done');
    await page.goBack();
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to JavaScript');

    await page.waitForTimeout(700);
    await page.reload();
    await expect(page.locator('.check-badge')).toBeVisible();
    await expect(page.locator('#manual-complete-btn')).toHaveText('Completed');
    expect(errors).toEqual([]);
});

test('a thrown error fails a check even when the expected text was printed', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/#/javascript/arrays');
    await expect(page.locator('.lesson-heading')).toHaveText('Arrays');
    await setCode(
        page,
        'for (const lang of ["JavaScript", "Python", "Rust"]) console.log(lang);\nthrow new Error("boom");',
    );
    await check(page);
    await expect(page.locator('.check-result.fail')).toBeVisible();
    await expect(page.locator('.check-result.fail')).toContainText('boom');
    expect(errors).toEqual([]);
});

test('check state does not leak across tracks with the same lesson id', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/#/javascript/intro');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to JavaScript');
    await setCode(page, 'console.log("wrong")');
    await check(page);
    await expect(page.locator('.check-result.fail')).toBeVisible();
    await page.click('#solution-btn');
    await page.click('#solution-confirm-btn');
    await expect(page.locator('.check-solution-code')).toContainText('Hello, DevStack!');

    await page.keyboard.press('Control+K');
    await page.fill('#palette-input', 'welcome to python');
    await expect(page.locator('.palette-option').first()).toContainText('Python');
    await page.keyboard.press('Enter');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Python');
    await expect(page.locator('.check-solution-code')).toHaveCount(0);
    await expect(page.locator('.check-result')).toHaveCount(0);
    await expect(page.locator('#solution-confirm-btn')).toHaveCount(0);
    expect(errors).toEqual([]);
});

test('manual override after a failed check needs confirmation and marks manual completion', async ({
    page,
}) => {
    const errors = collectErrors(page);
    await page.goto('/#/javascript/intro');
    await setCode(page, 'console.log("wrong")');
    await check(page);
    await expect(page.locator('.check-result.fail')).toBeVisible();

    await page.click('#manual-complete-btn');
    await expect(page.locator('.manual-confirm-title')).toContainText('without a pass');
    await page.click('#confirm-manual-complete-btn');
    await expect(page.locator('#manual-complete-btn')).toHaveText('Completed');
    await expect(page.locator('.check-badge')).toHaveCount(0);
    await page.click('#next-lesson-btn');
    await expect(page.locator('.lesson-heading')).toHaveText('Variables & Constants');
    expect(await sidebarItemClass(page, 'intro')).toContain('manual');
    await page.goBack();
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to JavaScript');

    await page.waitForTimeout(700);
    await page.reload();
    await expect(page.locator('#manual-complete-btn')).toHaveText('Completed');
    expect(errors).toEqual([]);
});

test('CSS lesson needs an edited preview before manual completion', async ({ page }) => {
    // Sandboxed srcdoc logs the expected blocked-script notice; filter it.
    const errors = collectErrors(page, ["Blocked script execution in 'about:srcdoc'"]);
    await page.goto('/#/css/intro');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to CSS');
    await showLessonPane(page);
    await expect(page.locator('#manual-complete-btn')).toBeDisabled();

    await setCode(page, '.button { background: rgb(255, 0, 0); color: white; }');
    await showLessonPane(page);
    await expect(page.locator('#manual-complete-btn')).toBeEnabled();
    await page.click('#manual-complete-btn');
    await expect(page.locator('#manual-complete-btn')).toHaveText('Completed');
    expect(errors).toEqual([]);
});

test('Java read-only lesson reveals its expected answer and records nothing', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/#/java/intro');
    await expect(page.locator('.lesson-heading')).toHaveText('Welcome to Java');
    await expect(page.locator('#manual-complete-btn')).toHaveCount(0);
    await page.click('#reveal-answer-btn');
    await expect(page.locator('#answer-body')).toContainText('Hello, DevStack!');
    await expect(page.locator('#answer-body')).toContainText('Java is strongly typed!');
    await expect(page.locator('#answer-body')).toBeFocused();
    await expect(page.locator('#reveal-answer-btn')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#reveal-answer-btn')).toBeDisabled();
    expect(errors).toEqual([]);
});

test('last Python lesson passes its check and completes the course', async ({ page }) => {
    test.setTimeout(90_000);
    const errors = collectErrors(page);
    await page.goto('/#/python/modules');
    await expect(page.locator('.lesson-heading')).toHaveText('Modules');
    await page.click('#solution-btn');
    await page.click('#solution-confirm-btn');
    await page.click('#use-solution-btn');
    await expect(page.locator('#check-btn')).toBeEnabled();
    await check(page);
    await expect(page.locator('.check-result.pass')).toContainText('Nice', { timeout: 60000 });
    await expect(page.locator('#manual-complete-btn')).toHaveText('Completed');
    await expect(page.locator('#next-lesson-btn')).toHaveCount(0);
    await expect(page.locator('.lesson-complete-note')).toContainText('Course complete');
    expect(errors).toEqual([]);
});
