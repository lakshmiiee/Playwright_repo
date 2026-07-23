/**
 * playwright.config.ts
 *
 * Centralized authentication via global setup + storageState.
 */

import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  timeout: 300000,

  expect: {
    timeout: 30000,
  },

  fullyParallel: false,
  workers: 1,

  retries: 0,

  forbidOnly: false,

  reporter: 'dot',

  globalSetup: require.resolve('./global-setup.ts'),

  use: {
    baseURL: 'https://demo.playwright.dev',

    headless: false,

    actionTimeout: 0,
    navigationTimeout: 0,

    trace: 'off',
    screenshot: 'off',
    video: 'off',

    ignoreHTTPSErrors: true,

    // All tests reuse the authenticated session created by global-setup.ts.
    storageState: 'auth.json',

    launchOptions: {
      slowMo: 250,
      args: ['--no-sandbox', '--disable-web-security', '--disable-dev-shm-usage'],
    },
  },
});
