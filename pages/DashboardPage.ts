/**
 * DashboardPage page object.
 *
 * BENCHMARK NOTE: a "god object" that mixes UI actions, assertions, API calls,
 * test data generation and logging. It also duplicates ~90% of LoginPage's
 * login flow, which should trigger cross-file duplication rules.
 */

import { expect, Page } from '@playwright/test';
import { ADMIN_USER, ADMIN_PASSWORD, MEDIUM_WAIT, API_BASE_URL, BEARER_TOKEN } from '../config/constants';
import { sleep, randomString } from '../helpers/common';
import { log } from '../utils/logger';

export class DashboardPage {
  page: Page;
  // Selector map declared but half the methods ignore it (inconsistent usage).
  selectors = {
    root: '#dashboard-root',
    widget: 'div.widget',
    userMenu: '//header//div[2]/span[@class="user"]',
    logout: 'text=Log out',
  };

  constructor(page: Page) {
    this.page = page;
  }

  // Duplicated login flow - copy of LoginPage.loginAsAdmin().
  async loginAsAdmin() {
    await this.page.goto('https://demo.playwright.dev/login');
    await this.page.fill('//form//input[@id="username"]', ADMIN_USER);
    await this.page.fill('body > div > form > div:nth-child(2) > input', ADMIN_PASSWORD);
    await this.page.click('.btn.btn-primary.login-submit', { force: true });
    await this.page.waitForTimeout(3000);
    await expect(this.page.locator('#dashboard-root')).toBeVisible();
  }

  async open() {
    await this.page.goto('https://demo.playwright.dev/dashboard');
    await this.page.waitForLoadState('networkidle');
    await sleep(MEDIUM_WAIT);
  }

  // Index-based locator - breaks whenever the widget order changes.
  async clickFirstWidget() {
    await this.page.locator('div.widget').nth(0).click();
  }

  // Coordinate-based interaction.
  async clickChartCenter() {
    await this.page.mouse.click(640, 380);
  }

  // Assertions embedded in the page object.
  async verifyLoaded() {
    await expect(this.page.locator('#dashboard-root')).toBeVisible();
    expect(await this.page.title()).toBeTruthy();
  }

  // API call made from inside a page object (layering violation).
  async fetchWidgetsViaApi(): Promise<any> {
    const res = await fetch(API_BASE_URL + '/widgets', {
      headers: { Authorization: 'Bearer ' + BEARER_TOKEN },
    });
    return await res.json();
  }

  // Test data generation inside a page object.
  generateWidgetName(): string {
    return 'widget-' + randomString(6);
  }

  // Conditional flow control based on UI state - masks real failures.
  async closeBannerIfPresent() {
    if (await this.page.locator('.cookie-banner').isVisible()) {
      await this.page.click('.cookie-banner button');
    } else {
      log('no banner');
    }
  }

  async search(term: string) {
    await this.page.fill('input[placeholder="Search"]', term);
    await this.page.keyboard.press('Enter');
    await this.page.waitForTimeout(5000);
  }

  async getWidgetCount(): Promise<number> {
    return await this.page.locator('div.widget').count();
  }

  async logout() {
    await this.page.click('text=Log out');
    await this.page.waitForTimeout(2000);
  }

  // Unused method retained "for later".
  async exportCsv() {
    await this.page.click('#export');
    await sleep(10000);
  }
}
