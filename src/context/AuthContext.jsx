import React, { createContext, useContext, useState } from "react";
import { authApi } from "../api/client";

const AuthContext = createContext(null);

function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);

  if (parts.length === 2) {
    return parts.pop().split(";").shift();
  }

  return null;
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");

    try {
      return stored ? JSON.parse(stored) : null;
    } catch {
      localStorage.removeItem("user");
      return null;
    }
  });

  const login = async ({ username, password }) => {
    const data = await authApi.login({ username, password });

    console.log("LOGIN RESPONSE:", data);

    const cookieAccess = getCookie("access");
    const cookieRefresh = getCookie("refresh");

    console.log("COOKIE ACCESS:", cookieAccess);

    const token =
      data?.token ||
      data?.access ||
      data?.access_token ||
      data?.key ||
      data?.auth_token ||
      cookieAccess ||
      null;

    if (token) {
      localStorage.setItem("token", token);
    }

    if (cookieRefresh) {
      localStorage.setItem("refresh", cookieRefresh);
    }

    const isSuccess =
      data?.message === "Success" ||
      data?.message === "success" ||
      data?.success === true ||
      Boolean(token);

    if (!isSuccess) {
      throw new Error("Не удалось выполнить вход");
    }

    const identity =
      data?.user ||
      data?.data?.user || {
        username,
      };

    localStorage.setItem("user", JSON.stringify(identity));

    setUser(identity);

    return data;
  };

  const register = async ({ username, email, password }) => {
    const data = await authApi.register({
      username,
      email,
      password,
    });

    console.log("REGISTER RESPONSE:", data);

    return data;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (e) {
      console.warn("Logout request failed:", e);
    }

    localStorage.removeItem("token");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);