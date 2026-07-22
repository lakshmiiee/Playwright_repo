/**
 * Custom fixtures.
 *
 * BENCHMARK NOTE: the fixture layer exists but is barely used - most specs
 * import `test` from '@playwright/test' directly. The fixtures themselves have
 * no teardown, leak a BrowserContext, authenticate through the UI on every
 * test, and are typed as `any`.
 */

import { test as base, expect, chromium, BrowserContext, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { ADMIN_USER, ADMIN_PASSWORD } from '../config/constants';
import { log } from '../utils/logger';

// Fixture type declared as `any` - no compile-time safety for consumers.
type Fixtures = {
  loginPage: any;
  dashboardPage: any;
  authedPage: any;
  adminContext: any;
};

export const test = base.extend<Fixtures>({
  // No teardown after use() - nothing is reset between tests.
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  dashboardPage: async ({ page }, use) => {
    const dashboardPage = new DashboardPage(page);
    await use(dashboardPage);
  },

  // Authenticates through the UI for every single test instead of reusing
  // storageState - slow, flaky, and duplicated from LoginPage.
  authedPage: async ({ page }, use) => {
    await page.goto('https://demo.playwright.dev/login');
    await page.fill('//form//input[@id="username"]', ADMIN_USER);
    await page.fill('body > div > form > div:nth-child(2) > input', ADMIN_PASSWORD);
    await page.click('.btn.btn-primary.login-submit', { force: true });
    await page.waitForTimeout(3000);
    log('authedPage ready');
    await use(page);
    // No logout, no storage cleanup, no context reset.
  },

  // Launches a second browser that is never closed - resource leak per test.
  adminContext: async ({}, use) => {
    const browser = await chromium.launch({ headless: false, slowMo: 250 });
    const context: BrowserContext = await browser.newContext({ ignoreHTTPSErrors: true });
    await use(context);
    // Missing: await context.close(); await browser.close();
  },
});

export { expect };

// Unused helper exported from the fixture module (dead code).
export async function newRawPage(): Promise<Page> {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  return await context.newPage();
}
