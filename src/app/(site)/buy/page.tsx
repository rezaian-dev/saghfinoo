import type { Metadata } from "next";
import ListingCard from "@/components/features/listing/listing-card";
import { findListings } from "@/lib/db/listings";
import { toPersianDigits } from "@/lib/format";

export const metadata: Metadata = { title: "خرید ملک | سقفینو" };

type SearchParams = Promise<{ city?: string; propertyType?: string; page?: string }>;

// Buy listings page: filters from the query string, results read from the database.
export default async function BuyPage({ searchParams }: { searchParams: SearchParams }) {
  const { city = "tehran", propertyType, page } = await searchParams;
  const pageNumber = Math.max(1, Number(page) || 1);
  const { items, total } = await findListings({ city, transactionType: "buy", propertyType }, pageNumber);

  return (
    <section className="container py-10">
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
  );
}
