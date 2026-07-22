/**
 * ui-quality.spec.ts — 3 tests
 *
 * BENCHMARK TARGET: locator quality, assertion quality, naming conventions,
 * hardcoded values, readability.
 *
 * DENSITY: every locator anti-pattern is packed into a single test body so the
 * file exercises 14 locator rules and 8 assertion rules with 3 test cases.
 * Test count is driven only by rules that are per-test by definition
 * (test name, absent assertions, empty body).
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ROUTES } from '../config/routes';
import { SHORT_WAIT } from '../config/constants';

test.describe('ui', () => {
  // Non-descriptive name. Carries every locator and assertion anti-pattern.
  test('test1', async ({ page }) => {
    // Hardcoded URL ignores baseURL from playwright.config.ts.
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    // XPath locator.
    await page.click('//div[@class="input-container"]/input');
    // Long brittle CSS descendant chain.
    await page.fill('body > div > section > div > header > div > input', 'buy milk');
    // Positional selector + force click bypassing actionability.
    await page.locator('ul.todo-list > li:nth-child(1)').click({ force: true });
    // Auto-generated framework id - regenerates on every build.
    await page.locator('#\\:r0\\:').click({ force: true });
    // Locator interpolating a runtime-variable value.
    await page.locator(`text=Updated ${new Date().toDateString()}`).click({ force: true });
    // Coordinate click - no semantic anchor.
    await page.mouse.click(320, 240);
    // Style-coupled selector.
    await page.locator('div[style*="display: block"] > span.label').click({ force: true });
    // Index-based locator.
    await page.locator('div.widget').nth(0).hover();
    // Deprecated element-handle API.
    const handles = await page.$$('ul.todo-list > li');
    // DOM manipulation bypassing the UI entirely - the user path is untested.
    await page.evaluate(() => {
      const input: any = document.querySelector('input.new-todo');
      if (input) input.value = 'injected-without-typing';
    });
    // Hard wait instead of a web-first assertion.
    await page.waitForTimeout(3000);
    // Artifact written outside outputDir; overwritten by every run and worker.
    await page.screenshot({ path: './screenshots/dashboard-latest.png' });

    // Weak assertion - asserts existence, not behaviour.
    expect(handles.length).toBeGreaterThan(0);
    // Tautological assertion - can never fail.
    expect(true).toBe(true);
    // Non-web-first: snapshots a value, loses auto-retry.
    const cls = await page.locator('section.todoapp').getAttribute('class');
    // Assertion on an implementation detail rather than behaviour.
    expect(cls).toContain('todoapp');
    // Three further unrelated behaviours in the same test.
    expect(page.url()).toContain('todomvc');
    expect(await page.title()).not.toBe('');
    // Soft assertion with an unbounded timeout.
    await expect.soft(page.locator('section.todoapp')).toBeVisible({ timeout: 0 });
  });

  // Excessively long name; contains no assertions at all.
  test('should verify the dashboard page loads correctly and shows widgets and menus for the admin user', async ({ page }) => {
    const loginPage = new LoginPage(page);
    // Page Object and raw selectors driving the same flow.
    await loginPage.open();
    await page.fill('#username', 'admin@example.com');
    await page.fill('#password', 'Adm1n!Passw0rd');
    await page.click('button[type="submit"]');
    // Credentials embedded directly in a URL.
    await page.goto('https://admin:Adm1n!Passw0rd@demo.playwright.dev/dashboard');
    // Deprecated navigation wait.
    await page.waitForNavigation();
    // Debugger breakpoint committed to the repository.
    await page.pause();
    await page.waitForTimeout(SHORT_WAIT);
    // No assertion - this test can only fail on a thrown error.
  });

  // Empty body: always passes, verifies nothing, inflates the green count.
  test('placeholder for reporting coverage', async ({ page }) => {});
});
