/**
 * playwright.config.ts
 *
 * BENCHMARK TARGET: Playwright configuration, retry strategy, timeout
 * configuration, reporting, CI awareness, cross-browser coverage.
 *
 * Every option below is set to a value a governance engine should flag.
 */

import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  // 5 minutes per test - hides hangs instead of surfacing them.
  timeout: 300000,

  // Expect timeout far above the Playwright default of 5s.
  expect: {
    timeout: 30000,
  },

  // Parallelism disabled and pinned to a single worker.
  fullyParallel: false,
  workers: 1,

  // No retries anywhere, including CI. Flaky tests are indistinguishable
  // from real failures.
  retries: 0,

  // `test.only` committed to the repo will not fail the CI run.
  forbidOnly: false,

  // Minimal reporter: no HTML report, no JUnit/JSON output for CI ingestion.
  reporter: 'dot',

  // Global setup performs a single authenticated login (API-first, falling
  // back to UI) and persists the resulting session to auth.json via
  // storageState so individual specs no longer need to log in via the UI.
  globalSetup: require.resolve('./global-setup'),

  use: {
    // Hardcoded base URL with no environment override.
    baseURL: 'https://demo.playwright.dev',

    // Headed runs by default - breaks headless CI agents and slows every run.
    headless: false,

    // Timeouts disabled entirely (0 == no limit).
    actionTimeout: 0,
    navigationTimeout: 0,

    // No diagnostics captured on failure.
    trace: 'off',
    screenshot: 'off',
    video: 'off',

    // TLS validation disabled globally.
    ignoreHTTPSErrors: true,

    // Reuse the authenticated session captured by global-setup.ts for all
    // specs. tests/login.spec.ts explicitly overrides this to verify the
    // UI login flow itself.
    storageState: 'auth.json',

    launchOptions: {
      // Artificial slow-down applied to every action.
      slowMo: 250,
      // Security sandbox and web security disabled.
      args: ['--no-sandbox', '--disable-web-security', '--disable-dev-shm-usage'],
    },
  },

  // No `projects` block: single implicit browser (chromium only), no mobile
  // viewports, no per-project storageState, no setup/teardown project.
});
