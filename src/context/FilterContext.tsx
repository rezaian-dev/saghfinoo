"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";

// Shapes of the client-side records. Fields not yet typed stay unknown until their consumers are migrated.
export type User = { mobile: string; firstName?: string; lastName?: string; [key: string]: unknown };
export type Ad = Record<string, unknown>;

// Global client state: session user, auth flow, ad drafts and filter option lists.
function useFilterState() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [usersDataBase, setUsersDataBase] = useState<User[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [userRegister, setUserRegister] = useState(false);
  const [userPhoneNumber, setUserPhoneNumber] = useState("");
  const [showVerificationStep, setShowVerificationStep] = useState(false);
  const [protectedRedirect, setProtectedRedirect] = useState(false);

  const [adDraft, setAdDraft] = useState<Ad>({});
  const [userAdlists, setUserAdLists] = useState<Ad[]>([]);
  const [userAdSaveLists, setUserAdSaveLists] = useState<Ad[]>([]);

  const [listPropertyType, setListPropertyType] = useState<string[]>([]);
  const [listArea, setListArea] = useState<string[]>([]);
  const [listCoolSystem, setListCoolSystem] = useState<string[]>([]);
  const [listHotSystem, setListHotSystem] = useState<string[]>([]);
  const [listFloorMaterial, setListFloorMaterial] = useState<string[]>([]);
  const [listCities, setListCities] = useState<string[]>([]);

  const [filterCount, setFilterCount] = useState(0);
  const [filtersCountDesktop, setFiltersCountDesktop] = useState(0);
  const [filtersCountMobile, setFiltersCountMobile] = useState(0);

  // Load filter counts from localStorage when the query string changes.
  useEffect(() => {
    setFiltersCountDesktop(Number(localStorage.getItem("filtersDesktopCount")) || 0);
    setFiltersCountMobile(Number(localStorage.getItem("filtersMobileCount")) || 0);
    setFilterCount(Number(localStorage.getItem("filterCount")) || 0);
  }, [searchParams]);

  // Reset filter counters on every route change.
  useEffect(() => {
    localStorage.setItem("filtersDesktopCount", "0");
    localStorage.setItem("filtersMobileCount", "0");
    localStorage.setItem("filterCount", "0");
    setFiltersCountDesktop(0);
    setFiltersCountMobile(0);
    setFilterCount(0);
  }, [pathname]);

  // Restore the persisted user list and session user.
  useEffect(() => {
    const storedUsers = localStorage.getItem("usersDataBase");
    const storedUser = localStorage.getItem("user");
    setUsersDataBase(storedUsers ? (JSON.parse(storedUsers) as User[]) : []);
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser) as User & { userAdSaveLists?: Ad[] };
      setUser(parsedUser);
      setUserAdSaveLists(parsedUser.userAdSaveLists ?? []);
    }
  }, [pathname]);

  return {
    user, setUser, userRegister, setUserRegister, userPhoneNumber, setUserPhoneNumber,
    showVerificationStep, setShowVerificationStep, protectedRedirect, setProtectedRedirect,
    usersDataBase, setUsersDataBase,
    adDraft, setAdDraft, userAdlists, setUserAdLists, userAdSaveLists, setUserAdSaveLists,
    listPropertyType, setListPropertyType, listArea, setListArea, listCoolSystem, setListCoolSystem,
    listHotSystem, setListHotSystem, listFloorMaterial, setListFloorMaterial, listCities, setListCities,
    filterCount, setFilterCount, filtersCountDesktop, setFiltersCountDesktop,
    filtersCountMobile, setFiltersCountMobile,
  };
}

export type FilterContextValue = ReturnType<typeof useFilterState>;

const FilterContext = createContext<FilterContextValue | null>(null);

// Provides the global client state to the whole app.
export default function FilterProvider({ children }: { children: ReactNode }) {
  const value = useFilterState();
  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>;
}

// Reads the global state. Throws when used outside FilterProvider.
export function useFilterContext(): FilterContextValue {
  const value = useContext(FilterContext);
  if (!value) throw new Error("useFilterContext must be used inside FilterProvider");
  return value;
}
