"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useAppStore } from "@/stores/app-store";

// Client-side providers shared by every route. Server Components stay outside this boundary.
export default function Providers({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const resetFilterCounts = useAppStore((s) => s.resetFilterCounts);

  // Restore persisted state after mount (avoids SSR hydration mismatches).
  useEffect(() => {
    void useAppStore.persist.rehydrate();
  }, []);

  // Filter counters restart on every route change.
  useEffect(() => {
    resetFilterCounts();
  }, [pathname, resetFilterCounts]);

  return children;
}
