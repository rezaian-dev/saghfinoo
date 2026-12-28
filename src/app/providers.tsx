"use client";

import type { ReactNode } from "react";
import FilterProvider from "@/context/FilterContext";

// Client-side providers shared by every route. Server Components stay outside this boundary.
export default function Providers({ children }: { children: ReactNode }) {
  return <FilterProvider>{children}</FilterProvider>;
}
