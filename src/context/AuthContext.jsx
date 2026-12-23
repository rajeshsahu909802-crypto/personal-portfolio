import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { http } from '../services/http';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// status: 'loading' (checking the cookie) | 'authed' | 'anon'
export function AuthProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', admin: null, serverError: null });

  // On page load, ask the server "who am I?". The cookie answers it; no password is kept in the browser.
  useEffect(() => {
    let alive = true;
    http('/api/auth/me')
      .then((r) => alive && setState({ status: 'authed', admin: r.data.admin, serverError: null }))
      .catch((e) => alive && setState({ status: 'anon', admin: null, serverError: e.status === 0 ? e.message : null }));
    return () => { alive = false; };
  }, []);

  const login = useCallback(async (email, password) => {
    const r = await http('/api/auth/login', { method: 'POST', json: { email, password } });
    setState({ status: 'authed', admin: r.data.admin, serverError: null });
  }, []);

  const logout = useCallback(async () => {
    try { await http('/api/auth/logout', { method: 'POST' }); } catch { /* already logged out */ }
    setState({ status: 'anon', admin: null, serverError: null });
  }, []);

  // Use this for every admin API call: if the session expired (401) we send the user back to the login page.
  const request = useCallback(async (path, opts) => {
    try {
      return await http(path, opts);
    } catch (err) {
      if (err.status === 401) setState({ status: 'anon', admin: null, serverError: null });
      throw err;
    }
  }, []);

  const value = useMemo(() => ({ ...state, login, logout, request }), [state, login, logout, request]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
