"use client";

import type { ReactNode } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { SessionProvider } from "@/hooks/use-session";

// Client-side providers shared by every route. Server Components stay outside this boundary.
export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <ToastContainer position="bottom-center" rtl theme="light" />
    </SessionProvider>
  );
}
