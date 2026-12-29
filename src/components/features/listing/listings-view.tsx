import { Search, SlidersHorizontal } from "lucide-react";
import ListingCard from "@/components/features/listing/listing-card";
import BuyMap from "@/components/features/buy/buy-map";
import BuyOffices from "@/components/features/buy/buy-offices";
import BuyRelatedLinks from "@/components/features/buy/buy-related-links";
import BuyPagination from "@/components/features/buy/buy-pagination";
import { connectDB } from "@/lib/db/mongo";
import { RealestateCard } from "@/lib/db/models";
import { findListings } from "@/lib/db/listings";
import { getSiteContent } from "@/lib/db/site-content";
import { toPersianDigits } from "@/lib/format";

const PAGE_SIZE = 20;
const FILTER_CHIPS = ["منطقه", "نوع ملک", "قیمت", "متراژ", "فیلترهای بیشتر"];

type Props = {
  basePath: "/buy" | "/rent";
  transactionType: "buy" | "rent";
  heading: string;
  searchParams: Promise<{ city?: string; propertyType?: string; page?: string }>;
};

// Listings page shared by buy and rent: query-string filters, listings, offices and related links from the database.
export default async function ListingsView({ basePath, transactionType, heading, searchParams }: Props) {
  const { city = "tehran", propertyType, page } = await searchParams;
  const pageNumber = Math.max(1, Number(page) || 1);
  const [{ items, total }, relatedLinks, cities] = await Promise.all([
    findListings({ city, transactionType, propertyType }, pageNumber, PAGE_SIZE),
    getSiteContent("buy_related_links"),
    getSiteContent("cities"),
  ]);
  const cityName = cities.find((c) => c.slug === city)?.name;

  await connectDB();
  const offices = JSON.parse(JSON.stringify(await RealestateCard.find({ location: /تهران/ }, { _id: 0, __v: 0, ownerId: 0 }).sort({ id: 1 }).limit(4).lean()));
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const query = `city=${encodeURIComponent(city)}${propertyType ? `&propertyType=${encodeURIComponent(propertyType)}` : ""}`;

  return (
    <div className="container flex flex-col gap-6 pb-10 pt-[93px]">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex flex-wrap gap-2">
          {FILTER_CHIPS.map((chip) => (
            <span key={chip} className="flex h-11 items-center gap-1 rounded-lg border border-gray-4 bg-white px-3 text-sm text-gray-12">
              {chip === FILTER_CHIPS[FILTER_CHIPS.length - 1] && <SlidersHorizontal className="size-4" aria-hidden />}
              {chip}
            </span>
          ))}
        </div>
        <div className="flex h-11 flex-1 items-center gap-2 rounded-lg border border-gray-4 bg-white px-4 text-sm text-gray-8">
          <Search className="size-4" aria-hidden />
          {cityName ?? "شهر مورد نظر را اضافه کنید"}
        </div>
      </div>

      <div className="mt-[57px]"><BuyMap /></div>

      <section className="mt-[66px]">
        <div className="mb-[16px] flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-12 md:text-[32px]">{heading}</h1>
            <p className="mt-1 text-sm text-primary">{toPersianDigits(total)} مورد یافت شد</p>
          </div>
          <span className="flex h-9 items-center gap-1 rounded-lg border border-gray-4 bg-white px-3 text-sm text-gray-12">جدیدترین</span>
        </div>
        {items.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            {items.map((item) => (
              <ListingCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <p className="py-16 text-center text-gray-8">موردی با این مشخصات پیدا نشد.</p>
        )}
      </section>

      <div className="mt-[49px]"><BuyOffices offices={offices} /></div>
      <div className="mt-[91px]"><BuyRelatedLinks links={relatedLinks} /></div>
      <div className="mt-[61px]"><BuyPagination basePath={basePath} page={pageNumber} pages={pages} query={query} /></div>
    </div>
  );
}
