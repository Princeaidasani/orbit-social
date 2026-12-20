import { createContext, use, useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { api } from '../api/endpoints.js';
import { session } from '../utils/session.js';
import { useNotify } from './NotifyContext.jsx';

const AuthContext = createContext(null);
export const useAuth = () => use(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => session.read()?.user ?? null);
  const notify = useNotify();

  const start = useCallback((newSession) => {
    session.save(newSession);
    setUser(newSession.user);
  }, []);

  const logout = useCallback(() => {
    session.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    const onExpired = () => {
      logout();
      notify('Your session has expired. Log in again.', 'info');
    };
    window.addEventListener('session-expired', onExpired);
    // Check a saved login once on startup. If it is refused, the client fires session-expired.
    if (session.read()) api.me().catch(() => {});
    return () => window.removeEventListener('session-expired', onExpired);
  }, [logout, notify]);

  const value = useMemo(
    () => ({
      user,
      logout,
      login: async (form) => start(await api.login(form)),
      signup: async (form) => start(await api.signup(form)),
    }),
    [user, logout, start],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

/**
 * Returns a check for actions that need an account. Guests are sent to the login page,
 * and come back to the same place after logging in.
 */
export function useRequireAuth() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  return () => {
    if (user) return true;
    navigate('/login', { state: { from: pathname + search } });
    return false;
  };
}
