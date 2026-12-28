import type { Metadata } from "next";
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

export const metadata: Metadata = { title: "خرید ملک | سقفینو" };

const PAGE_SIZE = 20;
const FILTER_CHIPS = ["فیلترهای بیشتر", "متراژ", "قیمت", "نوع ملک", "منطقه"];

type SearchParams = Promise<{ city?: string; propertyType?: string; page?: string }>;

// Buy listings page: query-string filters, listings and offices read from the database.
export default async function BuyPage({ searchParams }: { searchParams: SearchParams }) {
  const { city = "tehran", propertyType, page } = await searchParams;
  const pageNumber = Math.max(1, Number(page) || 1);
  const [{ items, total }, relatedLinks] = await Promise.all([
    findListings({ city, transactionType: "buy", propertyType }, pageNumber, PAGE_SIZE),
    getSiteContent("buy_related_links"),
  ]);

  await connectDB();
  const offices = JSON.parse(JSON.stringify(await RealestateCard.find({ city: "tehran" }).sort({ id: 1 }).limit(4).lean()));
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const query = propertyType ? `city=${city}&propertyType=${propertyType}` : `city=${city}`;

  return (
    <div className="container flex flex-col gap-6 py-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex h-11 flex-1 items-center gap-2 rounded-lg border border-gray-4 bg-white px-4 text-sm text-gray-8">
          <Search className="size-4" aria-hidden />
          شهر مورد نظر را اضافه کنید
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTER_CHIPS.map((chip) => (
            <span key={chip} className="flex h-11 items-center gap-1 rounded-lg border border-gray-4 bg-white px-3 text-sm text-gray-12">
              {chip === FILTER_CHIPS[0] && <SlidersHorizontal className="size-4" aria-hidden />}
              {chip}
            </span>
          ))}
        </div>
      </div>

      <BuyMap />

      <section>
        <div className="mb-6 flex items-baseline justify-between">
          <h1 className="text-2xl font-bold text-gray-12 md:text-[32px]">املاک فروشی</h1>
          <p className="text-sm text-primary">{toPersianDigits(total)} مورد یافت شد</p>
        </div>
        {items.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <ListingCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <p className="py-16 text-center text-gray-8">موردی با این مشخصات پیدا نشد.</p>
        )}
      </section>

      <BuyOffices offices={offices} />
      <BuyRelatedLinks links={relatedLinks} />
      <BuyPagination page={pageNumber} pages={pages} query={query} />
    </div>
  );
}
