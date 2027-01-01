import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import ListingGallery from "@/components/features/listing/listing-gallery";
import SaveButton from "@/components/features/listing/save-button";
import ShareListing from "@/components/features/listing/share-listing";
import CompareToggle from "@/components/features/listing/compare-toggle";
import ListingCalculator from "@/components/features/listing/listing-calculator";
import PriceInsightNote from "@/components/features/listing/price-insight-note";
import StartChatButton from "@/components/features/chat/start-chat-button";
import VisitRequestPanel from "@/components/features/visits/visit-request-panel";
import { priceInsight } from "@/lib/db/price-insight";
import JsonLd from "@/components/seo/json-ld";
import { connectDB } from "@/lib/db/mongo";
import { Listing, PUBLIC_LISTING } from "@/lib/db/models";
import type { ListingItem } from "@/lib/db/listings";
import { imageSrc, PROPERTY_LABELS, TRANSACTION_LABELS } from "@/lib/listing/labels";
import { formatPrice, toPersianDigits } from "@/lib/format";
import { absoluteUrl, SITE_NAME } from "@/lib/seo/site";
import { listingPath, listingSlug, parseIdParam } from "@/lib/seo/paths";
import Breadcrumb from "@/components/features/shared/breadcrumb";
import { Bath, BedDouble, CalendarDays, CarFront, FileText, Hash, Hourglass, Layers, MoveVertical, Ruler, ShowerHead, Warehouse, Wallet, type LucideIcon } from "lucide-react";

type Params = Promise<{ slug: string }>;
type Detail = ListingItem & {
  city: string;
  ownerId?: string;
  address?: string;
  bedrooms?: number;
  bathrooms?: number;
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
  return (await Listing.findOne({ id, ...PUBLIC_LISTING }, { _id: 0, __v: 0 }).lean()) as unknown as Detail | null;
}

// SSG: the most viewed listings are built at build time; the rest are generated on first request and cached (dynamicParams).
export const revalidate = 300;

const PRERENDER_LIMIT = 300;

