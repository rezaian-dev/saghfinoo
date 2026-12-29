"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { TypeAnimation } from 'react-type-animation';

type ListingType = "buy" | "rent";
import clsx from "clsx";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { notifyError } from "@/lib/toast";
import type { City } from "@/lib/site/site-content-types";
import { ToastContainer } from "react-toastify";

// 🏠 Header component with animated title and city search functionality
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

    const filteredCities = cities
      .filter(city => city.name.toLowerCase().startsWith(value.toLowerCase()))
      .slice(0, 4);
      
    setCitiesFounded(filteredCities);
  }, [cities]);

  // 🧭 Navigate to property page
  const navigateToPropertyPage = useCallback((slug: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set("city", slug);
    router.push(`/${listingType === "rent" ? "rent" : "buy"}${url.search}`);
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
        <h1 className="header-content__title text-[32px] leading-[44px] font-bold text-white md:text-[54px] md:leading-[65px]">
          <TypeAnimation
            sequence={[
              'سقفینو؛ سقفی برای همه', 2000,
              'سقفینو؛ محلی برای آرامش', 2000,
              'سقفینو؛ خانه‌ای برای زندگی', 2000,
              'سقفینو؛ سقفی برای همه', 2000,
            ]}
            wrapper="span"
            speed={60}
            deletionSpeed={80}
            style={{ display: 'inline-block' }}
            repeat={Infinity}
            cursor={true}
          />
        </h1>
        <h3 className="header-content__subtitle text-lg leading-8 font-medium text-white md:text-[32px] md:leading-[45px]">
          آسانی و سرعت در پیدا کردن یک سقف تازه را در سقفینو تجربه کنید
        </h3>
      </div>

      {/* 🔍 Search card: listing type tabs and city search */}
      <div className="mx-auto mt-[72px] w-full max-w-[816px] overflow-hidden rounded-xl border border-gray-7 bg-white shadow-border">
        <Tabs value={listingType} onValueChange={(v) => toggleListingType(v as ListingType)}>
          <TabsList className="grid h-auto w-full grid-cols-2 rounded-none bg-transparent p-0">
            {/* Rent first: it sits on the right in RTL, as in the design */}
            <TabsTrigger
              value="rent"
              className="h-12 rounded-none border-0 border-b-2 border-transparent text-base text-gray-11 shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-gray-11 data-[state=active]:shadow-none"
            >
              اجاره
            </TabsTrigger>
            <TabsTrigger
              value="buy"
              className="h-12 rounded-none border-0 border-b-2 border-transparent text-base text-gray-11 shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-gray-11 data-[state=active]:shadow-none"
            >
              خرید
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative">
          <Search className="pointer-events-none absolute end-4 top-1/2 size-5 -translate-y-1/2 text-gray-11" aria-hidden />
          <Input
            className={clsx(
              "h-14 rounded-none border-x-0 border-b-0 border-t border-gray-4 ps-4 pe-12 text-base shadow-none focus-visible:ring-0",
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

        {/* 📋 City suggestions */}
        {citiesFounded.length > 0 && !isInputDisabled && (
          <ul className="border-t border-gray-4">
            {citiesFounded.map((city) => (
              <li
                className="cursor-pointer px-12 py-2 text-gray-8 hover:bg-gray-2"
                key={city.id}
                onClick={() => selectCityHandler(city)}
              >
                <span className="text-gray-11">{city.name.substring(0, searchInput.length)}</span>
                {city.name.substring(searchInput.length)}
                {city.province && <span className="ms-2 text-xs text-gray-7">{city.province}</span>}
              </li>
            ))}
          </ul>
        )}

        {/* ⚠️ Temporary disable message */}
        {isInputDisabled && (
          <p className="px-4 py-2 text-primary">جستجو موقتاً غیرفعال شده است. لطفاً چند ثانیه صبر کنید.</p>
        )}
      </div>
      <ToastContainer />
    </>
  );
};

export default Hero;
