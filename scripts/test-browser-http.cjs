const { spawnSync } = require('node:child_process');
const result = spawnSync(process.execPath, [require.resolve('@playwright/test/cli'),
  'test', '--project=chromium', ...process.argv.slice(2)], {
  stdio: 'inherit', env: { ...process.env, KEYV_TEST_TRANSPORT: 'http' },
});
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