export async function generateStaticParams() {
  await connectDB();
  const items = (await Listing.find(PUBLIC_LISTING, { _id: 0, id: 1, propertyType: 1, transactionType: 1 })
    .sort({ viewCount: -1, id: 1 })
    .limit(PRERENDER_LIMIT)
    .lean()) as unknown as ListingItem[];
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

const display = (value: string | number | boolean) => (typeof value === "boolean" ? (value ? "دارد" : "ندارد") : typeof value === "number" ? toPersianDigits(value) : value);

// Spec icon tile: one relevant lucide icon per property attribute.
const IconTile = ({ icon: Icon }: { icon: LucideIcon }) => (
  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-1 text-primary ring-1 ring-primary/10">
    <Icon className="size-4.5" aria-hidden />
  </span>
);

const fact = (label: string, value: string | number | boolean | undefined, icon: LucideIcon) =>
  value === undefined || value === "" ? null : (
    <div key={label} className="flex items-center justify-between gap-3 py-3">
      <dt className="flex items-center gap-3 text-sm text-gray-8">
        <IconTile icon={icon} />
        {label}
      </dt>
      <dd className="text-end text-sm font-bold text-gray-12">{display(value)}</dd>
    </div>
  );

// Key facts shown as tiles above the details: only the ones the listing has.
const keyFact = (label: string, value: string | number | undefined, icon: LucideIcon) =>
  value === undefined ? null : (
    <div key={label} className="group flex items-center gap-3 rounded-2xl border border-gray-4 bg-white p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
      <IconTile icon={icon} />
      <div className="min-w-0">
        <dt className="text-xs text-gray-8">{label}</dt>
        <dd className="truncate text-base font-bold text-gray-12">{display(value)}</dd>
      </div>
    </div>
  );

// Listing detail: gallery, price, facts and the advisor. Signed-in users can save it.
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
    <main className="container flex flex-col gap-6 pb-16 pt-23.25 md:gap-8">
      {structured.map((data, i) => <JsonLd key={i} data={data} />)}
      <Breadcrumb items={[{ label: isRent ? "اجاره ملک" : "خرید ملک", href: isRent ? "/rent" : "/buy" }, { label: `آگهی ${toPersianDigits(item.id)}` }]} />

      <header className="flex flex-col gap-5 rounded-2xl border border-gray-4 bg-white p-5 shadow-border md:flex-row md:items-start md:justify-between md:p-7">
        <div className="min-w-0 space-y-2">
          <p className="text-xs font-bold text-primary">{isRent ? "اجاره" : "فروش"} · آگهی {toPersianDigits(item.id)}</p>
          <h1 className="text-2xl font-extrabold leading-snug text-gray-12 md:text-[30px]">{title}</h1>
          <p className="flex items-center gap-1.5 text-sm text-gray-8">
            <span aria-hidden className="size-1.5 rounded-full bg-gray-6" />
            {item.address ?? item.shortLocation}
          </p>
        </div>
        <div className="flex flex-col gap-4 md:items-end">
          {price !== undefined && (
            <p className="rounded-xl bg-primary/5 px-4 py-2.5 text-xl font-extrabold text-primary md:text-2xl">
              {formatPrice(price)}{isRent ? " ماهانه" : ""}
            </p>
          )}
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-2 md:flex md:justify-end">
              <SaveButton listingId={item.id} className="h-11 w-full justify-center rounded-xl" />
              <CompareToggle listingId={item.id} className="h-11 w-full justify-center rounded-xl" />
            </div>
            <ShareListing title={title} path={listingPath(item)} />
          </div>
        </div>
      </header>

      <ListingGallery images={item.images.map((img) => ({ id: img.id, src: imageSrc(img.img), alt: img.alt || title }))} />

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="خلاصه مشخصات">
        {keyFact("متراژ", item.size ? `${toPersianDigits(item.size)} متر` : undefined, Ruler)}
        {keyFact("اتاق خواب", item.bedrooms, BedDouble)}
        {keyFact("سرویس بهداشتی", item.bathrooms, ShowerHead)}
        {keyFact("طبقه", item.floor !== undefined && item.totalFloors !== undefined ? `${toPersianDigits(item.floor)} از ${toPersianDigits(item.totalFloors)}` : undefined, Layers)}
      </dl>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start lg:gap-8">
        <div className="flex flex-col gap-6">
          <section aria-labelledby="details-title" className="rounded-2xl border border-gray-4 bg-white px-5 shadow-border md:px-6">
            <h2 id="details-title" className="pt-5 text-lg font-bold text-gray-12">مشخصات کامل</h2>
            <dl className="grid divide-y divide-gray-4 md:grid-cols-2 md:gap-x-10 md:divide-y-0 [&>div]:md:border-b [&>div]:md:border-gray-4">
              {fact("متراژ", `${toPersianDigits(item.size)} متر`, Ruler)}
              {fact("اتاق خواب", item.bedrooms, BedDouble)}
              {fact("سرویس بهداشتی", item.bathrooms, Bath)}
              {fact("طبقه", item.floor !== undefined && item.totalFloors !== undefined ? `${toPersianDigits(item.floor)} از ${toPersianDigits(item.totalFloors)}` : undefined, Layers)}
              {fact("پارکینگ", item.parking, CarFront)}
              {fact("انباری", item.storage, Warehouse)}
              {fact("آسانسور", item.elevator === undefined ? undefined : Boolean(item.elevator), MoveVertical)}
              {fact("سن بنا (سال)", item.ageBuilding, Hourglass)}
              {fact("رهن (ودیعه)", item.mortgage ? formatPrice(item.mortgage) : undefined, Wallet)}
              {fact("نوع سند", item.documentTypeLabel, FileText)}
              {fact("تاریخ ثبت", item.releaseTime, CalendarDays)}
              {fact("کد آگهی", item.propertyCode, Hash)}
            </dl>
            <div className="pb-5" />
          </section>

          <div className="grid gap-4 md:grid-cols-2">
            <ListingCalculator transactionType={isRent ? "rent" : "buy"} price={item.price} rent={item.rent} />
            {insight && <PriceInsightNote insight={insight} />}
          </div>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-28">
          {item.advisor && (
            <section aria-labelledby="advisor-title" className="flex flex-col gap-3 rounded-2xl border border-gray-4 bg-white p-5 shadow-border">
              <h2 id="advisor-title" className="text-xs font-bold text-gray-8">مشاور این آگهی</h2>
              <p className="text-base font-bold text-gray-12">{item.advisor.name}</p>
              {item.advisor.office && <p className="text-sm text-gray-8">{item.advisor.office}</p>}
              {item.advisor.mobileNumber && (
                <a href={`tel:${item.advisor.mobileNumber}`} className="inline-flex h-11 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white transition-colors hover:bg-primary/90">
                  تماس با مشاور
                </a>
              )}
            </section>
          )}

          {item.ownerId && (
            <section aria-labelledby="owner-title" className="flex flex-col gap-3 rounded-2xl border border-gray-4 bg-white p-5 shadow-border">
              <h2 id="owner-title" className="text-base font-bold text-gray-12">مالک آگهی</h2>
              <p className="text-sm text-gray-8">پیام شما فقط برای مالک این آگهی ارسال می‌شود.</p>
              <StartChatButton listingId={item.id} />
            </section>
          )}

          {item.ownerId && <VisitRequestPanel listingId={item.id} />}
        </aside>
      </div>
    </main>
  );
}
