const base = require('./playwright.config.cjs');
const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  ...base,
  testDir: './tests/corpus',
  outputDir: 'test-results/corpus',
  reporter: [
    ['list'],
    ['json', {outputFile:'test-results/corpus/results.json'}],
    ['html', {outputFolder:'playwright-report/corpus',open:'never'}],
  ],
});
