"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

// False during server render and the first client render, then true. Avoids hydration mismatches for browser-only state.
export function useMounted(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}
