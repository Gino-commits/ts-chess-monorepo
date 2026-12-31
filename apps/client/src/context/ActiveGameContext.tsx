import { createContext, useCallback, useState, type ReactNode, useEffect, useContext } from "react";
import { useAuth } from "./AuthContext";
import { request } from "../api/client";

const ActiveGameContext = createContext<{
  activeGameId: string | null;
  refresh: () => Promise<void>;
} | null>(null);

export default function ActiveGameProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [activeGameId, setActiveGameId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user) return setActiveGameId(null);
    try {
      const res = await request<{ data: string }>("/games/active", {});
      setActiveGameId(res.data);
    } catch (error) {
      setActiveGameId(null);
    }
  }, [user?.id]);

  useEffect(() => {
    refresh().catch(console.error);
  }, [refresh]);

  return <ActiveGameContext value={{ activeGameId, refresh }}>{children}</ActiveGameContext>;
}

export function useActiveGame() {
  const ctx = useContext(ActiveGameContext);
  if (!ctx) throw new Error("Falta ActiveGameProvider");
  return ctx;
}
