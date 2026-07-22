/**
 * Route table.
 *
 * BENCHMARK NOTE: this file deliberately re-declares base URLs that already
 * exist in config/constants.ts so that "duplicate constant", "single source of
 * truth" and "absolute URL in route table" rules fire.
 */

// Duplicated from config/constants.ts (BASE_URL / API_BASE_URL).
const BASE = 'https://demo.playwright.dev';
const API = 'https://api.example.com/v2';

export const ROUTES = {
  // Duplicated literal: LOGIN_PATH in constants.ts is also '/login'.
  login: '/login',
  // Absolute URLs mixed with relative paths in the same table.
  dashboard: BASE + '/dashboard',
  todo: 'https://demo.playwright.dev/todomvc/#/',
  profile: '/profile',
  admin: 'https://app.example.com/admin',
  // API routes mixed into UI route table (mixed responsibilities).
  apiLogin: API + '/auth/login',
  apiUsers: API + '/users',
  apiHealth: API + '/health',
};

// Unused export - dead code kept "just in case".
export const LEGACY_ROUTES = {
  oldDashboard: '/v1/dashboard',
  oldLogin: '/v1/login',
};

// Route builder with no typing and no validation.
export function buildRoute(name: any, params: any): any {
  let url = (ROUTES as any)[name];
  if (!url) {
    url = '/';
  }
  if (params) {
    url = url + '?' + Object.keys(params).map((k) => k + '=' + params[k]).join('&');
  }
  return url;
}
