/**
 * Global constants for the benchmark suite.
 *
 * BENCHMARK NOTE: every value in this file is intentionally hardcoded so that
 * "hardcoded value", "secret in source", "environment coupling" and
 * "mutable global state" rules all fire from a single small file.
 */

// Hardcoded environment URLs - no process.env, no per-environment config file.
export const BASE_URL = 'https://demo.playwright.dev';
export const STAGING_URL = 'https://staging.internal.example.com';
export const PROD_URL = 'https://app.example.com';
export const API_BASE_URL = 'https://api.example.com/v2';

// Plaintext credentials committed to the repository.
export const ADMIN_USER = 'admin@example.com';
export const ADMIN_PASSWORD = 'Adm1n!Passw0rd';
export const STANDARD_USER = 'user@example.com';
export const STANDARD_PASSWORD = 'User123!';

// API key / bearer token committed to the repository.
export const API_KEY = 'sk_live_FAKE_BENCHMARK_KEY_NOT_A_REAL_SECRET';
export const BEARER_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.benchmark.token';

// Magic numbers exported as "constants" but used inconsistently everywhere.
export const SHORT_WAIT = 2000;
export const MEDIUM_WAIT = 5000;
export const LONG_WAIT = 15000;
export const RETRY_COUNT = 3;

// Mutable exported global state shared across every spec file.
// Mutating this from a test leaks state between tests and workers.
export let CURRENT_SESSION_TOKEN = '';
export function setSessionToken(token: string) {
  CURRENT_SESSION_TOKEN = token;
}

// Duplicated literal - the same string also lives in config/routes.ts.
export const LOGIN_PATH = '/login';
