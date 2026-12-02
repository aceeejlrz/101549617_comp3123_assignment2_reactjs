/*
 * Session storage.
 *
 * The JWT is kept in localStorage so the session survives a page refresh. Trade-off:
 * any JavaScript running on this page (e.g. an XSS bug) could read it. The app limits that
 * risk by never rendering user data as HTML (React escapes it), never logging the token and
 * using short-lived tokens (JWT_EXPIRES_IN). A stronger option is an httpOnly, Secure,
 * SameSite cookie set by the backend, which page scripts cannot read.
 */

export const TOKEN_KEY = 'token';
const USER_KEY = 'user';
const EXPIRES_AT_KEY = 'token_expires_at';

function readJson(key) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveSession({ token, user, expiresAt }) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  if (expiresAt) localStorage.setItem(EXPIRES_AT_KEY, expiresAt);
  else localStorage.removeItem(EXPIRES_AT_KEY);
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(EXPIRES_AT_KEY);
}

const isExpired = (expiresAt) => {
  if (!expiresAt) return false;
  const time = new Date(expiresAt).getTime();
  return Number.isFinite(time) && time <= Date.now();
};

/** Returns the stored session, or null when there is none or the token has expired. */
export function loadSession() {
  const token = getToken();
  const user = readJson(USER_KEY);
  const expiresAt = localStorage.getItem(EXPIRES_AT_KEY);

  if (!token || !user) return null;
  if (isExpired(expiresAt)) {
    clearSession();
    return null;
  }
  return { token, user, expiresAt };
}
