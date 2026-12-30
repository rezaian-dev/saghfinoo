import type { Metadata } from "next";
import Image from "next/image";
import { Phone } from "lucide-react";
import { connectDB } from "@/lib/db/mongo";
import { Agent } from "@/lib/db/models";
import { imageSrc } from "@/lib/listing/labels";
import { toPersianDigits } from "@/lib/format";

export const metadata: Metadata = { title: "مشاوران املاک | سقفینو", description: "مشاوران املاک سقفینو؛ گفتگو با مشاوران معتبر برای خرید، فروش و اجاره ملک.", alternates: { canonical: "/realators" } };

type AgentItem = { id: number; name: string; agency: string; ratingText: string; listingCount: number; image: string; alt: string; contactNumbers?: { href: string; display: string }[] };

// Real estate advisors: photo, agency, rating, active listings and a call link.
// ISR: content pages are regenerated at most every 5 minutes, and immediately after admin edits (on-demand).
export const revalidate = 300;

export default async function RealatorsPage() {
  await connectDB();
  const agents = (await Agent.find({}, { _id: 0, __v: 0 }).sort({ id: 1 }).lean()) as unknown as AgentItem[];
  return (
    <main className="container flex flex-col gap-8 pb-16 pt-23.25">
      <div>
        <h1 className="text-2xl font-bold text-gray-12 md:text-[32px]">مشاوران املاک</h1>
        <p className="mt-1 text-sm text-primary">{toPersianDigits(agents.length)} مشاور</p>
      </div>
      {agents.length > 0 ? (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {agents.map((a) => {
            const phone = a.contactNumbers?.find((c) => c.href.startsWith("tel:"));
            return (
              <li key={a.id} className="flex flex-col items-center gap-3 rounded-xl border border-gray-4 bg-white p-5 text-center shadow-border">
                <div className="relative size-24 overflow-hidden rounded-full bg-gray-2">
                  <Image src={imageSrc(a.image)} alt={a.alt || a.name} fill sizes="96px" className="object-cover" />
                </div>
                <h2 className="font-bold text-gray-12">{a.name}</h2>
                <p className="text-sm text-gray-8">{a.agency}</p>
                <p className="text-xs text-gray-8">{a.ratingText} · {toPersianDigits(a.listingCount)} آگهی</p>
                {phone && (
                  <a href={phone.href} className="inline-flex h-10 items-center gap-2 rounded-lg border border-gray-5 px-4 text-sm text-gray-12 hover:border-primary hover:text-primary">
                    <Phone className="size-4" aria-hidden />{phone.display}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="py-16 text-center text-gray-8">مشاوری ثبت نشده است.</p>
      )}
    </main>
  );
}
