import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Building2, MapPin, Phone, Star } from "lucide-react";
import { connectDB } from "@/lib/db/mongo";
import { Agent, Listing } from "@/lib/db/models";
import { imageSrc, PROPERTY_LABELS, TRANSACTION_LABELS } from "@/lib/listing/labels";
import { shortPrice } from "@/lib/listing/price";
import { toPersianDigits } from "@/lib/format";
import { listingPath } from "@/lib/seo/paths";
import { SITE_NAME } from "@/lib/seo/site";
import { getSiteContent } from "@/lib/db/site-content";

export const revalidate = 300;

type Params = Promise<{ id: string }>;

type AgentDoc = {
  id: number; name: string; agency: string; city: string; ratingText: string; image: string; alt: string;
  contactNumbers?: { type: string; href: string; display: string }[]; listingCount: number; isFemale?: boolean;
};
type ListingCard = {
  id: number; propertyType: string; transactionType: "buy" | "rent"; labelCity: string; shortLocation: string;
  size: number; bedrooms?: number; price?: number; rent?: number; images: { img: string; alt: string }[];
};

async function loadAgent(params: Params) {
  const { id } = await params;
  const numeric = Number(id);
  if (!Number.isInteger(numeric) || numeric <= 0) return null;
  await connectDB();
  return (await Agent.findOne({ id: numeric }, { _id: 0, __v: 0 }).lean()) as unknown as AgentDoc | null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const agent = await loadAgent(params);
  if (!agent) return { title: `مشاور یافت نشد | ${SITE_NAME}` };
  const cityName = (await getSiteContent("cities")).find((c) => c.slug === agent.city)?.name ?? agent.city;
  return {
    title: `${agent.name} - مشاور املاک | ${SITE_NAME}`,
    description: `${agent.name}، ${agent.agency} در ${cityName}. ${agent.ratingText} و ${toPersianDigits(agent.listingCount)} آگهی فعال.`,
    alternates: { canonical: `/realators/${agent.id}` },
    openGraph: { images: [imageSrc(agent.image)] },
  };
}

export default async function AdvisorPage({ params }: { params: Params }) {
  const agent = await loadAgent(params);
  if (!agent) notFound();

  const cities = await getSiteContent("cities");
  const cityName = cities.find((c) => c.slug === agent.city)?.name ?? agent.city;
  const listings = (await Listing.find(
    { "advisor.id": agent.id },
    { _id: 0, id: 1, propertyType: 1, transactionType: 1, labelCity: 1, shortLocation: 1, size: 1, bedrooms: 1, price: 1, rent: 1, images: { $slice: 1 } },
  ).sort({ id: -1 }).limit(24).lean()) as unknown as ListingCard[];

  const phones = agent.contactNumbers ?? [];
  const rating = agent.ratingText.replace(/^امتیاز\s*/, "");

  return (
    <main className="container flex flex-col gap-10 pb-16 pt-23.25">
      <nav aria-label="مسیر" className="text-sm text-gray-8">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/" className="hover:text-primary">خانه</Link></li>
          <li aria-hidden>/</li>
          <li><Link href="/realators" className="hover:text-primary">مشاوران املاک</Link></li>
          <li aria-hidden>/</li>
          <li className="text-gray-12" aria-current="page">{agent.name}</li>
        </ol>
      </nav>

      <section className="grid gap-8 rounded-2xl border border-gray-4 bg-white p-6 shadow-border md:grid-cols-[260px_1fr] md:p-10">
        <div className="relative mx-auto aspect-square w-full max-w-65 overflow-hidden rounded-2xl bg-gray-2">
          <Image src={imageSrc(agent.image)} alt={agent.alt || agent.name} fill sizes="260px" priority className="object-cover" />
        </div>
        <div className="flex flex-col gap-5">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-12 md:text-3xl">{agent.name}</h1>
            <p className="mt-2 flex items-center gap-2 text-gray-8"><Building2 className="size-4" aria-hidden />{agent.agency}</p>
            <p className="mt-1 flex items-center gap-2 text-gray-8"><MapPin className="size-4" aria-hidden />{cityName}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-gray-2 p-4">
              <p className="flex items-center gap-1 text-sm text-gray-8"><Star className="size-4 text-primary" aria-hidden />امتیاز</p>
              <p className="mt-1 font-bold text-gray-12">{rating}</p>
            </div>
            <div className="rounded-xl bg-gray-2 p-4">
              <p className="text-sm text-gray-8">آگهی فعال</p>
              <p className="mt-1 font-bold text-gray-12">{toPersianDigits(agent.listingCount)}</p>
            </div>
            <div className="rounded-xl bg-gray-2 p-4">
              <p className="text-sm text-gray-8">تماس مستقیم</p>
              <p className="mt-1 font-bold text-gray-12">{toPersianDigits(phones.length)} شماره</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {phones.map((p) => (
              <a key={p.href} href={p.href} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white hover:bg-primary/90">
                <Phone className="size-4" aria-hidden />{p.display}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="advisor-listings" className="space-y-5">
        <div className="flex items-end justify-between">
          <h2 id="advisor-listings" className="text-xl font-bold text-gray-12">آگهی‌های {agent.name}</h2>
          <span className="text-sm text-gray-8">{toPersianDigits(listings.length)} آگهی نمایش داده شده</span>
        </div>
        {listings.length > 0 ? (
          <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {listings.map((l) => (
              <li key={l.id}>
                <Link href={listingPath(l)} className="group flex h-full flex-col overflow-hidden rounded-xl border border-gray-4 bg-white shadow-border transition-shadow hover:shadow-lg">
                  <div className="relative aspect-4/3 bg-gray-2">
                    {l.images[0] && <Image src={imageSrc(l.images[0].img)} alt={l.images[0].alt || ""} fill sizes="(min-width:1280px) 33vw, 50vw" className="object-cover transition-transform group-hover:scale-105" />}
                    <span className="absolute start-3 top-3 rounded-md bg-white/95 px-2 py-1 text-xs font-bold text-gray-12">{TRANSACTION_LABELS[l.transactionType]}</span>
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <p className="text-sm text-gray-8">{PROPERTY_LABELS[l.propertyType] ?? "ملک"} · {l.labelCity}</p>
                    <p className="font-bold text-gray-12">{shortPrice(l.transactionType === "rent" ? (l.rent ?? 0) : (l.price ?? 0))}</p>
                    <p className="text-xs text-gray-8">{toPersianDigits(l.size)} متر · {l.bedrooms ? `${toPersianDigits(l.bedrooms)} خواب` : "بدون اتاق خواب"}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed border-gray-5 p-10 text-center text-gray-8">این مشاور در حال حاضر آگهی فعالی ندارد.</p>
        )}
      </section>
    </main>
  );
}
