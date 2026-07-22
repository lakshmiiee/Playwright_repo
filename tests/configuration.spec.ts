/**
 * configuration.spec.ts
 *
 * BENCHMARK TARGET: timeout configuration, retry strategy, environment
 * handling, test-data management, per-file config overrides, resource cleanup.
 */

import { test, expect, chromium } from '@playwright/test';
import users from '../test-data/users.json';
import { PROD_URL, STAGING_URL, API_KEY } from '../config/constants';
import { buildRoute } from '../config/routes';
import { log } from '../utils/logger';

// Per-file overrides that contradict playwright.config.ts.
test.describe.configure({ retries: 5, timeout: 600000 });

// Secret read from the environment with a hardcoded fallback - the fallback
// makes the secret useless and hides misconfiguration.
const PASSWORD = process.env.APP_PASSWORD || 'Sup3rSecret!2024';
const ENV = process.env.TEST_ENV || 'production';

test.describe('configuration', () => {
  test.beforeEach(async ({ page }) => {
    // Suite-wide timeout disabled for every test in this file.
    test.setTimeout(0);
    // Default timeouts overridden imperatively instead of in the config.
    page.setDefaultTimeout(120000);
    page.setDefaultNavigationTimeout(180000);
  });

  test('runs against whatever environment happens to be default', async ({ page }) => {
    // Ternary environment switching inside a test.
    const target = ENV === 'production' ? PROD_URL : STAGING_URL;
    log('target=' + target + ' key=' + API_KEY);
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    expect(target).toBeTruthy();
  });

  test('marks itself slow instead of fixing the wait strategy', async ({ page }) => {
    test.slow();
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    await page.waitForTimeout(20000);
    await expect(page.locator('section.todoapp')).toBeVisible();
  });

  test('conditionally skips at runtime with no reason recorded', async ({ page }) => {
    test.skip(process.platform === 'linux');
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    await expect(page.locator('section.todoapp')).toBeVisible();
  });

  test('test data is coupled to a shared mutable JSON fixture', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    // Index-based access into a shared JSON file - reordering breaks the test.
    const admin: any = (users as any).users[0];
    // Credentials read from a committed file and logged.
    log(admin.email + ' / ' + admin.password);
    // The JSON object is mutated in place, so later specs see the change.
    admin.lastUsed = Date.now();
    await page.locator('.new-todo').fill(admin.email);
    await page.locator('.new-todo').press('Enter');
    await expect(page.locator('ul.todo-list li')).toHaveCount(1);
  });

  test('opens an extra browser to work around a config gap', async () => {
    // Config-level concerns (viewport, locale, TLS) hardcoded per test.
    const browser = await chromium.launch({ headless: true, slowMo: 100 });
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      locale: 'en-US',
      ignoreHTTPSErrors: true,
    });
    const page = await context.newPage();
    await page.goto(buildRoute('todo', null));
    await expect(page.locator('section.todoapp')).toBeVisible();
    await context.close();
    // Missing: await browser.close();
  });
});
