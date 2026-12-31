import Image from "next/image";
import ListingCard from "@/components/features/listing/listing-card";
import ListingFilters from "@/components/features/listing/listing-filters";
import CityPicker from "@/components/features/listing/city-picker";
import ListingSort from "@/components/features/listing/listing-sort";
import Reveal from "@/components/ui/reveal";
import MapExplorer from "@/components/features/map/map-explorer";
import BuyOffices from "@/components/features/buy/buy-offices";
import BuyRelatedLinks from "@/components/features/buy/buy-related-links";
import ListPagination from "@/components/features/shared/list-pagination";
import SaveSearchButton from "@/components/features/alerts/save-search-button";
import { connectDB } from "@/lib/db/mongo";
import { RealestateCard } from "@/lib/db/models";
import { cityCenter, findListings } from "@/lib/db/listings";
import { getSiteContent } from "@/lib/db/site-content";
import { toPersianDigits } from "@/lib/format";
import { cityPath } from "@/lib/seo/paths";
import { filtersToQuery, type ListingFilters as Filters } from "@/lib/listing/filters";
import Breadcrumb from "@/components/features/shared/breadcrumb";

const PAGE_SIZE = 20;

const IRAN_CENTER: [number, number] = [32.5, 53.7]; // used when the city has no located listings yet

type Props = {
  basePath: "/buy" | "/rent";
  transactionType: "buy" | "rent";
  heading: string;
  city: string;
  filters: Filters;
};

// Listings page shared by buy and rent. City is in the path; every filter, the sort and the page are in the query string.
export default async function ListingsView({ basePath, transactionType, heading, city, filters }: Props) {
  const [{ items, total }, relatedLinks, cities, center] = await Promise.all([
    findListings({ ...filters, city, transactionType }, filters.page, PAGE_SIZE),
    getSiteContent("buy_related_links"),
    getSiteContent("cities"),
    cityCenter(city),
  ]);
  const cityName = cities.find((c) => c.slug === city)?.name ?? city;

  await connectDB();
  const offices = JSON.parse(JSON.stringify(await RealestateCard.find({ city }, { _id: 0, __v: 0, ownerId: 0 }).sort({ id: 1 }).limit(4).lean()));
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filterQuery = filtersToQuery(filters); // without page; used by the pickers, sort and pagination

  return (
    <div className="container flex flex-col gap-6 pb-10 pt-6 md:pt-23.25">
      <Breadcrumb items={[{ label: transactionType === "buy" ? "خرید ملک" : "اجاره ملک", href: basePath }, { label: cityName }]} />
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          <CityPicker basePath={basePath} cityName={cityName} query={filterQuery} />
          <ListingFilters transactionType={transactionType} city={city} initial={filters} />
        </div>
        <SaveSearchButton transactionType={transactionType} city={city} propertyType={filters.propertyType} />
      </div>

      <div className="relative -mt-2 h-40 overflow-hidden rounded-2xl bg-gray-2 md:h-56">
        <Image src={transactionType === "buy" ? "/images/generated/townhouse-facade.jpg" : "/images/generated/balcony-city-view.jpg"} alt="" fill priority sizes="(min-width: 1280px) 1100px, 100vw" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-linear-to-l from-black/70 via-black/35 to-transparent" />
        <div className="absolute inset-y-0 end-0 flex max-w-md flex-col justify-center gap-1 p-6 text-white md:p-10">
          <p className="text-xs font-bold text-white/80">{transactionType === "buy" ? "خرید ملک" : "اجاره ملک"} در {cityName}</p>
          <p className="text-xl font-extrabold leading-8 md:text-3xl">{transactionType === "buy" ? "خانه‌ای که دوست دارید را پیدا کنید" : "اجاره‌ی آسان با آگهی‌های تأییدشده"}</p>
        </div>
      </div>

      {/* Own stacking context: Leaflet panes must not sit above the filter and city dialogs. */}
      {/* Map limited to this city and this deal type. Pins are approximate; exact addresses are never shown. */}
      <div className="isolate relative z-0 mt-6 md:mt-14.25">
        <MapExplorer compact transactionType={transactionType} center={center ?? IRAN_CENTER} zoom={center ? 13 : 5} />
      </div>

      <section className="mt-8 md:mt-16.5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-12 md:text-[32px]">{heading} در {cityName}</h1>
            <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-gray-2 px-3 py-1 text-xs text-gray-11" aria-live="polite"><span aria-hidden className="size-1.5 rounded-full bg-primary" />{toPersianDigits(total)} مورد یافت شد</p>
          </div>
          <ListingSort value={filters.sort} query={filterQuery} />
        </div>
        {items.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            {items.map((item, i) => (
              // First row fades in with a short stagger; later cards are revealed on scroll.
              <Reveal key={item.id} delay={Math.min(i, 4) * 0.06} className="h-full">
                <ListingCard item={item} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-gray-4 bg-white py-16 text-center">
            <p className="text-base font-bold text-gray-12">موردی با این مشخصات پیدا نشد</p>
            <p className="text-sm text-gray-8">فیلترها را کم‌تر کنید یا شهر دیگری را انتخاب کنید.</p>
          </div>
        )}
      </section>

      <div className="mt-8 md:mt-12.25"><BuyOffices offices={offices} /></div>
      <div className="mt-12 md:mt-22.75"><BuyRelatedLinks links={relatedLinks} /></div>
      <div className="mt-10 md:mt-15.25"><ListPagination basePath={cityPath(basePath, city)} page={filters.page} pages={pages} query={filterQuery} /></div>
    </div>
  );
}
