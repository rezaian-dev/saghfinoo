import type { Metadata } from "next";
import ListingForm from "@/components/features/listing/listing-form";
import { getSiteContent } from "@/lib/db/site-content";
import { getCurrentUser } from "@/lib/user/session";

export const metadata: Metadata = { title: "ثبت آگهی | سقفینو", robots: { index: false, follow: false } };

// Ad registration: signed-in users publish a listing they own.
export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <main className="container flex max-w-xl flex-col gap-4 pb-16 pt-23.25 text-gray-8">
        <h1 className="text-2xl font-bold text-gray-12 md:text-[32px]">ثبت آگهی</h1>
        <p>برای ثبت آگهی ابتدا وارد سقفینو شوید.</p>
      </main>
    );
  }
  const cities = await getSiteContent("cities");
  return (
    <main className="container flex max-w-3xl flex-col gap-6 pb-16 pt-23.25">
      <h1 className="text-2xl font-bold text-gray-12 md:text-[32px]">ثبت آگهی</h1>
      <ListingForm cities={cities} />
    </main>
  );
}
