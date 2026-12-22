// Explicit local opt-in. No screenshots, traces, videos, HTML/JSON reports,
// or automatic inclusion in the public corpus or evidence-upload workflows.
const {defineConfig}=require('@playwright/test');
const base=require('./playwright.config.cjs');
module.exports=defineConfig({
  ...base, testDir:'./tests/private-corpus', workers:1,
  outputDir:require('node:path').join(require('node:os').tmpdir(),'keyv-private-test-results'),
  reporter:[['list']],
  use:{...base.use,trace:'off',screenshot:'off',video:'off'},
});
