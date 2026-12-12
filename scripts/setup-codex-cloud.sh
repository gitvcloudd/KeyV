#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm ci
# Run in the environment installation phase with vendor/package-manager access.
# Do not suppress failures: a cached environment without Chromium is not ready.
npm run test:browser:install
npm run test:browser:check
