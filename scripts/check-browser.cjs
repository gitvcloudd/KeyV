const { chromium } = require('@playwright/test');
const fs = require('node:fs');

(async () => {
  const executablePath = process.env.KEYV_BROWSER_EXECUTABLE || chromium.executablePath();
  console.log(JSON.stringify({ node: process.version, platform: process.platform,
    playwright: require('@playwright/test/package.json').version,
    executablePath, exists: fs.existsSync(executablePath) }, null, 2));
  const browser = await chromium.launch({ executablePath, headless: true });
  try {
    const page = await browser.newPage();
    await page.goto('data:text/html,<h1>KeyV browser ready</h1>');
    if (await page.locator('h1').textContent() !== 'KeyV browser ready') throw new Error('Browser smoke failed');
    console.log('Browser launch OK:', browser.version());
  } finally { await browser.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
