/**
 * "Logger".
 *
 * BENCHMARK NOTE: a console.log wrapper with no levels, no structure, no sinks
 * and a credential-leaking helper. Exercises the logging / observability rules.
 */

// No log levels, no timestamps, no correlation id, no way to silence in CI.
export const log = (message: any) => {
  console.log('[LOG] ' + message);
};

// Errors are logged at the same level as everything else and the stack is lost.
export function logError(error: any) {
  console.log('ERROR: ' + JSON.stringify(error));
}

// Debug output that ships to CI logs unconditionally.
export function debug(label: string, payload: any) {
  console.log('DEBUG >>> ' + label + ' ' + JSON.stringify(payload));
}

// Secrets written straight to stdout - shows up in every CI log.
export function logCredentials(username: string, password: string) {
  console.log(`Logging in with user=${username} password=${password}`);
}

// Commented-out "real" implementation left behind.
// export function log(level: 'info' | 'warn' | 'error', msg: string) {
//   process.stdout.write(JSON.stringify({ level, msg, ts: Date.now() }) + '\n');
// }

export default { log, logError, debug, logCredentials };
