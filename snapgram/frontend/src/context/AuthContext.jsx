import { createContext, useContext, useEffect, useState } from "react";
import { api, setAccessToken } from "../api";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const init = async () => {
      try {
        let token = localStorage.getItem("snapgram_access");
        if (!token) {
          const refreshed = await api.auth("refresh");
          token = refreshed.accessToken;
          setAccessToken(token);
        }
        const result = await api.get("/auth/me");
        setUser(result.user);
      } catch { setAccessToken(null); setUser(null); }
      finally { setLoading(false); }
    };
    init();
  }, []);
  const login = async (email, password) => {
    const data = await api.auth("login", { email, password });
    setAccessToken(data.accessToken); setUser(data.user); return data.user;
  };
  const register = async form => {
    const data = await api.auth("register", form);
    setAccessToken(data.accessToken); setUser(data.user); return data.user;
  };
  const logout = async () => {
    try { await api.logout(); } finally { setAccessToken(null); setUser(null); }
  };
  const updateUser = next => setUser(next);
  return <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
