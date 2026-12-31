import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connectDB } from "@/lib/db/mongo";
import { Listing } from "@/lib/db/models";
import { MAX_COMPARE } from "@/lib/compare/limits";
import { imageSrc, PROPERTY_LABELS } from "@/lib/listing/labels";
import { formatPrice, toPersianDigits } from "@/lib/format";
import { listingPath } from "@/lib/seo/paths";
import Breadcrumb from "@/components/features/shared/breadcrumb";

export const metadata: Metadata = { title: "مقایسه آگهی‌ها | سقفینو", robots: { index: false, follow: false } };

type Row = { id: number; labelCity: string; shortLocation: string; propertyType: string; transactionType?: string; price?: number; rent?: number; size: number; bedrooms?: number; parking?: number; storage?: number; ageBuilding?: number; images: { img: string; alt: string }[] };

// Parses ?ids=1,2,3 into up to MAX_COMPARE distinct positive ids.
const parseIds = (raw: string | undefined) =>
  [...new Set((raw ?? "").split(",").map((x) => Number(x)).filter((n) => Number.isInteger(n) && n > 0))].slice(0, MAX_COMPARE);

// Side-by-side comparison of up to three listings. Shareable: the ids are in the URL.
export default async function ComparePage({ searchParams }: { searchParams: Promise<{ ids?: string }> }) {
  const ids = parseIds((await searchParams).ids);
  let rows: Row[] = [];
  if (ids.length) {
    await connectDB();
    const docs = (await Listing.find({ id: { $in: ids } }, { _id: 0, id: 1, labelCity: 1, shortLocation: 1, propertyType: 1, transactionType: 1, price: 1, rent: 1, size: 1, bedrooms: 1, parking: 1, storage: 1, ageBuilding: 1, images: { $slice: 1 } }).lean()) as unknown as Row[];
    // Keep the order the user picked.
    rows = ids.map((id) => docs.find((d) => d.id === id)).filter((d): d is Row => Boolean(d));
  }

  if (rows.length < 2) {
    return (
      <main className="container flex max-w-xl flex-col gap-4 pb-16 pt-23.25">
      <Breadcrumb items={[{ label: "مقایسه آگهی‌ها" }]} />
        <h1 className="text-2xl font-bold text-gray-12">مقایسه آگهی‌ها</h1>
        <p className="text-sm text-gray-8">برای مقایسه حداقل دو آگهی را انتخاب کنید. از صفحه‌ی نتایج خرید یا اجاره می‌توانید آگهی‌ها را اضافه کنید.</p>
        <Link href="/buy" className="inline-flex h-11 w-fit items-center rounded-lg bg-primary px-6 text-sm text-white">مشاهده آگهی‌های خرید</Link>
      </main>
    );
  }

  const label = (value: number | undefined | null, fmt: (n: number) => string = (n) => toPersianDigits(n)) => (value === undefined || value === null ? "—" : fmt(value));
  const rowsDef: { name: string; value: (r: Row) => string }[] = [
    { name: "نوع", value: (r) => `${r.transactionType === "rent" ? "اجاره" : "خرید"} ${PROPERTY_LABELS[r.propertyType] ?? ""}` },
    { name: "شهر", value: (r) => r.labelCity },
    { name: "قیمت", value: (r) => label(r.transactionType === "rent" ? r.rent : r.price, formatPrice) },
    { name: "قیمت هر متر", value: (r) => { const p = r.transactionType === "rent" ? undefined : r.price; return p && r.size ? formatPrice(Math.round(p / r.size)) : "—"; } },
    { name: "متراژ", value: (r) => `${toPersianDigits(r.size)} متر` },
    { name: "اتاق خواب", value: (r) => label(r.bedrooms) },
    { name: "پارکینگ", value: (r) => label(r.parking) },
    { name: "انباری", value: (r) => label(r.storage) },
    { name: "سن بنا (سال)", value: (r) => label(r.ageBuilding) },
    { name: "نشانی", value: (r) => r.shortLocation },
  ];

  return (
    <main className="container flex flex-col gap-6 pb-24 pt-23.25">
      <Breadcrumb items={[{ label: "مقایسه آگهی‌ها" }]} />
      <h1 className="text-2xl font-bold text-gray-12">مقایسه آگهی‌ها</h1>
      <div className="overflow-x-auto rounded-xl border border-gray-4 bg-white shadow-border">
        <table className="w-full min-w-150 border-collapse text-sm">
          <caption className="sr-only">مقایسه‌ی ویژگی‌های آگهی‌ها</caption>
          <thead>
            <tr className="border-b border-gray-4">
              <th scope="col" className="w-40 p-4 text-start text-gray-8">ویژگی</th>
              {rows.map((r) => (
                <th scope="col" key={r.id} className="p-4 text-start align-top">
                  <Link href={listingPath(r)} className="flex flex-col gap-2 hover:text-primary">
                    {r.images[0] && <Image src={imageSrc(r.images[0].img)} alt={r.images[0].alt} width={240} height={160} className="h-40 w-full rounded-lg object-cover" />}
                    <span className="text-sm font-bold text-gray-12">آگهی {toPersianDigits(r.id)}</span>
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rowsDef.map((def) => (
              <tr key={def.name} className="border-b border-gray-4 last:border-b-0">
                <th scope="row" className="p-4 text-start font-normal text-gray-8">{def.name}</th>
                {rows.map((r) => <td key={r.id} className="p-4 text-gray-12">{def.value(r)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
