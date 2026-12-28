"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// Client records. Fields not yet typed stay loose until their consumers are migrated.
// Signed-in user for the header and profile pages. No secrets are stored here.
export type User = {
  id?: string;
  mobile: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  image?: string;
};
export type Ad = Record<string, unknown>;

type Updater<T> = T | ((prev: T) => T);
const resolve = <T>(prev: T, next: Updater<T>): T =>
  typeof next === "function" ? (next as (p: T) => T)(prev) : next;

type AppState = {
  // Session and auth flow
  user: User | null;
  userRegister: boolean;
  userPhoneNumber: string;
  showVerificationStep: boolean;
  protectedRedirect: boolean;
  // Ads
  adDraft: Ad;
  userAdlists: Ad[];
  userAdSaveLists: Ad[];
  // Filter option lists
  listPropertyType: string[];
  listArea: string[];
  listCoolSystem: string[];
  listHotSystem: string[];
  listFloorMaterial: string[];
  listCities: string[];
  // Filter counters (in memory, reset on route change)
  filterCount: number;
  filtersCountDesktop: number;
  filtersCountMobile: number;
  // Setters
  setUser: (v: Updater<User | null>) => void;
  setUserRegister: (v: Updater<boolean>) => void;
  setUserPhoneNumber: (v: Updater<string>) => void;
  setShowVerificationStep: (v: Updater<boolean>) => void;
  setProtectedRedirect: (v: Updater<boolean>) => void;
  setAdDraft: (v: Updater<Ad>) => void;
  setUserAdLists: (v: Updater<Ad[]>) => void;
  setUserAdSaveLists: (v: Updater<Ad[]>) => void;
  setListPropertyType: (v: Updater<string[]>) => void;
  setListArea: (v: Updater<string[]>) => void;
  setListCoolSystem: (v: Updater<string[]>) => void;
  setListHotSystem: (v: Updater<string[]>) => void;
  setListFloorMaterial: (v: Updater<string[]>) => void;
  setListCities: (v: Updater<string[]>) => void;
  setFilterCount: (v: Updater<number>) => void;
  setFiltersCountDesktop: (v: Updater<number>) => void;
  setFiltersCountMobile: (v: Updater<number>) => void;
  resetFilterCounts: () => void;
};

// Global client store. Session and saved data persist in localStorage (sample data only).
export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      userRegister: false,
      userPhoneNumber: "",
      showVerificationStep: false,
      protectedRedirect: false,
      adDraft: {},
      userAdlists: [],
      userAdSaveLists: [],
      listPropertyType: [],
      listArea: [],
      listCoolSystem: [],
      listHotSystem: [],
      listFloorMaterial: [],
      listCities: [],
      filterCount: 0,
      filtersCountDesktop: 0,
      filtersCountMobile: 0,
      setUser: (v) => set((s) => ({ user: resolve(s.user, v) })),
      setUserRegister: (v) => set((s) => ({ userRegister: resolve(s.userRegister, v) })),
      setUserPhoneNumber: (v) => set((s) => ({ userPhoneNumber: resolve(s.userPhoneNumber, v) })),
      setShowVerificationStep: (v) => set((s) => ({ showVerificationStep: resolve(s.showVerificationStep, v) })),
      setProtectedRedirect: (v) => set((s) => ({ protectedRedirect: resolve(s.protectedRedirect, v) })),
      setAdDraft: (v) => set((s) => ({ adDraft: resolve(s.adDraft, v) })),
      setUserAdLists: (v) => set((s) => ({ userAdlists: resolve(s.userAdlists, v) })),
      setUserAdSaveLists: (v) => set((s) => ({ userAdSaveLists: resolve(s.userAdSaveLists, v) })),
      setListPropertyType: (v) => set((s) => ({ listPropertyType: resolve(s.listPropertyType, v) })),
      setListArea: (v) => set((s) => ({ listArea: resolve(s.listArea, v) })),
      setListCoolSystem: (v) => set((s) => ({ listCoolSystem: resolve(s.listCoolSystem, v) })),
      setListHotSystem: (v) => set((s) => ({ listHotSystem: resolve(s.listHotSystem, v) })),
      setListFloorMaterial: (v) => set((s) => ({ listFloorMaterial: resolve(s.listFloorMaterial, v) })),
      setListCities: (v) => set((s) => ({ listCities: resolve(s.listCities, v) })),
      setFilterCount: (v) => set((s) => ({ filterCount: resolve(s.filterCount, v) })),
      setFiltersCountDesktop: (v) => set((s) => ({ filtersCountDesktop: resolve(s.filtersCountDesktop, v) })),
      setFiltersCountMobile: (v) => set((s) => ({ filtersCountMobile: resolve(s.filtersCountMobile, v) })),
      resetFilterCounts: () => set({ filterCount: 0, filtersCountDesktop: 0, filtersCountMobile: 0 }),
    }),
    {
      name: "saghfinoo-app",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true, // rehydrated on the client after mount to avoid SSR mismatches
      partialize: (s) => ({ user: s.user, userAdSaveLists: s.userAdSaveLists }),
    },
  ),
);

// Drop the plaintext account list kept by older builds.
if (typeof window !== "undefined") {
  try {
    const raw = localStorage.getItem("saghfinoo-app");
    if (raw?.includes("usersDataBase")) {
      const saved = JSON.parse(raw);
      delete saved.state?.usersDataBase;
      localStorage.setItem("saghfinoo-app", JSON.stringify(saved));
    }
  } catch {
    // Ignore unreadable storage.
  }
}
