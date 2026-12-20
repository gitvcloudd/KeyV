const {spawnSync} = require('node:child_process');
const {join} = require('node:path');
const result = spawnSync(process.execPath, [join(__dirname, 'ci-smoke.cjs'), ...process.argv.slice(2)], {
  stdio: 'inherit', env: {...process.env, KEYV_TEST_TRANSPORT:'http'},
});
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
