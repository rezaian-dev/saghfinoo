"use client";

import type { ReactNode } from "react";
import { SessionProvider } from "@/hooks/use-session";
import { Toaster } from "@/components/ui/sonner";

// Client-side providers shared by every route. Server Components stay outside this boundary.
export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <Toaster />
    </SessionProvider>
  );
}
