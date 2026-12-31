"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

type ListingType = "buy" | "rent";
import clsx from "clsx";
import Typewriter from "./typewriter";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { notifyError } from "@/lib/toast";
import type { City } from "@/lib/site/site-content-types";

// Animated title phrases (module-level so the typewriter effect keeps its timer).
const TITLE_PHRASES = [
  "سقفینو؛ سقفی برای همه",
  "سقفینو؛ محلی برای آرامش",
  "سقفینو؛ خانه‌ای برای زندگی",
];

// 🏠 Header component with animated title and city search functionality
// Persian letters: unify Arabic ي/ك and drop zero-width joiners so typing matches the stored names.
const normalizeFa = (value: string) => value.replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/\u200c/g, "").trim().toLowerCase();

const Hero = ({ cities }: { cities: City[] }) => {
  // 📊 States
  const [citiesFounded, setCitiesFounded] = useState<City[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [listingType, setListingType] = useState<ListingType>("buy");
  const [isInputDisabled, setIsInputDisabled] = useState(false);
  const router = useRouter();

  // ⏱️ Enable input after timeout when disabled
  useEffect(() => {
    if (isInputDisabled) {
      const timer = setTimeout(() => setIsInputDisabled(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isInputDisabled]);

  // 🔍 Filter cities based on search input
  const searchHandler = useCallback(({ target: { value } }: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(value);
    
    if (!value.trim()) {
      setCitiesFounded([]);
      return;
    }

    const needle = normalizeFa(value);
    const filteredCities = cities
      .filter((city) => normalizeFa(city.name).includes(needle) || normalizeFa(city.province ?? "").includes(needle))
      .sort((a, b) => Number(normalizeFa(b.name).startsWith(needle)) - Number(normalizeFa(a.name).startsWith(needle)))
      .slice(0, 8);
      
    setCitiesFounded(filteredCities);
  }, [cities]);

  // 🧭 Navigate to property page
  const navigateToPropertyPage = useCallback((slug: string) => {
    router.push(`/${listingType === "rent" ? "rent" : "buy"}/${encodeURIComponent(slug)}`);
  }, [listingType, router]);

  // 🏙️ Select city from suggestions
  const selectCityHandler = useCallback((city: City) => {
    setSelectedCity(city);
    setSearchInput(city.name);
    setCitiesFounded([]);
    navigateToPropertyPage(city.slug);
  }, [navigateToPropertyPage]);

  // ⌨️ Handle Enter key press
  const handleCitySearchEnter = useCallback(({ key }: React.KeyboardEvent<HTMLInputElement>) => {
    if (key !== "Enter") return;
    
    if (selectedCity?.slug) {
      navigateToPropertyPage(selectedCity.slug);
      return;
    }
    
    if (searchInput.trim()) {
      const matchedCity = cities.find(city => 
        city.name.toLowerCase().startsWith(searchInput.toLowerCase())
      );
      
      if (matchedCity) {
        setSelectedCity(matchedCity);
        navigateToPropertyPage(matchedCity.slug);
      } else {
        notifyError("شهر مورد نظر یافت نشد!");
        setIsInputDisabled(true);
      }
    }
  }, [searchInput, selectedCity, navigateToPropertyPage, cities]);

  // 🔄 Switch between rent and buy options
  const toggleListingType = useCallback((type: ListingType) => setListingType(type), []);

  return (
    <>
      {/* 📝 Animated header title */}
      <div className="header-content">
        <h1 className="header-content__title text-[32px] leading-11 font-bold text-white md:text-[54px] md:leading-16.25">
          <Typewriter phrases={TITLE_PHRASES} />
        </h1>
        <h3 className="header-content__subtitle text-lg leading-8 font-medium text-white md:text-[32px] md:leading-11.25">
          آسانی و سرعت در پیدا کردن یک سقف تازه را در سقفینو تجربه کنید
        </h3>
      </div>

      {/* 🔍 Search card: listing type tabs and city search */}
      <div className="mx-auto mt-14 w-full max-w-208 rounded-2xl border border-white/60 bg-white/95 p-3 shadow-2xl ring-1 ring-black/5 backdrop-blur md:mt-18">
        {/* Segmented control: a pill track with a clear active state. Rent sits on the right, as in the design. */}
        <Tabs value={listingType} onValueChange={(v) => toggleListingType(v as ListingType)}>
          <TabsList className="grid h-12 w-full grid-cols-2 gap-1 rounded-xl bg-gray-2 p-1">
            {(["rent", "buy"] as const).map((type) => (
              <TabsTrigger
                key={type}
                value={type}
                className="h-full rounded-lg text-base font-bold text-gray-8 shadow-none transition-all duration-200 hover:text-gray-12 data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-md"
              >
                {type === "rent" ? "اجاره" : "خرید"}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative mt-3 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute end-4 top-1/2 size-5 -translate-y-1/2 text-gray-8" aria-hidden />
            <Input
              className={clsx(
                "h-14 rounded-xl border-gray-4 bg-white ps-4 pe-12 text-base shadow-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20",
                isInputDisabled && "opacity-60"
              )}
              onChange={searchHandler}
              onKeyDown={handleCitySearchEnter}
              type="text"
              placeholder="شهر مورد نظر را جست‌وجو کنید"
              aria-label="جستجوی شهر"
              value={selectedCity?.name || searchInput}
              disabled={isInputDisabled}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              if (selectedCity?.slug) return navigateToPropertyPage(selectedCity.slug);
              const matched = cities.find((city) => normalizeFa(city.name).startsWith(normalizeFa(searchInput)));
              if (matched && searchInput.trim()) return navigateToPropertyPage(matched.slug);
              notifyError("شهر مورد نظر یافت نشد!");
            }}
            disabled={isInputDisabled}
            className="inline-flex h-14 shrink-0 items-center gap-2 rounded-xl bg-primary px-5 text-base font-bold text-white shadow-md transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
          >
            <Search className="size-5" aria-hidden />
            <span className="hidden sm:inline">جست‌وجو</span>
          </button>
        </div>

        {/* 📋 City suggestions: real buttons, so they work with the keyboard too */}
        {citiesFounded.length > 0 && !isInputDisabled && (
          <ul className="mt-2 max-h-72 overflow-y-auto rounded-xl border border-gray-4 bg-white py-1" role="list">
            {citiesFounded.map((city) => (
              <li key={city.id}>
                <button
                  type="button"
                  onClick={() => selectCityHandler(city)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-start text-gray-8 transition-colors hover:bg-gray-2 hover:text-gray-12 focus-visible:bg-gray-2 focus-visible:outline-none"
                >
                  <span>
                    {normalizeFa(city.name).startsWith(normalizeFa(searchInput)) ? (
                      <>
                        <span className="font-bold text-gray-12">{city.name.substring(0, searchInput.length)}</span>
                        {city.name.substring(searchInput.length)}
                      </>
                    ) : (
                      city.name
                    )}
                  </span>
                  {city.province && <span className="text-xs text-gray-7">{city.province}</span>}
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* ⚠️ Temporary disable message */}
        {isInputDisabled && (
          <p className="px-4 py-2 text-sm text-primary">جستجو موقتاً غیرفعال شده است. لطفاً چند ثانیه صبر کنید.</p>
        )}
      </div>
    </>
  );
};

export default Hero;
