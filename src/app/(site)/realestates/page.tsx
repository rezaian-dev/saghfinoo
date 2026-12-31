import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Star, BadgeCheck } from "lucide-react";
import { connectDB } from "@/lib/db/mongo";
import { RealestateCard } from "@/lib/db/models";
import { getSiteContent } from "@/lib/db/site-content";
import { imageSrc } from "@/lib/listing/labels";
import { toPersianDigits } from "@/lib/format";
import Breadcrumb from "@/components/features/shared/breadcrumb";

export const metadata: Metadata = { title: "دفاتر املاک | سقفینو", description: "فهرست دفاتر معتبر املاک در سقفینو به همراه امتیاز و تعداد آگهی‌های فعال.", alternates: { canonical: "/realestates" } };

type Office = { id: number; title: string; location: string; popularity: string; activeAd: string; comment: string; image: string; alt: string; tikBlue?: boolean };

// Real estate offices: logo, location, rating and activity from the database.
// ISR: content pages are regenerated at most every 5 minutes, and immediately after admin edits (on-demand).
export const revalidate = 300;

// Optional ?city=<slug> narrows the list (footer and city links use it).
export default async function RealestatesPage({ searchParams }: { searchParams: Promise<{ city?: string }> }) {
  const { city } = await searchParams;
  await connectDB();
  const cities = await getSiteContent("cities");
  const cityName = city ? cities.find((c) => c.slug === city)?.name : undefined;
  const offices = (await RealestateCard.find(city ? { city } : {}, { _id: 0, __v: 0 }).sort({ id: 1 }).lean()) as unknown as Office[];
  return (
    <main className="container flex flex-col gap-8 pb-16 pt-23.25">
      <Breadcrumb items={city ? [{ label: "دفاتر املاک", href: "/realestates" }, { label: cityName ?? city }] : [{ label: "دفاتر املاک" }]} />
      <div>
        <h1 className="text-2xl font-bold text-gray-12 md:text-[32px]">{cityName ? `دفاتر املاک ${cityName}` : "دفاتر املاک"}</h1>
        <p className="mt-1 text-sm text-primary">{toPersianDigits(offices.length)} دفتر</p>
      </div>
      {offices.length > 0 ? (
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {offices.map((o) => (
            <li key={o.id} className="flex gap-4 rounded-xl border border-gray-4 bg-white p-5 shadow-border">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-gray-2">
                <Image src={imageSrc(o.image)} alt={o.alt || o.title} fill sizes="64px" className="object-contain p-1" />
              </div>
              <div className="min-w-0 space-y-2">
                <h2 className="flex items-center gap-1 font-bold text-gray-12">
                  <Link href={`/realestates/${o.id}`} className="truncate hover:text-primary hover:underline">{o.title}</Link>
                  {o.tikBlue && <BadgeCheck className="size-4 shrink-0 text-primary" aria-label="دفتر تأییدشده" />}
                </h2>
                <p className="text-sm text-gray-8">{o.location}</p>
                <p className="flex flex-wrap items-center gap-2 text-xs text-gray-8">
                  <span className="flex items-center gap-1"><Star className="size-3.5 text-primary" aria-hidden />{o.popularity}</span>
                  <span>· {o.activeAd} آگهی فعال</span>
                  <span>{o.comment}</span>
                </p>
                <Link href={`/realestates/${o.id}`} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">مشاهده دفتر</Link>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-16 text-center text-gray-8">دفتری ثبت نشده است.</p>
      )}
    </main>
  );
}
