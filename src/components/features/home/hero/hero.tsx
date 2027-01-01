"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search } from "lucide-react";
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

      <div className="animate-fade-up mx-auto mt-8 w-full max-w-xl rounded-3xl bg-white/92 p-2 shadow-2xl ring-1 ring-white/40 backdrop-blur-xl md:mt-12 md:p-3">
        <Tabs value={listingType} onValueChange={(v) => setListingType(v as ListingType)}>
          <TabsList className="grid h-11 w-full grid-cols-2 gap-1 rounded-2xl bg-gray-2 p-1">
            {(["rent", "buy"] as const).map((type) => (
              <TabsTrigger
                key={type}
                value={type}
                className="h-full rounded-xl text-sm font-bold text-gray-8 shadow-none transition-all duration-300 hover:text-gray-12 data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-md"
              >
                {type === "rent" ? "اجاره" : "خرید"}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative mt-2 flex items-center gap-1.5 rounded-2xl border border-gray-4 bg-white ps-3 pe-1.5 transition-[border-color,box-shadow] duration-300 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15">
          <Search className="pointer-events-none size-5 shrink-0 text-gray-8" aria-hidden />
          <input
            type="text"
            role="combobox"
            aria-expanded={citiesFounded.length > 0}
            aria-controls="city-suggestions"
            aria-label="جست‌وجوی شهر"
            placeholder="نام شهر، مثلاً تهران"
            value={searchInput}
            onChange={searchHandler}
            onKeyDown={handleKeyDown}
            disabled={isInputDisabled}
            autoComplete="off"
            className="h-12 min-w-0 flex-1 bg-transparent text-base text-gray-12 outline-none placeholder:text-gray-7 disabled:opacity-60"
          />
          <button
            type="button"
            onClick={runSearch}
            disabled={isInputDisabled}
            className="group inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-bold text-white shadow-md shadow-primary/30 transition-all duration-300 hover:bg-primary/90 hover:shadow-lg active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
          >
            جست‌وجو
            <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" aria-hidden />
          </button>
        </div>

        {citiesFounded.length > 0 && !isInputDisabled && (
          <ul
            id="city-suggestions"
            role="listbox"
            className="animate-fade-up absolute inset-x-2 top-full z-30 mt-2 max-h-72 origin-top overflow-y-auto rounded-2xl border border-gray-4 bg-white py-1.5 text-start shadow-2xl md:inset-x-3"
          >
            {citiesFounded.map((city) => (
              <li key={city.id} role="option" aria-selected={selectedCity?.id === city.id}>
                <button
                  type="button"
                  onClick={() => selectCityHandler(city)}
                  className="group flex w-full items-center justify-between gap-3 px-4 py-2.5 text-start text-gray-8 transition-colors duration-200 hover:bg-tint-1 hover:text-gray-12 focus-visible:bg-gray-2 focus-visible:outline-none"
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
          </ul>
        )}

        {isInputDisabled && (
          <p role="status" className="px-4 py-2 text-sm text-primary">جستجو موقتاً غیرفعال شده است. لطفاً چند ثانیه صبر کنید.</p>
        )}
      </div>
    </>
  );
};

export default Hero;
