import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";
import { clearStaleClientAuthKeys } from "../utils/security";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const res = await api.get("/auth/me");
      setUser(res.data?.data?.user || null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearStaleClientAuthKeys();
      setUser(null);
    };
    window.addEventListener("rs:auth-unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("rs:auth-unauthorized", handleUnauthorized);
    };
  }, []);

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      clearStaleClientAuthKeys();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, refreshUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
};
