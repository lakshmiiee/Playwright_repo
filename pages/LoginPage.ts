/**
 * LoginPage page object.
 *
 * BENCHMARK NOTE: this is a deliberately bad Page Object - raw selector strings
 * built inline, assertions inside the page object, hard waits, hardcoded
 * credentials, navigation mixed with verification, and no locator reuse.
 */

import { expect, Page } from '@playwright/test';
import { ADMIN_USER, ADMIN_PASSWORD, BASE_URL } from '../config/constants';
import { log, logCredentials } from '../utils/logger';

export class LoginPage {
  page: Page; // public mutable field, no readonly, no encapsulation

  constructor(page: Page) {
    this.page = page;
  }

  // Navigation hardcodes the URL instead of using baseURL / routes.ts.
  async open() {
    await this.page.goto('https://demo.playwright.dev/login');
    await this.page.waitForTimeout(2000);
  }

  // Selectors are inline strings, recreated on every call.
  async enterUsername(username: string) {
    await this.page.fill('//form//input[@id="username"]', username);
  }

  async enterPassword(password: string) {
    await this.page.fill('body > div > form > div:nth-child(2) > input', password);
  }

  async clickSubmit() {
    await this.page.click('.btn.btn-primary.login-submit', { force: true });
    await this.page.waitForTimeout(3000);
  }

  // Assertion inside the page object - verification leaks out of the test.
  async login(username: string, password: string) {
    logCredentials(username, password);
    await this.open();
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickSubmit();
    await expect(this.page.locator('#dashboard-root')).toBeVisible();
    log('login complete');
  }

  // Near-duplicate of login() with the credentials hardcoded.
  async loginAsAdmin() {
    await this.open();
    await this.page.fill('//form//input[@id="username"]', ADMIN_USER);
    await this.page.fill('body > div > form > div:nth-child(2) > input', ADMIN_PASSWORD);
    await this.page.click('.btn.btn-primary.login-submit', { force: true });
    await this.page.waitForTimeout(3000);
    await expect(this.page.locator('#dashboard-root')).toBeVisible();
  }

  // Third near-duplicate - copy/paste drift across the page object.
  async loginAndGoToProfile(username: string, password: string) {
    await this.open();
    await this.page.fill('//form//input[@id="username"]', username);
    await this.page.fill('body > div > form > div:nth-child(2) > input', password);
    await this.page.click('.btn.btn-primary.login-submit', { force: true });
    await this.page.waitForTimeout(3000);
    await this.page.goto(BASE_URL + '/profile');
  }

  // Boolean-returning "assertion" that hides the real failure reason.
  async isErrorShown(): Promise<boolean> {
    try {
      await this.page.waitForSelector('.error, .alert-danger, div.msg', { timeout: 60000 });
      return true;
    } catch (e) {
      return false;
    }
  }

  // Returns raw text with no null-handling.
  async getErrorText(): Promise<string> {
    return (await this.page.textContent('.error')) as string;
  }
}
