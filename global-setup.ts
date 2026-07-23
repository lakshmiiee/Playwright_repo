/**
 * global-setup.ts
 *
 * Performs a single authenticated login (preferring an API-based login,
 * falling back to UI login) and persists the resulting session via
 * Playwright's storageState so all specs can reuse it without repeating
 * UI login steps.
 */

import { chromium, request, FullConfig } from '@playwright/test';

const STORAGE_STATE_PATH = 'auth.json';

async function loginViaApi(baseURL: string): Promise<boolean> {
  try {
    const context = await request.newContext({ baseURL, ignoreHTTPSErrors: true });
    const response = await context.post('/api/login', {
      data: {
        username: process.env.TEST_USERNAME || 'standard_user',
        password: process.env.TEST_PASSWORD || 'secret_sauce',
      },
    });

    if (!response.ok()) {
      await context.dispose();
      return false;
    }

    await context.storageState({ path: STORAGE_STATE_PATH });
    await context.dispose();
    return true;
  } catch {
    return false;
  }
}

async function loginViaUi(baseURL: string): Promise<void> {
  const browser = await chromium.launch();
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await context.newPage();

  await page.goto(baseURL);
  await page.fill('#username', process.env.TEST_USERNAME || 'standard_user');
  await page.fill('#password', process.env.TEST_PASSWORD || 'secret_sauce');
  await page.click('#login-button');
  await page.waitForLoadState('networkidle');

  await context.storageState({ path: STORAGE_STATE_PATH });
  await browser.close();
}

export default async function globalSetup(config: FullConfig) {
  const baseURL = config.projects[0]?.use?.baseURL || 'https://demo.playwright.dev';

  const apiLoginSucceeded = await loginViaApi(baseURL);

  if (!apiLoginSucceeded) {
    await loginViaUi(baseURL);
  }
}
