/**
 * global-setup.ts
 *
 * Runs once before all tests. Authenticates a user (via API where possible,
 * falling back to UI login) and persists the resulting session using
 * Playwright's storageState so individual specs no longer need to perform
 * a UI login themselves.
 */

import { chromium, request, FullConfig } from '@playwright/test';

const STORAGE_STATE_PATH = 'auth.json';

async function globalSetup(config: FullConfig) {
  const { baseURL } = config.projects[0].use;

  const username = process.env.E2E_USERNAME || 'standard_user';
  const password = process.env.E2E_PASSWORD || 'secret_sauce';

  // Try to authenticate via API first for speed and reliability.
  try {
    const apiContext = await request.newContext({ baseURL });
    const response = await apiContext.post('/api/login', {
      data: { username, password },
    });

    if (response.ok()) {
      await apiContext.storageState({ path: STORAGE_STATE_PATH });
      await apiContext.dispose();
      return;
    }

    await apiContext.dispose();
  } catch (error) {
    // API login unavailable or failed - fall back to UI login below.
  }

  // Fallback: perform a real UI login and capture the resulting session.
  const browser = await chromium.launch();
  const context = await browser.newContext({ baseURL });
  const page = await context.newPage();

  await page.goto('/login');
  await page.fill('#username', username);
  await page.fill('#password', password);
  await page.click('#login-button');
  await page.waitForURL('**/dashboard');

  await context.storageState({ path: STORAGE_STATE_PATH });
  await browser.close();
}

export default globalSetup;
