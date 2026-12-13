/**
 * PR8 responsive helpers. Below 768px only one pane is visible behind the
 * Lesson/Code tablist; specs that interact with the editor opt into the Code
 * pane explicitly. At 768px+ the tablist is absent and both panes are visible.
 */
export async function showCodePane(page) {
    const tab = page.locator('#pane-tab-code');
    if ((await tab.count()) > 0 && (await tab.isVisible())) {
        if ((await tab.getAttribute('aria-selected')) !== 'true') await tab.click();
    }
}

export async function showLessonPane(page) {
    const tab = page.locator('#pane-tab-lesson');
    if ((await tab.count()) > 0 && (await tab.isVisible())) {
        if ((await tab.getAttribute('aria-selected')) !== 'true') await tab.click();
    }
}

/** Collect page errors and console errors; assert empty with expect(errors).toEqual([]). */
export function collectErrors(page, ignore = []) {
    const errors = [];
    page.on('pageerror', err => errors.push(`pageerror: ${err.message}`));
    page.on('console', msg => {
        if (msg.type() === 'error' && !ignore.some(s => msg.text().includes(s))) {
            errors.push(`console: ${msg.text()}`);
        }
    });
    return errors;
}
