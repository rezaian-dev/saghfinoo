import type { Metadata } from "next";
import ListingCard from "@/components/features/listing/listing-card";
import { connectDB } from "@/lib/db/mongo";
import { Listing } from "@/lib/db/models";
import type { ListingItem } from "@/lib/db/listings";
import { getCurrentUser } from "@/lib/user/session";
import { savedListingIds } from "@/lib/user/saved-listings";
import { toPersianDigits } from "@/lib/format";

export const metadata: Metadata = { title: "آگهی‌های ذخیره‌شده | سقفینو", robots: { index: false, follow: false } };

// Listings the signed-in user saved, most recently saved first.
export default async function SavedAdsPage() {
  const user = await getCurrentUser();
  if (!user) return <main className="container pb-16 pt-23.25 text-gray-8">برای دیدن آگهی‌های ذخیره‌شده ابتدا وارد شوید.</main>;
  const ids = await savedListingIds(user.id);
  await connectDB();
  const docs = ids.length ? await Listing.find({ id: { $in: ids } }, { _id: 0, __v: 0 }).lean() : [];
  const items = JSON.parse(JSON.stringify(docs)) as ListingItem[];
  const ordered = ids.map((id) => items.find((i) => i.id === id)).filter((i): i is ListingItem => Boolean(i));
  return (
    <main className="container flex flex-col gap-6 pb-16 pt-23.25">
      <div>
        <h1 className="text-2xl font-bold text-gray-12 md:text-[32px]">آگهی‌های ذخیره‌شده</h1>
        <p className="mt-1 text-sm text-primary">{toPersianDigits(ordered.length)} آگهی</p>
      </div>
      {ordered.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">{ordered.map((item) => <ListingCard key={item.id} item={item} />)}</div>
      ) : (
        <p className="py-16 text-center text-gray-8">هنوز آگهی‌ای ذخیره نکرده‌اید.</p>
      )}
    </main>
  );
}
