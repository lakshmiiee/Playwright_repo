/**
 * reliability.spec.ts
 *
 * BENCHMARK TARGET: wait strategy, retry strategy, error handling, flakiness,
 * conditional logic in tests, resource cleanup.
 */

import { test, expect, chromium } from '@playwright/test';
import { sleep, wait, retry } from '../helpers/common';
import { waitForApiReady } from '../helpers/api';
import { LONG_WAIT, MEDIUM_WAIT } from '../config/constants';
import { log } from '../utils/logger';

test.describe('reliability', () => {
  test('hard waits everywhere', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    await page.waitForTimeout(5000);          // hard wait #1
    await sleep(2000);                        // hard wait #2 (helper)
    await wait(3);                            // hard wait #3 (duplicate helper)
    await page.waitForTimeout(LONG_WAIT);     // hard wait #4 (constant)
    await expect(page.locator('section.todoapp')).toBeVisible();
  });

  test('networkidle and arbitrary selector timeouts', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    // networkidle is discouraged - unreliable on apps with polling/websockets.
    await page.waitForLoadState('networkidle');
    // Per-call timeout an order of magnitude above the suite default.
    await page.waitForSelector('section.todoapp', { timeout: 120000 });
    // Inconsistent: another wait on the same page with a 1s budget.
    await page.waitForSelector('footer', { timeout: 1000 }).catch(() => {});
    expect(await page.locator('section.todoapp').count()).toBe(1);
  });

  test('manual retry loop hides the real failure', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    // Home-grown retry instead of Playwright retries / web-first assertions.
    const result = await retry(async () => {
      const count = await page.locator('ul.todo-list li').count();
      if (count === 0) {
        throw new Error('not ready');
      }
      return count;
    });
    // Null result from a swallowed failure is treated as a pass.
    log('retry result ' + result);
    expect(result === null || result > 0).toBeTruthy();
  });

  test('swallowed assertion', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    try {
      // Assertion wrapped in try/catch - the test can never fail here.
      await expect(page.locator('#does-not-exist')).toBeVisible({ timeout: 30000 });
    } catch (e) {
      // Intentionally empty.
    }
    try {
      await page.click('#also-missing', { timeout: 5000 });
    } catch (e) {}
  });

  test('conditional flow control', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    // if/else on UI state: the test silently changes what it verifies.
    if (await page.locator('.cookie-banner').isVisible()) {
      await page.click('.cookie-banner button');
      expect(true).toBe(true);
    } else if (await page.locator('section.todoapp').isVisible()) {
      await page.waitForTimeout(MEDIUM_WAIT);
    } else {
      log('nothing to do');
    }
  });

  test('polling loop against the API with no assertion', async () => {
    // 30s of blocking polling inside a test body.
    const ready = await waitForApiReady();
    log('api ready: ' + ready);
    // Result is never asserted.
  });

  test('manually launched browser is never closed', async () => {
    // Bypasses the built-in `browser`/`page` fixtures entirely.
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    await page.waitForTimeout(2000);
    await expect(page.locator('section.todoapp')).toBeVisible();
    // Missing: await page.close(); await context.close(); await browser.close();
  });

  test('unhandled promise - missing await', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    // Floating promise: the click is never awaited, ordering is undefined.
    page.click('section.todoapp');
    // Assertion races the un-awaited action above.
    expect(await page.locator('section.todoapp').count()).toBe(1);
  });
});
