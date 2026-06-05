import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { authApi } from "../api/client";

const AuthContext = createContext(null);

function getStoredUser() {
  const stored = localStorage.getItem("user");

  try {
    return stored ? JSON.parse(stored) : null;
  } catch {
    localStorage.removeItem("user");
    return null;
  }
}

function getToken() {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("access") ||
    localStorage.getItem("access_token") ||
    localStorage.getItem("authToken")
  );
}

function clearAuthStorage() {
  localStorage.removeItem("token");
  localStorage.removeItem("access");
  localStorage.removeItem("access_token");
  localStorage.removeItem("authToken");
  localStorage.removeItem("refresh");
  localStorage.removeItem("user");
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser);
  const [loading, setLoading] = useState(true);

  const persistUser = (nextUser) => {
    if (!nextUser) {
      localStorage.removeItem("user");
      setUser(null);
      return;
    }

    localStorage.setItem("user", JSON.stringify(nextUser));
    setUser(nextUser);
  };

  useEffect(() => {
    async function restoreSession() {
      const storedUser = getStoredUser();
      const token = getToken();

      if (!storedUser && !token) {
        setLoading(false);
        return;
      }

      try {
        await authApi.refresh();

        if (storedUser) {
          persistUser(storedUser);
        }
      } catch (e) {
        console.warn("Session refresh failed:", e);
        clearAuthStorage();
        persistUser(null);
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  const login = async ({ username, password }) => {
    const data = await authApi.login({ username, password });

    console.log("LOGIN RESPONSE:", data);

    const token =
      data?.token ||
      data?.access ||
      data?.access_token ||
      getToken();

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

    persistUser(identity);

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
    } finally {
      clearAuthStorage();
      persistUser(null);
    }
  };

  const updateUser = (patch) => {
    const currentUser = getStoredUser() || user || {};
    const nextUser = {
      ...currentUser,
      ...patch,
    };

    persistUser(nextUser);
    return nextUser;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        updateUser,
        logout,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
