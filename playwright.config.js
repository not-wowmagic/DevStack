import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './e2e',
    fullyParallel: false,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? 'list' : 'list',
    use: {
        baseURL: 'http://127.0.0.1:4173',
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
    },
    // PR6/T66: the e2e suite runs against the built app served with the exact
    // vercel.json header set (incl. the CSP), so every spec is a live CSP check.
    webServer: {
        command: 'npm run build && node scripts/preview-headers.mjs',
        url: 'http://127.0.0.1:4173',
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
    },
    projects: [
        {
            name: 'desktop',
            use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } },
        },
        {
            name: 'mobile',
            use: { ...devices['Pixel 7'] },
        },
    ],
});
