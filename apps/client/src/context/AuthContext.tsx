import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { request } from "../api/client.js";
import { type RegisterData } from "@chess/shared";

type User = { id: string; username: string; email: string };
type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    request<User>("/auth/me", {
      credentials: "include",
    })
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(identifier: string, password: string) {
    const loggedUser = await request<User>("/auth/login", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });
    setUser(loggedUser);
  }

  async function register(data: RegisterData) {
    const newUser = await request<User>("/auth/register", {
      body: data,
      method: "POST",
      credentials: "include",
    });
    setUser(newUser);
  }

  async function logout() {
    await request<void>("/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    setUser(null);
  }

  return <AuthContext value={{ user, loading, login, register, logout }}>{children}</AuthContext>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be used inside an <AuthProvider>");
  }

  return context;
}
