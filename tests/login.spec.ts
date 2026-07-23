/**
 * tests/login.spec.ts
 *
 * Dedicated test that explicitly verifies the UI login flow itself. All
 * other specs assume an already-authenticated context (via the storageState
 * produced by global-setup.ts) and skip this UI login step entirely.
 */

import { test, expect } from '@playwright/test';

const USERNAME = process.env.E2E_USERNAME || 'demo-user';
const PASSWORD = process.env.E2E_PASSWORD || 'demo-password';

// This test intentionally starts with a clean, unauthenticated context so it
// can validate the actual login UI flow, rather than relying on the shared
// storageState used by every other spec.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login flow', () => {
  test('user can log in via the UI', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Username').fill(USERNAME);
    await page.getByLabel('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Log in' }).click();

    await page.waitForURL('**/dashboard');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  });

  test('shows an error for invalid credentials', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Username').fill('invalid-user');
    await page.getByLabel('Password').fill('wrong-password');
    await page.getByRole('button', { name: 'Log in' }).click();

    await expect(page.getByText('Invalid username or password')).toBeVisible();
  });
});
