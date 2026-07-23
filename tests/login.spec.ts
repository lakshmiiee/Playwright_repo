/**
 * tests/login.spec.ts
 *
 * Dedicated test that explicitly verifies the UI login flow itself.
 * This spec intentionally does NOT rely on the shared storageState so it
 * can exercise the real login form end-to-end. All other specs assume an
 * already-authenticated context via playwright.config.ts's
 * `use.storageState` and skip this step.
 */

import { test, expect } from '@playwright/test';

test.describe('Login', () => {
  // Start each test in this file with no stored session so the login
  // form is actually exercised.
  test.use({ storageState: { cookies: [], origins: [] } });

  test('user can log in via the UI', async ({ page }) => {
    await page.goto('/login');

    await page.fill('#username', process.env.E2E_USERNAME || 'standard_user');
    await page.fill('#password', process.env.E2E_PASSWORD || 'secret_sauce');
    await page.click('#login-button');

    await page.waitForURL('**/dashboard');
    await expect(page).toHaveURL(/dashboard/);
  });
});
