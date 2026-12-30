import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import SaveButton from "@/components/features/listing/save-button";
import CompareToggle from "@/components/features/listing/compare-toggle";
import ListingCalculator from "@/components/features/listing/listing-calculator";
import PriceInsightNote from "@/components/features/listing/price-insight-note";
import StartChatButton from "@/components/features/chat/start-chat-button";
import VisitRequestPanel from "@/components/features/visits/visit-request-panel";
import { priceInsight } from "@/lib/db/price-insight";
import JsonLd from "@/components/seo/json-ld";
import { connectDB } from "@/lib/db/mongo";
import { Listing } from "@/lib/db/models";
import type { ListingItem } from "@/lib/db/listings";
import { imageSrc, PROPERTY_LABELS, TRANSACTION_LABELS } from "@/lib/listing/labels";
import { formatPrice, toPersianDigits } from "@/lib/format";
import { absoluteUrl, SITE_NAME } from "@/lib/seo/site";
import { cn } from "@/lib/utils";
import { listingPath, listingSlug, parseIdParam } from "@/lib/seo/paths";

type Params = Promise<{ slug: string }>;
type Detail = ListingItem & {
  city: string;
  ownerId?: string;
  address?: string;
  bedrooms?: number;
  floor?: number;
  totalFloors?: number;
  parking?: number;
  storage?: number;
  elevator?: number | boolean;
  ageBuilding?: number;
  mortgage?: number;
  propertyCode?: number;
  documentTypeLabel?: string;
  advisor?: { name: string; office?: string; mobileNumber?: string };
};

// Listing by the numeric id in the URL, or null for unknown ids.
async function loadListing(param: string): Promise<Detail | null> {
  const parsed = parseIdParam(param);
  if (!parsed) return null;
  const { id } = parsed;
  await connectDB();
  return (await Listing.findOne({ id }, { _id: 0, __v: 0 }).lean()) as unknown as Detail | null;
}

// SSG: every listing is built at build time; new ones are generated on first request (dynamicParams).
export const revalidate = 300;

