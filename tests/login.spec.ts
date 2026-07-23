/**
 * login.spec.ts
 *
 * Dedicated test that explicitly verifies the UI login flow itself.
 * This test intentionally does NOT rely on the shared storageState so it
 * can exercise the real login form end-to-end.
 */

import { test, expect } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('UI login flow', () => {
  test('user can log in via the UI', async ({ page, baseURL }) => {
    await page.goto(baseURL!);

    await page.fill('#username', process.env.TEST_USERNAME || 'standard_user');
    await page.fill('#password', process.env.TEST_PASSWORD || 'secret_sauce');
    await page.click('#login-button');

    await expect(page).not.toHaveURL(/login/);
    await expect(page.locator('.inventory_list, #inventory_container')).toBeVisible();
  });
});
