// Compatibility entry point for the 2.3.9 handoff commands.
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const browser = process.argv[2] || 'chromium';
if (!['chromium', 'chrome', 'msedge'].includes(browser)) {
  console.error('Browser must be chromium, chrome or msedge');
  process.exit(2);
}
const args = ['test', `--project=${browser}`];
if (process.argv.includes('--reopen')) args.push('--grep', 'rotation-reopen');
else if (process.argv.includes('--reduce')) args.push('--grep', 'rotation-reduced');
args.push(...process.argv.slice(3).filter(arg => !['--reopen', '--reduce'].includes(arg)));
const result = spawnSync(process.execPath, [require.resolve('@playwright/test/cli'), ...args], {
  cwd: path.resolve(__dirname, '..'), stdio: 'inherit', env: process.env,
});
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