export async function generateStaticParams() {
  await connectDB();
  const items = (await Listing.find({}, { _id: 0, id: 1, propertyType: 1, transactionType: 1 }).lean()) as unknown as ListingItem[];
  return items.map((item) => ({ slug: listingSlug(item) }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const item = await loadListing((await params).slug);
  if (!item) return { title: "آگهی یافت نشد | سقفینو", robots: { index: false } };
  const kind = PROPERTY_LABELS[item.propertyType] ?? "ملک";
  const trx = TRANSACTION_LABELS[item.transactionType ?? "buy"];
  const description = `${kind} ${trx} در ${item.labelCity}${item.size ? `، ${toPersianDigits(item.size)} متر` : ""}${item.bedrooms ? `، ${toPersianDigits(item.bedrooms)} خواب` : ""}${item.address ? `، ${item.address}` : ""}.`;
  const url = listingPath(item);
  return {
    title: `${kind} ${trx} در ${item.labelCity} | سقفینو`,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", title: `${kind} ${trx} در ${item.labelCity}`, description, url, siteName: SITE_NAME, locale: "fa_IR" },
  };
}

const fact = (label: string, value: string | number | boolean | undefined) =>
  value === undefined || value === "" ? null : (
    <div key={label} className="flex items-center justify-between gap-3 border-b border-gray-4 py-3 text-sm">
      <dt className="text-gray-8">{label}</dt>
      <dd className="font-medium text-gray-12">{typeof value === "boolean" ? (value ? "دارد" : "ندارد") : typeof value === "number" ? toPersianDigits(value) : value}</dd>
    </div>
  );

// Listing detail: gallery, price, facts and the advisor. Signed-in users can save it.
// Cell classes for the photo grid so every layout fills its 4×2 grid (1–5 photos).
function galleryCell(count: number, i: number) {
  if (i === 0) {
    const hero = count === 1 ? "md:col-span-4" : "md:col-span-2";
    return `col-span-2 h-72 md:h-full md:row-span-2 ${hero}`;
  }
  if (count === 2) return "h-32 md:col-span-2 md:row-span-2 md:h-full";
  if (count === 3) return "h-32 md:row-span-2 md:h-full";
  if (count === 4 && i === 1) return "h-32 md:row-span-2 md:h-full";
  return "h-32 md:h-full";
}

export default async function ListingDetailPage({ params }: { params: Params }) {
  const param = (await params).slug;
  const item = await loadListing(param);
  if (!item) notFound();
  // Old numeric URLs (e.g. /realestate/3) permanently redirect to the descriptive slug.
  if (param !== listingSlug(item)) permanentRedirect(listingPath(item));
  const isRent = item.transactionType === "rent";
  const price = isRent ? item.rent : item.price;
  const insight = await priceInsight(item);
  const title = `${PROPERTY_LABELS[item.propertyType] ?? "ملک"} ${TRANSACTION_LABELS[item.transactionType ?? "buy"]} در ${item.labelCity}`;
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "RealEstateListing",
      name: title,
      url: absoluteUrl(listingPath(item)),
      description: `${title}${item.size ? `، ${item.size} متر` : ""}`,
      about: { "@type": "Residence", ...(item.bedrooms ? { numberOfRooms: item.bedrooms } : {}), ...(item.size ? { floorSize: { "@type": "QuantitativeValue", value: item.size, unitCode: "MTK" } } : {}) },
      address: { "@type": "PostalAddress", addressCountry: "IR", addressLocality: item.labelCity, streetAddress: item.address },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: isRent ? "اجاره" : "خرید", item: absoluteUrl(isRent ? "/rent" : "/buy") },
        { "@type": "ListItem", position: 3, name: title, item: absoluteUrl(listingPath(item)) },
      ],
    },
  ];

  return (
    <main className="container flex flex-col gap-8 pb-16 pt-23.25">
      {structured.map((data, i) => <JsonLd key={i} data={data} />)}
      <nav aria-label="مسیر صفحه" className="flex flex-wrap items-center gap-2 text-sm text-gray-8">
        <Link href={isRent ? "/rent" : "/buy"} className="hover:text-primary">{isRent ? "اجاره" : "خرید"} ملک</Link>
        <span aria-hidden>/</span>
        <span className="text-gray-12">آگهی {toPersianDigits(item.id)}</span>
      </nav>

      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-gray-12 md:text-[32px]">{title}</h1>
          <p className="mt-1 text-sm text-gray-8">{item.address ?? item.shortLocation}</p>
        </div>
        <div className="flex flex-col items-start gap-3 md:items-end">
          {price !== undefined && <p className="text-xl font-bold text-primary">{formatPrice(price)}{isRent ? " ماهانه" : ""}</p>}
          <div className="flex flex-wrap gap-2">
            <SaveButton listingId={item.id} />
            <CompareToggle listingId={item.id} />
          </div>
        </div>
      </div>

      {/* Desktop: a 4×2 grid that always fills. The first image takes the left 2×2 block; the rest fill the right side. Mobile: two columns. */}
      <section aria-label="تصاویر آگهی" className="grid grid-cols-2 gap-3 md:h-105 md:grid-cols-4 md:grid-rows-2">
        {item.images.slice(0, 5).map((img, i) => (
          <div key={img.id} className={cn("relative overflow-hidden rounded-xl bg-gray-2", galleryCell(Math.min(item.images.length, 5), i))}>
            <Image src={imageSrc(img.img)} alt={img.alt || title} fill priority={i === 0} sizes="(min-width: 768px) 66vw, 100vw" className="object-cover" />
          </div>
        ))}
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <ListingCalculator transactionType={isRent ? "rent" : "buy"} price={item.price} rent={item.rent} />
        {insight && <PriceInsightNote insight={insight} />}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <dl className="rounded-xl border border-gray-4 bg-white px-5 shadow-border">
          {fact("متراژ", `${toPersianDigits(item.size)} متر`)}
          {fact("اتاق خواب", item.bedrooms)}
          {fact("طبقه", item.floor !== undefined && item.totalFloors !== undefined ? `${toPersianDigits(item.floor)} از ${toPersianDigits(item.totalFloors)}` : undefined)}
          {fact("پارکینگ", item.parking)}
          {fact("انباری", item.storage)}
          {fact("آسانسور", item.elevator === undefined ? undefined : Boolean(item.elevator))}
          {fact("سن بنا (سال)", item.ageBuilding)}
          {fact("رهن (ودیعه)", item.mortgage ? formatPrice(item.mortgage) : undefined)}
          {fact("نوع سند", item.documentTypeLabel)}
          {fact("تاریخ ثبت", item.releaseTime)}
          {fact("کد آگهی", item.propertyCode)}
        </dl>

        {item.advisor && (
          <aside className="flex flex-col gap-3 rounded-xl border border-gray-4 bg-white p-5 shadow-border">
            <h2 className="text-lg font-bold text-gray-12">مشاور</h2>
            <p className="text-sm text-gray-12">{item.advisor.name}</p>
            {item.advisor.office && <p className="text-sm text-gray-8">{item.advisor.office}</p>}
            {item.advisor.mobileNumber && (
              <a href={`tel:${item.advisor.mobileNumber}`} className="inline-flex h-11 items-center justify-center rounded-lg bg-primary text-sm font-medium text-white">
                تماس با مشاور
              </a>
            )}
          </aside>
        )}

        {item.ownerId && (
          <aside className="flex flex-col gap-3 rounded-xl border border-gray-4 bg-white p-5 shadow-border">
            <h2 className="text-lg font-bold text-gray-12">مالک آگهی</h2>
            <p className="text-sm text-gray-8">پیام شما فقط برای مالک این آگهی ارسال می‌شود.</p>
            <StartChatButton listingId={item.id} />
          </aside>
        )}

        {item.ownerId && <VisitRequestPanel listingId={item.id} />}
      </div>
    </main>
  );
}
