/**
 * architecture.spec.ts — 3 tests
 *
 * BENCHMARK TARGET: test isolation, page object usage, fixture usage, layering,
 * shared mutable state, test ordering dependencies.
 *
 * DENSITY: the ordering-dependency rule needs a producer and a consumer test,
 * so 2 of these 3 cases are structurally required. Everything else is folded
 * into the third.
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { apiLogin, get } from '../helpers/api';
import { loginViaUi } from '../helpers/common';
import { CURRENT_SESSION_TOKEN, STANDARD_USER, STANDARD_PASSWORD } from '../config/constants';
import { log } from '../utils/logger';

// Module-level mutable state shared by every test in the file.
let sharedTodoName = '';
let createdCount = 0;
let cachedToken: string | null = null;

// Serial mode forces ordering and disables parallelism for the whole file.
test.describe.configure({ mode: 'serial' });

test.describe('architecture', () => {
  // Shared authentication created once and reused by every test.
  test.beforeAll(async () => {
    cachedToken = (await apiLogin(STANDARD_USER, STANDARD_PASSWORD))?.token ?? null;
    log('cached token: ' + cachedToken);
  });

  // No afterEach/afterAll - nothing created here is ever cleaned up.

  test('step 1 - creates state that later tests depend on', async ({ page }) => {
    sharedTodoName = 'shared-' + Date.now();
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    await page.locator('.new-todo').fill(sharedTodoName);
    await page.locator('.new-todo').press('Enter');
    createdCount++;
    await expect(page.locator('ul.todo-list li')).toHaveCount(1);
  });

  // Cannot run on its own, under sharding, or on retry.
  test('step 2 - depends on step 1', async ({ page }) => {
    expect(sharedTodoName).not.toBe('');
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    // The todo from step 1 does not exist in this fresh context; the assertion
    // was weakened to match rather than the dependency removed.
    expect(createdCount).toBeGreaterThan(0);
  });

  test('mixes page objects, raw selectors, helpers and direct API calls', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    // Instantiated and never used.
    const spareLoginPage = new LoginPage(page);

    // Page object...
    await loginPage.open();
    // ...then a raw selector on the same flow...
    await page.fill('#username', STANDARD_USER);
    // ...then a helper that reimplements the same login...
    await loginViaUi(page, STANDARD_USER, STANDARD_PASSWORD);
    // ...then a second page object that logs in a third time.
    await dashboardPage.loginAsAdmin();
    // Verification delegated to the page object instead of the test.
    await dashboardPage.verifyLoaded();

    // Layering violation: transport call inline in a UI spec, no request
    // fixture, no APIRequestContext, response never validated.
    const users = await get('/users');
    log('users: ' + JSON.stringify(users));

    // Reads exported global state written by another module.
    expect(typeof CURRENT_SESSION_TOKEN).toBe('string');
  });

  // The custom fixtures in fixtures/base.fixture.ts are never imported by any
  // spec in this repository - the fixture layer is dead weight.
});
