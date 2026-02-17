import React, { createContext, useContext, useState } from "react";
import { authApi } from "../api/client";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });


  const login = async ({ username, password }) => {
    const data = await authApi.login({ username, password });

    const token = data.token || data.access;
    if (token) localStorage.setItem("token", token);

    const identity = data.user || { username };
    localStorage.setItem("user", JSON.stringify(identity));
    setUser(identity);

    return data;
  };

  
  const register = async ({ username, email, password }) => {
    const data = await authApi.register({ username, email, password });
    return data;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (e) {}

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
