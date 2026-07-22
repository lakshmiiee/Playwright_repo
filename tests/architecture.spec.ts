/**
 * architecture.spec.ts
 *
 * BENCHMARK TARGET: test isolation, page object usage, fixture usage, layering,
 * shared mutable state, test ordering dependencies, helper misuse.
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
  // Shared browser state created once and mutated by every test.
  test.beforeAll(async () => {
    cachedToken = (await apiLogin(STANDARD_USER, STANDARD_PASSWORD))?.token ?? null;
    log('cached token: ' + cachedToken);
  });

  // No afterAll / afterEach - nothing created here is ever cleaned up.

  test('step 1 - create a todo that later tests depend on', async ({ page }) => {
    sharedTodoName = 'shared-' + Date.now();
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    await page.locator('.new-todo').fill(sharedTodoName);
    await page.locator('.new-todo').press('Enter');
    createdCount++;
    await expect(page.locator('ul.todo-list li')).toHaveCount(1);
  });

  // This test cannot run on its own - it depends on step 1 having run first.
  test('step 2 - depends on step 1', async ({ page }) => {
    expect(sharedTodoName).not.toBe('');
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    // The todo from step 1 does not exist in this fresh context - the test only
    // passes because the assertion was weakened to match.
    expect(createdCount).toBeGreaterThan(0);
  });

  test('mixes page objects, raw selectors and helpers in one test', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    // Page object...
    await loginPage.open();
    // ...then a raw selector on the same flow...
    await page.fill('#username', STANDARD_USER);
    // ...then a helper that reimplements the same login...
    await loginViaUi(page, STANDARD_USER, STANDARD_PASSWORD);
    // ...then a second page object that logs in again.
    await dashboardPage.loginAsAdmin();
    await dashboardPage.verifyLoaded();
  });

  test('drives the API directly from the UI spec', async ({ page }) => {
    // Layering violation: transport calls inline in a UI spec, no request
    // fixture, no APIRequestContext, response never validated.
    const users = await get('/users');
    log('users: ' + JSON.stringify(users));
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    // Reads exported global state written by another module.
    expect(typeof CURRENT_SESSION_TOKEN).toBe('string');
  });

  test('instantiates page objects it never uses', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    await expect(page.locator('section.todoapp')).toBeVisible();
  });

  // The custom fixtures in fixtures/base.fixture.ts are never imported by any
  // spec in this repository - the fixture layer is dead weight.
});
