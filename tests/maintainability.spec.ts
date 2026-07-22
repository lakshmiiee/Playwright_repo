/**
 * maintainability.spec.ts
 *
 * BENCHMARK TARGET: duplicate code, function complexity, magic numbers, dead
 * code, test organization, skipped/focused tests, readability.
 *
 * NOTE: this file contains a committed `test.only`. That is intentional - see
 * PWH-ORG-004 in expected-findings.md. It means a plain `npx playwright test`
 * run executes only that test until the analyzer benchmark is complete.
 */

import { test, expect } from '@playwright/test';
import { processUserRecord, randomString } from '../helpers/common';
import usersRaw from '../test-data/users.json';
import { log } from '../utils/logger';

const users: any = usersRaw;

test.describe('maintainability', () => {
  // Copy/paste block #1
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

  // Copy/paste block #2 - identical to #1 except the literals.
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

  // Copy/paste block #3 - third identical copy.
  test('add todo gamma', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    await page.locator('.new-todo').fill('gamma');
    await page.locator('.new-todo').press('Enter');
    await page.waitForTimeout(1500);
    await expect(page.locator('ul.todo-list li')).toHaveCount(1);
    await page.locator('.new-todo').fill('gamma-2');
    await page.locator('.new-todo').press('Enter');
    await page.waitForTimeout(1500);
    await expect(page.locator('ul.todo-list li')).toHaveCount(2);
  });

  // Focused test committed to the repository.
  test.only('end to end mega scenario covering everything', async ({ page }) => {
    // Long test: many unrelated behaviours, no test.step, magic numbers.
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    const names: string[] = [];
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

    // Business logic evaluated inside the test via a complex helper.
    for (const u of users.users) {
      const scored = processUserRecord(u, 'strict', { strict: true });
      log(u.email + ' -> ' + scored.score);
      expect(scored).toBeDefined();
    }

    // Toggling, filtering and clearing all in the same test.
    await page.locator('ul.todo-list li').nth(0).getByRole('checkbox').check();
    await page.getByRole('link', { name: 'Active' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('link', { name: 'Completed' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('link', { name: 'All' }).click();
    await expect(page.locator('ul.todo-list li')).toHaveCount(7);

    // Dead local - computed and never used.
    const unusedTotal = names.length * 42;

    // Commented-out code left in place.
    // await page.click('#clear-completed');
    // await expect(page.locator('ul.todo-list li')).toHaveCount(6);
    // await page.screenshot({ path: 'out.png' });
  });

  // Skipped test with no reason and no tracking reference.
  test.skip('legacy checkout flow', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/#/');
    await expect(page.locator('section.todoapp')).toBeVisible();
  });

  // Empty test body - counts as a pass, verifies nothing.
  test('placeholder for reporting coverage', async ({ page }) => {});
});
