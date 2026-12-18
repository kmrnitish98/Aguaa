/**
 * http.js — Core HTTP transport layer.
 *
 * Improvements over the original client.js:
 *  1. AbortController support — callers can cancel in-flight requests
 *  2. Automatic retry on transient 5xx errors (exponential backoff)
 *  3. Request timeout via AbortSignal
 *  4. Global 401 interception — publishes an event that AuthContext handles
 *  5. Structured logging via lib/logger
 *  6. JSON parsing safety (non-JSON responses handled gracefully)
 *
 * Usage:
 *   import { http, createAbortController } from './http';
 *   const { signal, abort } = createAbortController();
 *   const data = await http('/biodata/public', { signal });
 *   // In cleanup: abort();
 */

import { API_URL } from '@/config/env';
import logger from '@/lib/logger';
import { RETRY, TIMEOUTS } from '@/constants/limits';

// ── Global 401 event ────────────────────────────────────────────────────────
// AuthContext listens for this to redirect to /login without circular imports.
export const AUTH_EXPIRED_EVENT = 'aguaa:auth:expired';

const dispatchAuthExpired = () => {
  window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
};

// ── Abort controller helper ─────────────────────────────────────────────────
/**
 * Creates an AbortController with an optional timeout.
 * @param {number} timeoutMs — auto-aborts after this many ms (default: API_REQUEST_MS)
 * @returns {{ signal: AbortSignal, abort: () => void, clear: () => void }}
 */
export const createAbortController = (timeoutMs = TIMEOUTS.API_REQUEST_MS) => {
  const controller = new AbortController();
  let didTimeout = false;
  const timer = setTimeout(() => {
    didTimeout = true;
    controller.abort('timeout');
  }, timeoutMs);
  return {
    signal: controller.signal,
    abort:  () => { clearTimeout(timer); controller.abort('cancelled'); },
    clear:  () => clearTimeout(timer),
    /** True when the abort was caused by the internal timeout (not user cancellation). */
    get timedOut() { return didTimeout; },
  };
};

// ── Retry helper ────────────────────────────────────────────────────────────
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Exponential backoff: 800ms, 1600ms, 3200ms...
 */
const retryDelay = (attempt) =>
  RETRY.BASE_DELAY_MS * Math.pow(2, attempt);

// ── Endpoint-specific timeout overrides ─────────────────────────────────────
// Some endpoints (e.g. forgot-password) involve sending email on the backend
// and can be slow, especially on free-tier hosting with cold starts.
const SLOW_ENDPOINTS = ['/auth/forgot-password', '/auth/reset-password', '/auth/signup', '/trust/code', '/trust/submit'];
const getTimeoutForEndpoint = (endpoint) =>
  SLOW_ENDPOINTS.some((ep) => endpoint.startsWith(ep))
    ? TIMEOUTS.API_REQUEST_MS * 2   // 30 s for slow endpoints
    : TIMEOUTS.API_REQUEST_MS;      // 15 s default

// ── Core http function ──────────────────────────────────────────────────────
/**
 * @param {string} endpoint — relative path, e.g. '/auth/me'
 * @param {RequestInit & { _attempt?: number }} options
 * @returns {Promise<any>} parsed JSON response
 * @throws {{ message: string, status: number }}
 */
export const http = async (endpoint, options = {}) => {
  const { _attempt = 0, signal, ...fetchOptions } = options;

  const url = `${API_URL}${endpoint}`;

  // Merge caller signal with a timeout signal
  const timeoutCtrl = createAbortController(getTimeoutForEndpoint(endpoint));
  const combinedSignal = signal
    ? AbortSignal.any
      ? AbortSignal.any([signal, timeoutCtrl.signal])   // modern browsers
      : signal                                            // fallback: use caller's signal
    : timeoutCtrl.signal;

  const headers = {
    'Content-Type': 'application/json',
    ...(fetchOptions.headers || {}),
  };

  let res;
  try {
    res = await fetch(url, {
      ...fetchOptions,
      headers,
      credentials: 'include',
      signal: combinedSignal,
    });
  } catch (err) {
    timeoutCtrl.clear();

    // Check if error was caused by a timeout
    const isTimeout =
      timeoutCtrl.timedOut ||
      err === 'timeout' ||
      err?.name === 'TimeoutError' ||
      err?.code === 'TIMEOUT' ||
      (err?.name === 'AbortError' && timeoutCtrl.timedOut);

    if (isTimeout) {
      const abortErr = new Error('Request timed out. Please try again.');
      abortErr.status = 0;
      abortErr.code   = 'TIMEOUT';
      logger.apiError(endpoint, abortErr);
      throw abortErr;
    }

    if (err?.name === 'AbortError' || err === 'cancelled') {
      const abortErr = new Error('Request was cancelled.');
      abortErr.status = 0;
      abortErr.code   = 'ABORTED';
      throw abortErr;
    }

    // Network / CORS / offline failure
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    const netMessage = isOffline
      ? 'No internet connection. Please check your network.'
      : 'Unable to connect to the server. Please check your network or try again later.';
    const netErr = new Error(netMessage);
    netErr.status = 0;
    netErr.code   = isOffline ? 'OFFLINE' : 'NETWORK_ERROR';
    logger.apiError(endpoint, err);
    throw netErr;
  } finally {
    timeoutCtrl.clear();
  }

  // ── Parse response ───────────────────────────────────────────
  let data;
  try {
    const text = await res.text();
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: 'Server returned an unexpected response.' };
  }

  // ── 401 — session expired ────────────────────────────────────────────
  if (res.status === 401) {
    // Don't dispatch auth:expired for ANY /auth/* route.
    // Auth routes (/auth/google, /auth/login, /auth/me) all handle
    // their own 401s at the call site. Dispatching here would cause
    // a global logout while the user is actively trying to log in.
    const isAuthRoute = endpoint.startsWith('/auth/');
    if (!isAuthRoute) {
      logger.warn('Session expired — dispatching auth:expired', { context: 'http', data: endpoint });
      dispatchAuthExpired();
    }
    const err = new Error(data.message || 'Your session has expired. Please sign in again.');
    err.status = 401;
    throw err;
  }

  // ── 5xx — retry with backoff ─────────────────────────────────
  // Non-idempotent auth mutations (forgot-password, login, signup) should NOT auto-retry on 5xx errors
  const isAuthMutation = endpoint.startsWith('/auth/') && fetchOptions.method && fetchOptions.method !== 'GET';
  if (!isAuthMutation && RETRY.RETRYABLE_STATUSES.has(res.status) && _attempt < RETRY.MAX_ATTEMPTS) {
    const delay = retryDelay(_attempt);
    logger.warn(
      `${res.status} from ${endpoint} — retrying in ${delay}ms (attempt ${_attempt + 1}/${RETRY.MAX_ATTEMPTS})`,
      { context: 'http' }
    );
    await sleep(delay);
    return http(endpoint, { ...fetchOptions, signal, _attempt: _attempt + 1 });
  }

  // ── Other non-OK status ──────────────────────────────────────
  if (!res.ok) {
    const err = new Error(data.message || 'Request failed');
    err.status = res.status;
    err.data   = data;
    logger.apiError(endpoint, err);
    throw err;
  }

  return data;
};

export default http;
