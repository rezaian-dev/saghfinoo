import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import SaveButton from "@/components/features/listing/save-button";
import { connectDB } from "@/lib/db/mongo";
import { Listing } from "@/lib/db/models";
import type { ListingItem } from "@/lib/db/listings";
import { imageSrc, PROPERTY_LABELS, TRANSACTION_LABELS } from "@/lib/listing/labels";
import { getCurrentUser } from "@/lib/user/session";
import { savedListingIds } from "@/lib/user/saved-listings";
import { formatPrice, toPersianDigits } from "@/lib/format";

type Params = Promise<{ id: string }>;
type Detail = ListingItem & {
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

// Listing by numeric id, or null for unknown ids.
async function loadListing(rawId: string): Promise<Detail | null> {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) return null;
  await connectDB();
  return (await Listing.findOne({ id }, { _id: 0, __v: 0 }).lean()) as unknown as Detail | null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const item = await loadListing((await params).id);
  return { title: item ? `${PROPERTY_LABELS[item.propertyType] ?? "ملک"} در ${item.labelCity} | سقفینو` : "آگهی یافت نشد | سقفینو" };
}

const fact = (label: string, value: string | number | boolean | undefined) =>
  value === undefined || value === "" ? null : (
    <div key={label} className="flex items-center justify-between gap-3 border-b border-gray-4 py-3 text-sm">
      <dt className="text-gray-8">{label}</dt>
      <dd className="font-medium text-gray-12">{typeof value === "boolean" ? (value ? "دارد" : "ندارد") : typeof value === "number" ? toPersianDigits(value) : value}</dd>
    </div>
  );

// Listing detail: gallery, price, facts and the advisor. Signed-in users can save it.
export default async function ListingDetailPage({ params }: { params: Params }) {
  const item = await loadListing((await params).id);
  if (!item) notFound();
  const user = await getCurrentUser();
  const initialSaved = user ? (await savedListingIds(user.id)).includes(item.id) : false;
  const isRent = item.transactionType === "rent";
  const price = isRent ? item.rent : item.price;
  const title = `${PROPERTY_LABELS[item.propertyType] ?? "ملک"} ${TRANSACTION_LABELS[item.transactionType ?? "buy"]} در ${item.labelCity}`;

  return (
    <main className="container flex flex-col gap-8 pb-16 pt-[93px]">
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
          <SaveButton listingId={item.id} initialSaved={initialSaved} />
        </div>
      </div>

      <section aria-label="تصاویر آگهی" className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {item.images.slice(0, 6).map((img, i) => (
          <div key={img.id} className={`relative h-[220px] overflow-hidden rounded-xl bg-gray-2 ${i === 0 ? "md:col-span-2 md:h-[360px]" : ""}`}>
            <Image src={imageSrc(img.img)} alt={img.alt || title} fill priority={i === 0} sizes="(min-width: 768px) 66vw, 100vw" className="object-cover" />
          </div>
        ))}
      </section>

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
      </div>
    </main>
  );
}
