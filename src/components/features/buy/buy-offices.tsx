import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, ChevronLeft, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { toPersianDigits } from "@/lib/format";
import type { CatalogDoc } from "@/lib/db/models";

type OfficeCard = CatalogDoc & { title: string; location: string; popularity: string; activeAd: string; comment: string; image: string; tikBlue?: boolean; alt?: string };

// Same relative-path fix as the listing card: keep the part from "images/" on.
const imageSrc = (path: string) => `/${path.slice(path.indexOf("images/"))}`;

// Real-estate office cards from the database (first four Tehran offices).
export default function BuyOffices({ offices }: { offices: OfficeCard[] }) {
  return (
    <section className="relative rounded-xl bg-gray-2 px-4 py-8 md:px-10 md:py-12.5">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="text-right text-xl font-bold text-gray-12 md:text-[28px]">دفاتر املاک مرتبط</h2>
        <Link href="/realators" className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline">
          مشاهده همه <ChevronLeft className="size-4" aria-hidden />
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-4">
        {offices.slice(0, 4).map((office) => (
          <Link key={String(office.id)} href={`/realestates/${office.id}`} className="group block rounded-xl outline-offset-4">
          <Card className="h-full gap-3 rounded-xl border-gray-4 p-5 text-center shadow-border transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
            <div className="relative mx-auto h-17.5 w-25">
              {office.image ? (
                <Image src={imageSrc(office.image)} alt={office.alt ?? office.title} fill sizes="100px" className="object-contain" />
              ) : (
                <span className="flex size-full items-center justify-center rounded-lg bg-gray-3 text-lg font-bold text-gray-9" aria-hidden>{office.title.slice(0, 1)}</span>
              )}
            </div>
            <p className="flex items-center justify-center gap-1 font-bold text-gray-12">
              {office.title}
              {office.tikBlue && <BadgeCheck className="size-4 text-info" aria-label="تأیید شده" />}
            </p>
            <p className="text-sm text-gray-12">{office.location}</p>
            <p className="flex items-center justify-center gap-1 text-xs text-gray-8">
              <Star className="size-3" aria-hidden />
              میزان رضایتمندی: {office.popularity}
            </p>
            <p className="text-xs text-gray-8">آگهی‌های فعال: {office.activeAd}</p>
            <p className="text-xs text-gray-8">مشاهده نظرات کاربران: {toPersianDigits(office.comment)}</p>
          </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
