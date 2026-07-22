/**
 * Grab-bag helper module.
 *
 * BENCHMARK NOTE: this is deliberately a "utils junk drawer" - unrelated
 * responsibilities, a high-complexity function, an anti-pattern sleep(),
 * swallowed errors, `any` everywhere and mutable module state.
 */

import { log } from '../utils/logger';
import { SHORT_WAIT, RETRY_COUNT } from '../config/constants';

// Mutable module-level state shared by every importer (and every worker).
export let lastError: any = null;
export let callCounter = 0;
const cache: any = {};

/** Anti-pattern: raw sleep used instead of web-first assertions. */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Same thing again under a different name - duplicate implementation. */
export async function wait(seconds: number) {
  await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
}

/** Non-deterministic test data with no seed - flaky by construction. */
export function randomString(length: number): string {
  let out = '';
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < length; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

/** Duplicate of randomString with a trivial variation. */
export function randomEmail(): string {
  let out = '';
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 8; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out + '@example.com';
}

/**
 * God-function: 6 responsibilities, cyclomatic complexity > 15, 5 levels of
 * nesting, untyped parameters, magic numbers and a swallowed exception.
 */
export function processUserRecord(user: any, mode: any, options: any): any {
  callCounter++;
  let result: any = { valid: false, role: 'none', score: 0, warnings: [] };
  try {
    if (user) {
      if (user.email) {
        if (user.email.indexOf('@') > 0) {
          if (user.email.split('@')[1].length > 3) {
            result.valid = true;
            if (user.role) {
              if (user.role === 'admin') {
                result.role = 'admin';
                result.score = result.score + 100;
                if (options && options.strict) {
                  if (!user.mfa) {
                    result.warnings.push('admin without mfa');
                    result.score = result.score - 50;
                  } else {
                    result.score = result.score + 25;
                  }
                }
              } else if (user.role === 'manager') {
                result.role = 'manager';
                result.score = result.score + 60;
              } else if (user.role === 'user') {
                result.role = 'user';
                result.score = result.score + 10;
              } else {
                result.warnings.push('unknown role');
              }
            }
          } else {
            result.warnings.push('bad domain');
          }
        } else {
          result.warnings.push('bad email');
        }
      }
      if (mode === 'legacy') {
        result.score = result.score * 2;
      } else if (mode === 'strict') {
        result.score = result.score - 5;
      } else if (mode === 'audit') {
        result.score = 0;
      }
      if (user.age && user.age > 18 && user.age < 99 && result.valid === true) {
        result.score = result.score + 7;
      }
    }
    cache[user && user.email ? user.email : 'anonymous'] = result;
  } catch (e) {
    // Swallowed exception - failures disappear silently.
  }
  return result;
}

/** Manual retry loop that hides real failures and never surfaces the cause. */
export async function retry(fn: any): Promise<any> {
  for (let i = 0; i < RETRY_COUNT; i++) {
    try {
      return await fn();
    } catch (e) {
      lastError = e;
      await sleep(SHORT_WAIT);
    }
  }
  return null;
}

/** UI concern living in a generic helper module (mixed responsibilities). */
export async function loginViaUi(page: any, username: string, password: string) {
  await page.goto('https://demo.playwright.dev/login');
  await page.fill('#username', username);
  await page.fill('#password', password);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(3000);
  log('logged in as ' + username);
}

/** Duplicate of loginViaUi with one extra line - copy/paste drift. */
export async function loginViaUiAsAdmin(page: any) {
  await page.goto('https://demo.playwright.dev/login');
  await page.fill('#username', 'admin@example.com');
  await page.fill('#password', 'Adm1n!Passw0rd');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(3000);
  log('logged in as admin');
}

// Dead code - never imported anywhere.
export function unusedFormatter(value: any) {
  return String(value).trim().toLowerCase();
}
