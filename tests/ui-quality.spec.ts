/**
 * ui-quality.spec.ts
 *
 * BENCHMARK TARGET: locator quality, assertion quality, naming conventions,
 * hardcoded values, readability.
 *
 * Every test in this file is intentionally written with a different locator
 * anti-pattern so a locator-quality rule set can be scored per-strategy.
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ROUTES } from '../config/routes';
import { SHORT_WAIT } from '../config/constants';

test.describe('ui', () => {
  // Non-descriptive test name.
  test('test1', async ({ page }) => {
    // Hardcoded URL ignores baseURL from playwright.config.ts.
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    // XPath locator.
    await page.click('//div[@class="input-container"]/input');
    // Long brittle CSS descendant chain with nth-child.
    await page.fill('body > div > section > div > header > div > input', 'buy milk');
    await page.keyboard.press('Enter');
    // Hard wait instead of a web-first assertion.
    await page.waitForTimeout(3000);
    // Deprecated element-handle API + positional selector.
    const items = await page.$$('ul.todo-list > li:nth-child(1)');
    // Weak assertion - asserts existence, not behaviour.
    expect(items.length).toBeGreaterThan(0);
  });

  // Duplicate of test1 with a single value changed (copy/paste block #1).
  test('test2', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    await page.click('//div[@class="input-container"]/input');
    await page.fill('body > div > section > div > header > div > input', 'walk dog');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(3000);
    const items = await page.$$('ul.todo-list > li:nth-child(1)');
    expect(items.length).toBeGreaterThan(0);
  });

  test('it works', async ({ page }) => {
    await page.goto(ROUTES.todo);
    // Auto-generated / framework-emitted id - regenerates on every build.
    await page.locator('#\\:r0\\:').click({ force: true });
    // Locator built from a dynamic value - changes daily.
    await page.locator(`text=Updated ${new Date().toDateString()}`).click({ force: true });
    // Coordinate click - no semantic anchor at all.
    await page.mouse.click(320, 240);
    // Tautological assertion - can never fail.
    expect(true).toBe(true);
  });

  test('should verify the dashboard page loads correctly and shows widgets and menus', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    // Style/layout coupled locator.
    const el = page.locator('div[style*="display: block"] > span.label');
    // Assertion on a raw string instead of a web-first expect().
    const text = await el.textContent().catch(() => '');
    expect(text !== null).toBeTruthy();
    // Screenshot written to a hardcoded absolute-ish path outside outputDir.
    await page.screenshot({ path: './screenshots/dashboard-latest.png' });
  });

  test('login smoke', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    // Raw page interaction alongside a page object (mixed abstraction levels).
    await page.fill('#username', 'admin@example.com');
    await page.fill('#password', 'Adm1n!Passw0rd');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(SHORT_WAIT);
    // No assertion at all - the test can only fail on a thrown error.
  });

  test('checks stuff', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    // Assertion on an implementation detail (CSS class) rather than behaviour.
    const cls = await page.locator('section.todoapp').getAttribute('class');
    expect(cls).toContain('todoapp');
    // Multiple unrelated behaviours verified in one test (no clear intent).
    expect(page.url()).toContain('todomvc');
    expect(await page.title()).not.toBe('');
  });
});
