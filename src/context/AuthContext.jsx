import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api/client";

const AuthContext = createContext(null);

function getCsrfToken() {
  return document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("csrf_token="))
    ?.split("=")[1];
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function establishSession(accessToken) {
    const nextUser = await api.me(accessToken);
    setToken(accessToken);
    setUser(nextUser);
  }

  useEffect(() => {
    const csrfToken = getCsrfToken();
    if (!csrfToken) {
      setLoading(false);
      return;
    }
    api
      .refresh(csrfToken)
      .then(({ access_token }) => establishSession(access_token))
      .catch(() => {
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      async login(loginId, password) {
        const { access_token } = await api.login(loginId, password);
        await establishSession(access_token);
      },
      async register(payload) {
        await api.register(payload);
        const { access_token } = await api.login(payload.email, payload.password);
        await establishSession(access_token);
      },
      async logout() {
        const csrfToken = getCsrfToken();
        try {
          if (csrfToken) await api.logout(csrfToken);
        } finally {
          setToken(null);
          setUser(null);
        }
      },
    }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
