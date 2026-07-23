/**
 * global-setup.ts
 *
 * Performs a single authenticated login (API-first, falling back to a UI
 * login flow) and persists the resulting session via Playwright's
 * storageState so that every test in the suite runs already authenticated,
 * without repeating UI login steps.
 */

import { chromium, request, FullConfig } from '@playwright/test';

const STORAGE_STATE_PATH = 'auth.json';

const USERNAME = process.env.E2E_USERNAME || 'demo-user';
const PASSWORD = process.env.E2E_PASSWORD || 'demo-password';

async function globalSetup(config: FullConfig) {
  const baseURL = config.projects[0]?.use?.baseURL || 'https://demo.playwright.dev';

  // Try authenticating via the API first - it's faster and less flaky than
  // driving the UI for every test run.
  const apiContext = await request.newContext({ baseURL });

  try {
    const response = await apiContext.post('/api/login', {
      data: { username: USERNAME, password: PASSWORD },
    });

    if (response.ok()) {
      await apiContext.storageState({ path: STORAGE_STATE_PATH });
      await apiContext.dispose();
      return;
    }
  } catch {
    // API login unavailable or failed - fall back to UI login below.
  }

  await apiContext.dispose();

  // Fall back to a real UI login flow to establish the session.
  const browser = await chromium.launch();
  const context = await browser.newContext({ baseURL });
  const page = await context.newPage();

  await page.goto('/login');
  await page.getByLabel('Username').fill(USERNAME);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.waitForURL('**/dashboard');

  await context.storageState({ path: STORAGE_STATE_PATH });
  await browser.close();
}

export default globalSetup;
