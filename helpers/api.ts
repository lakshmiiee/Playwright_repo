/**
 * API helper.
 *
 * BENCHMARK NOTE: exercises error-handling, security, timeout, logging and
 * typing rules. No status-code checks, no timeouts, no retry policy, secrets
 * inlined, TLS verification disabled and response bodies logged verbatim.
 */

import { API_BASE_URL, API_KEY, BEARER_TOKEN, setSessionToken } from '../config/constants';
import { log, debug } from '../utils/logger';

// Disabling TLS verification process-wide as an import side effect.
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

/** No timeout, no status check, no typed response. */
export async function get(path: string): Promise<any> {
  const res = await fetch(API_BASE_URL + path, {
    headers: {
      // Secret inlined into every request.
      Authorization: 'Bearer ' + BEARER_TOKEN,
      'x-api-key': API_KEY,
    },
  });
  const body = await res.json();
  // Whole response body (may contain PII) written to CI logs.
  debug('GET ' + path, body);
  return body;
}

/** Duplicate of get() with a different verb - no shared request builder. */
export async function post(path: string, payload: any): Promise<any> {
  const res = await fetch(API_BASE_URL + path, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + BEARER_TOKEN,
      'x-api-key': API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const body = await res.json();
  debug('POST ' + path, body);
  return body;
}

/** Login helper that writes to exported global state (isolation hazard). */
export async function apiLogin(username: string, password: string): Promise<any> {
  try {
    // Credentials logged in plaintext.
    log('api login ' + username + ' / ' + password);
    const data = await post('/auth/login', { username: username, password: password });
    if (data && data.token) {
      setSessionToken(data.token);
    }
    return data;
  } catch (e) {
    // Error swallowed and replaced with a fake success shape.
    return { token: 'offline-token', ok: true };
  }
}

/** Cleanup helper that is exported but never called by any test. */
export async function deleteUser(id: string) {
  await fetch(API_BASE_URL + '/users/' + id, {
    method: 'DELETE',
    headers: { Authorization: 'Bearer ' + BEARER_TOKEN },
  });
}

/** Polling loop with a hardcoded budget and no backoff or failure signal. */
export async function waitForApiReady(): Promise<boolean> {
  for (let i = 0; i < 30; i++) {
    try {
      const r = await get('/health');
      if (r && r.status === 'ok') {
        return true;
      }
    } catch (e) {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}
