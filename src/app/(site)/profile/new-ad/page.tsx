import type { Metadata } from "next";
import { redirect } from "next/navigation";
import ListingForm from "@/components/features/listing/listing-form";
import { getSiteContent } from "@/lib/db/site-content";
import { getCurrentUser } from "@/lib/user/session";

export const metadata: Metadata = { title: "ثبت آگهی | سقفینو", robots: { index: false, follow: false } };

// Ad registration for signed-in users. Visitors are sent to sign in and return here.
export default async function NewAdPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Fprofile%2Fnew-ad");
  const cities = await getSiteContent("cities");
  return (
    <main className="container flex max-w-3xl flex-col gap-6 pb-16 pt-23.25">
      <h1 className="text-2xl font-bold text-gray-12 md:text-[32px]">ثبت آگهی</h1>
      <ListingForm cities={cities} />
    </main>
  );
}
