import React, { createContext, useContext, useState, useEffect } from "react";
import { AuthAPI, getToken, clearToken } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      if (getToken()) {
        try {
          const { user } = await AuthAPI.getMe();
          if (user.role === "admin") setUser(user);
          else clearToken();
        } catch {
          clearToken();
        }
      }
      setLoading(false);
    };
    init();
  }, []);

  const login = async (credentials) => {
    const res = await AuthAPI.login(credentials);
    setUser(res.user);
    return res;
  };

  const logout = async () => {
    await AuthAPI.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
