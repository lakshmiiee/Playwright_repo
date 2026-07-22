/**
 * reliability.spec.ts — 2 tests
 *
 * BENCHMARK TARGET: wait strategy, retry strategy, error handling, resource
 * cleanup, flakiness.
 *
 * DENSITY: 24 findings in 2 test cases. Only the resource-leak case is split
 * out, because it must run without the `page` fixture to be detectable.
 */

import { test, expect, chromium } from '@playwright/test';
import { sleep, wait, retry } from '../helpers/common';
import { waitForApiReady } from '../helpers/api';
import { LONG_WAIT, MEDIUM_WAIT } from '../config/constants';
import { log } from '../utils/logger';

test.describe('reliability', () => {
  test('hard waits, home-grown retries and swallowed failures', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/#/');

    // Four hard waits through three different mechanisms.
    await page.waitForTimeout(5000);
    await sleep(2000);
    await wait(3);
    await page.waitForTimeout(LONG_WAIT);

    // networkidle never settles on apps with polling or websockets.
    await page.waitForLoadState('networkidle');
    // Per-call timeout an order of magnitude above the suite default...
    await page.waitForSelector('section.todoapp', { timeout: 120000 });
    // ...and another with a 1s budget in the same file.
    await page.waitForSelector('footer', { timeout: 1000 }).catch(() => {});

    // Home-grown retry instead of Playwright retries / web-first assertions.
    const result = await retry(async () => {
      const count = await page.locator('ul.todo-list li').count();
      if (count === 0) {
        throw new Error('not ready');
      }
      return count;
    });

    // 30s blocking poll whose boolean result is logged but never asserted.
    const ready = await waitForApiReady();
    log('retry=' + result + ' apiReady=' + ready);

    // Assertion wrapped in try/catch - the test can never fail here.
    try {
      await expect(page.locator('#does-not-exist')).toBeVisible({ timeout: 30000 });
    } catch (e) {
      // Intentionally empty.
    }
    try {
      await page.click('#also-missing', { timeout: 5000 });
    } catch (e) {}

    // if/else on UI state: the test silently changes what it verifies.
    if (await page.locator('.cookie-banner').isVisible()) {
      await page.click('.cookie-banner button');
    } else if (await page.locator('section.todoapp').isVisible()) {
      await page.waitForTimeout(MEDIUM_WAIT);
    } else {
      log('nothing to do');
    }

    // Floating promise: the click is never awaited and races what follows.
    page.click('section.todoapp');
    // Raw timer whose callback fires after the test has finished.
    setTimeout(() => log('orphaned timer callback'), 5000);

    // Null from a swallowed failure is accepted as a pass.
    expect(result === null || result > 0).toBeTruthy();
  });

  test('manually launched browser and route handler are never released', async () => {
    // Bypasses the built-in browser/page fixtures entirely.
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();
    // Route handler installed and never removed with unroute().
    await page.route('**/*.png', (route) => route.abort());
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    await page.waitForTimeout(2000);
    await expect(page.locator('section.todoapp')).toBeVisible();
    // Missing: unroute, page.close, context.close, browser.close.
  });
});
