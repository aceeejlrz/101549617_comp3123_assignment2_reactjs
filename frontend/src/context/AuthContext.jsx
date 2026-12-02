import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { loginUser } from '../api/auth';
import { setUnauthorizedHandler } from '../api/client';
import { TOKEN_KEY, clearSession, loadSession, saveSession } from '../auth/session';

const AuthContext = createContext(null);

const SESSION_EXPIRED_MESSAGE = 'Your session has expired. Please log in again.';
const INVALID_SESSION_MESSAGE = 'Your session has expired or is no longer valid. Please log in again.';

/**
 * Holds the logged-in user and the JWT (persisted in localStorage so a refresh keeps the session).
 * `notice` is a one-time message shown on the login page (e.g. "session expired").
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => loadSession());
  const [notice, setNotice] = useState(null);

  const logout = useCallback((message = null) => {
    clearSession();
    setSession(null);
    setNotice(message);
  }, []);

  const login = useCallback(async (identifier, password) => {
    const data = await loginUser({ identifier, password });
    const nextSession = { token: data.jwt_token, user: data.user, expiresAt: data.expires_at };
    saveSession(nextSession);
    setSession(nextSession);
    setNotice(null);
    return data.user;
  }, []);

  const clearNotice = useCallback(() => setNotice(null), []);

  // Any 401 from a protected API call (missing, invalid or expired JWT) ends the session.
  // See the response interceptor in api/client.js.
  useEffect(() => {
    setUnauthorizedHandler(() => logout(INVALID_SESSION_MESSAGE));
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  // Log out automatically when the token's expiry time is reached.
  useEffect(() => {
    if (!session?.expiresAt) return undefined;
    const remaining = new Date(session.expiresAt).getTime() - Date.now();
    if (!Number.isFinite(remaining)) return undefined;

    const timer = setTimeout(() => logout(SESSION_EXPIRED_MESSAGE), Math.max(0, Math.min(remaining, 2 ** 31 - 1)));
    return () => clearTimeout(timer);
  }, [session, logout]);

  // Keep several open tabs in sync (logging out in one tab logs out the others).
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === TOKEN_KEY || event.key === null) {
        setSession(loadSession());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      isAuthenticated: Boolean(session?.token),
      login,
      logout,
      notice,
      clearNotice,
    }),
    [session, login, logout, notice, clearNotice]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
