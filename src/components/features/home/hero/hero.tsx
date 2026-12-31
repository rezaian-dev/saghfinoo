"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Search } from "lucide-react";
import clsx from "clsx";
import Typewriter from "./typewriter";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { notifyError } from "@/lib/toast";
import type { City } from "@/lib/site/site-content-types";

type ListingType = "buy" | "rent";

// Animated title phrases (module-level so the typewriter effect keeps its timer).
const TITLE_PHRASES = [
  "سقفینو؛ سقفی برای همه",
  "سقفینو؛ محلی برای آرامش",
  "سقفینو؛ خانه‌ای برای زندگی",
];

// Persian letters: unify Arabic ي/ك and drop zero-width joiners so typing matches the stored names.
const normalizeFa = (value: string) => value.replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/\u200c/g, "").trim().toLowerCase();

// Home search: one bar for the city. Buy/rent is a segmented control above it, and suggestions open under the field.
const Hero = ({ cities }: { cities: City[] }) => {
  const [citiesFounded, setCitiesFounded] = useState<City[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [listingType, setListingType] = useState<ListingType>("buy");
  const [isInputDisabled, setIsInputDisabled] = useState(false);
  const router = useRouter();

  // Enable the input again after a short pause when a search found nothing.
  useEffect(() => {
    if (!isInputDisabled) return;
    const timer = setTimeout(() => setIsInputDisabled(false), 3000);
    return () => clearTimeout(timer);
  }, [isInputDisabled]);

  const searchHandler = useCallback(({ target: { value } }: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(value);
    setSelectedCity(null);
    if (!value.trim()) {
      setCitiesFounded([]);
      return;
    }
    const needle = normalizeFa(value);
    const filtered = cities
      .filter((city) => normalizeFa(city.name).includes(needle) || normalizeFa(city.province ?? "").includes(needle))
      .sort((a, b) => Number(normalizeFa(b.name).startsWith(needle)) - Number(normalizeFa(a.name).startsWith(needle)))
      .slice(0, 8);
    setCitiesFounded(filtered);
  }, [cities]);

  const navigateToPropertyPage = useCallback((slug: string) => {
    router.push(`/${listingType === "rent" ? "rent" : "buy"}/${encodeURIComponent(slug)}`);
  }, [listingType, router]);

  const selectCityHandler = useCallback((city: City) => {
    setSelectedCity(city);
    setSearchInput(city.name);
    setCitiesFounded([]);
    navigateToPropertyPage(city.slug);
  }, [navigateToPropertyPage]);

  // Search runs from the button or Enter: a chosen suggestion wins, otherwise the first city that starts with the text.
  const runSearch = useCallback(() => {
    if (isInputDisabled) return;
    if (selectedCity?.slug) return navigateToPropertyPage(selectedCity.slug);
    if (!searchInput.trim()) {
      notifyError("نام شهر را وارد کنید.");
      return;
    }
    const matched = cities.find((city) => normalizeFa(city.name).startsWith(normalizeFa(searchInput)));
    if (matched) {
      setSelectedCity(matched);
      navigateToPropertyPage(matched.slug);
      return;
    }
    notifyError("شهر مورد نظر یافت نشد!");
    setIsInputDisabled(true);
  }, [isInputDisabled, selectedCity, searchInput, cities, navigateToPropertyPage]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") runSearch();
    if (e.key === "Escape") setCitiesFounded([]);
  }, [runSearch]);

  return (
    <>
      <div className="header-content">
        <h1 className="header-content__title text-[32px] leading-11 font-bold text-white md:text-[54px] md:leading-16.25">
          <Typewriter phrases={TITLE_PHRASES} />
        </h1>
        <h3 className="header-content__subtitle text-lg leading-8 font-medium text-white md:text-[32px] md:leading-11.25">
          آسانی و سرعت در پیدا کردن یک سقف تازه را در سقفینو تجربه کنید
        </h3>
      </div>

      <div className="mx-auto mt-10 w-full max-w-3xl rounded-2xl bg-white/95 p-3 shadow-2xl ring-1 ring-black/5 backdrop-blur md:mt-14 md:p-4">
        <Tabs value={listingType} onValueChange={(v) => setListingType(v as ListingType)}>
          <TabsList className="grid h-11 w-full grid-cols-2 gap-1 rounded-xl bg-gray-2 p-1 md:w-72">
            {(["rent", "buy"] as const).map((type) => (
              <TabsTrigger
                key={type}
                value={type}
                className="h-full rounded-lg text-sm font-bold text-gray-8 shadow-none transition-all duration-200 hover:text-gray-12 data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-md"
              >
                {type === "rent" ? "اجاره" : "خرید"}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative mt-3 flex items-stretch gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-gray-8" aria-hidden />
            <input
              type="text"
              role="combobox"
              aria-expanded={citiesFounded.length > 0}
              aria-controls="city-suggestions"
              aria-label="جست‌وجوی شهر"
              placeholder="نام شهر را بنویسید، مثلاً تهران"
              value={searchInput}
              onChange={searchHandler}
              onKeyDown={handleKeyDown}
              disabled={isInputDisabled}
              autoComplete="off"
              className={clsx(
                "h-14 w-full rounded-xl border border-gray-4 bg-gray-2/60 ps-12 pe-4 text-base text-gray-12 outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-gray-7 focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/15 disabled:opacity-60",
              )}
            />
          </div>
          <button
            type="button"
            onClick={runSearch}
            disabled={isInputDisabled}
            aria-label="جست‌وجو"
            className="group inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-base font-bold text-white shadow-md transition-all duration-200 hover:-translate-y-px hover:bg-primary/90 hover:shadow-lg active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60 sm:px-7"
          >
            <span className="hidden sm:inline">جست‌وجو</span>
            <ArrowLeft className="size-5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden />
          </button>
        </div>

        <AnimatePresence>
          {citiesFounded.length > 0 && !isInputDisabled && (
            <motion.ul
              id="city-suggestions"
              role="listbox"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="absolute inset-x-3 top-full z-30 mt-2 max-h-72 overflow-y-auto rounded-xl border border-gray-4 bg-white py-1 text-start shadow-xl md:inset-x-4"
            >
              {citiesFounded.map((city) => (
                <li key={city.id} role="option" aria-selected={selectedCity?.id === city.id}>
                  <button
                    type="button"
                    onClick={() => selectCityHandler(city)}
                    className="group flex w-full items-center justify-between gap-3 px-4 py-2.5 text-start text-gray-8 transition-colors duration-150 hover:bg-tint-1 hover:text-gray-12 focus-visible:bg-gray-2 focus-visible:outline-none"
                  >
                    <span className="flex items-center gap-2">
                      <Search className="size-4 text-gray-7 transition-colors group-hover:text-primary" aria-hidden />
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
            </motion.ul>
          )}
        </AnimatePresence>

        {isInputDisabled && (
          <p role="status" className="px-4 py-2 text-sm text-primary">جستجو موقتاً غیرفعال شده است. لطفاً چند ثانیه صبر کنید.</p>
        )}
      </div>
    </>
  );
};

export default Hero;
