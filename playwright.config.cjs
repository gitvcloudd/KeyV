const { defineConfig } = require('@playwright/test');

const transport = process.env.KEYV_TEST_TRANSPORT || 'file';
if (!['file', 'http'].includes(transport)) throw new Error('KEYV_TEST_TRANSPORT must be file or http');
const executablePath = process.env.KEYV_BROWSER_EXECUTABLE;

module.exports = defineConfig({
  testDir: './tests/browser',
  testMatch: '*.spec.cjs',
  outputDir: `test-results/${transport}`,
  fullyParallel: false,
  workers: process.env.CI ? 2 : 1,
  retries: 0,
  forbidOnly: !!process.env.CI,
  timeout: 30_000,
  globalTimeout: 600_000,
  expect: { timeout: 6000 },
  reporter: [
    ['list'],
    ['html', { outputFolder: `playwright-report/${transport}`, open: 'never' }],
    ['json', { outputFile: `test-results/${transport}/results.json` }],
  ],
  use: {
    headless: true,
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
    viewport: { width: 1440, height: 810 },
    hasTouch: true,
    locale: 'vi-VN',
    timezoneId: 'Asia/Bangkok',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium',
      launchOptions: { args: ['--enable-unsafe-swiftshader'], ...(executablePath ? { executablePath } : {}) } } },
    { name: 'chrome', use: { browserName: 'chromium', channel: 'chrome' } },
    { name: 'msedge', use: { browserName: 'chromium', channel: 'msedge' } },
  ],
  webServer: transport === 'http' ? {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: false,
    timeout: 30_000,
  } : undefined,
});
