import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, setUnauthorizedHandler, tokenStore } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // True only while a saved token is being checked on first load.
  const [checking, setChecking] = useState(() => Boolean(tokenStore.get()));

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    if (!tokenStore.get()) return undefined;

    let cancelled = false;
    api.get("/auth/me")
      .then((r) => { if (!cancelled) setUser(r.user); })
      .catch(() => { /* a 401 already cleared the token; any other error just shows the login page */ })
      .finally(() => { if (!cancelled) setChecking(false); });
    return () => { cancelled = true; };
  }, []);

  const startSession = useCallback(({ token, user: u }) => {
    tokenStore.set(token);
    setUser(u);
  }, []);

  const login = useCallback(
    async (email, password) => startSession(await api.post("/auth/login", { email, password })),
    [startSession]
  );

  const register = useCallback(
    async (name, email, password) => startSession(await api.post("/auth/register", { name, email, password })),
    [startSession]
  );

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, checking, login, register, logout }),
    [user, checking, login, register, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
