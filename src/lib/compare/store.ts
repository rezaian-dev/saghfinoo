"use client";

// Listings picked for comparison, kept in localStorage. Up to three items.
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MAX_COMPARE } from "@/lib/compare/limits";

type CompareState = {
  ids: number[];
  toggle: (id: number) => "added" | "removed" | "full";
  clear: () => void;
};

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const current = get().ids;
        if (current.includes(id)) {
          set({ ids: current.filter((x) => x !== id) });
          return "removed";
        }
        if (current.length >= MAX_COMPARE) return "full";
        set({ ids: [...current, id] });
        return "added";
      },
      clear: () => set({ ids: [] }),
    }),
    { name: "saghfinoo-compare" },
  ),
);
