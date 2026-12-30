"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type SessionUser = { id: string; name: string; image?: string | null };
type SessionValue = { status: "loading" | "guest" | "user"; user: SessionUser | null; setUser: (user: SessionUser | null) => void };

const SessionContext = createContext<SessionValue | null>(null);

// Loads the Better Auth session once per page load. Client-only, so static pages stay static (no cookies read at build time).
export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<SessionUser | null>(null);
  const [status, setStatus] = useState<SessionValue["status"]>("loading");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/auth/get-session", { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const found = data?.user ? { id: data.user.id, name: data.user.name, image: data.user.image } : null;
        setUserState(found);
        setStatus(found ? "user" : "guest");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("guest");
      });
    return () => controller.abort();
  }, []);

  const value = useMemo<SessionValue>(
    () => ({
      status,
      user,
      setUser: (next) => {
        setUserState(next);
        setStatus(next ? "user" : "guest");
      },
    }),
    [status, user],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}
