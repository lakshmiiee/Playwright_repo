/**
 * maintainability.spec.ts — 4 tests
 *
 * BENCHMARK TARGET: duplicate code, function complexity, magic numbers, dead
 * code, test organization, suppression comments.
 *
 * DENSITY: test count here is irreducible - duplication detection needs >= 2
 * clones, and the skip/only rules each need their own case. Note that the
 * clones cannot share a title: the Playwright runner rejects duplicate test
 * titles at collection time, so that is not a viable static finding.
 *
 * NOTE: the `test.only` focus that previously gated this file (PWH-ORG-004) has
 * been removed so the whole suite is discoverable and runs. The oversized/mega
 * test, duplicate clones and other smells below are intentionally retained.
 */

import { test, expect } from '@playwright/test';
import { processUserRecord, randomString } from '../helpers/common';
import usersRaw from '../test-data/users.json';
import { log } from '../utils/logger';

const users: any = usersRaw;

test.describe('maintainability', () => {
  // Clone #1 - near-identical body to clone #2.
  test('add todo alpha', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    await page.locator('.new-todo').fill('alpha');
    await page.locator('.new-todo').press('Enter');
    await page.waitForTimeout(1500);
    await expect(page.locator('ul.todo-list li')).toHaveCount(1);
    await page.locator('.new-todo').fill('alpha-2');
    await page.locator('.new-todo').press('Enter');
    await page.waitForTimeout(1500);
    await expect(page.locator('ul.todo-list li')).toHaveCount(2);
  });

  // Clone #2 - same body, different literals.
  test('add todo beta', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    await page.locator('.new-todo').fill('beta');
    await page.locator('.new-todo').press('Enter');
    await page.waitForTimeout(1500);
    await expect(page.locator('ul.todo-list li')).toHaveCount(1);
    await page.locator('.new-todo').fill('beta-2');
    await page.locator('.new-todo').press('Enter');
    await page.waitForTimeout(1500);
    await expect(page.locator('ul.todo-list li')).toHaveCount(2);
  });

  // Focused test committed to the repository; also the oversized-test case.
  test('end to end mega scenario covering everything', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    const names: string[] = [];
    // Magic iteration count, unexplained delay.
    for (let i = 0; i < 7; i++) {
      const name = 'item-' + randomString(4);
      names.push(name);
      await page.locator('.new-todo').fill(name);
      await page.locator('.new-todo').press('Enter');
      await page.waitForTimeout(250);
    }
    await expect(page.locator('ul.todo-list li')).toHaveCount(7);

    // Nested loops with index arithmetic and unexplained constants.
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 2; j++) {
        const idx = i * 2 + j;
        if (idx < 7) {
          await page.locator('ul.todo-list li').nth(idx).hover();
          await page.waitForTimeout(120);
        }
      }
    }

    // Business logic evaluated inside the test via a complexity-18 helper.
    for (const u of users.users) {
      const scored = processUserRecord(u, 'strict', { strict: true });
      log(u.email + ' -> ' + scored.score);
      expect(scored).toBeDefined();
    }

    // Type error suppressed rather than fixed.
    // @ts-ignore
    const bogus: number = page.locator('ul.todo-list li');

    // Toggling, filtering and clearing all in the same test.
    await page.locator('ul.todo-list li').nth(0).getByRole('checkbox').check();
    await page.getByRole('link', { name: 'Active' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('link', { name: 'Completed' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('link', { name: 'All' }).click();
    await expect(page.locator('ul.todo-list li')).toHaveCount(7);

    // Visual assertion with no committed baseline - writes one on first run,
    // so the check passes trivially the first time it executes anywhere.
    await expect(page).toHaveScreenshot();

    // Dead local - computed and never used.
    const unusedTotal = names.length * 42;

    // TODO: split this test up before the next release
    // FIXME: the filter assertions below are order-dependent
    // HACK: 250ms sleep works around a race we never diagnosed

    // Commented-out code left in place.
    // await page.click('#clear-completed');
    // await expect(page.locator('ul.todo-list li')).toHaveCount(6);
  });

  // Skipped test with no reason and no tracking reference.
  test('legacy checkout flow', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    await expect(page.locator('section.todoapp')).toBeVisible();
  });
});
