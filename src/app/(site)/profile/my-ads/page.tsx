import type { Metadata } from "next";
import Link from "next/link";
import ListingCard from "@/components/features/listing/listing-card";
import { connectDB } from "@/lib/db/mongo";
import { Listing } from "@/lib/db/models";
import type { ListingItem } from "@/lib/db/listings";
import { getCurrentUser } from "@/lib/user/session";
import { toPersianDigits } from "@/lib/format";

export const metadata: Metadata = { title: "آگهی‌های من | سقفینو", robots: { index: false, follow: false } };

// Listings registered by the signed-in user, newest first.
export default async function MyAdsPage() {
  const user = await getCurrentUser();
  if (!user) return <main className="container pb-16 pt-23.25 text-gray-8">برای دیدن آگهی‌های خود ابتدا وارد شوید.</main>;
  await connectDB();
  const items = JSON.parse(JSON.stringify(await Listing.find({ ownerId: user.id }, { _id: 0, __v: 0, ownerId: 0 }).sort({ id: -1 }).lean())) as ListingItem[];
  return (
    <main className="container flex flex-col gap-6 pb-16 pt-23.25">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-12 md:text-[32px]">آگهی‌های من</h1>
          <p className="mt-1 text-sm text-primary">{toPersianDigits(items.length)} آگهی</p>
        </div>
        <Link href="/profile/new-ad" className="inline-flex h-11 items-center rounded-lg bg-primary px-5 text-sm text-white">ثبت آگهی جدید</Link>
      </div>
      {items.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">{items.map((item) => <ListingCard key={item.id} item={item} />)}</div>
      ) : (
        <p className="py-16 text-center text-gray-8">هنوز آگهی‌ای ثبت نکرده‌اید.</p>
      )}
    </main>
  );
}
