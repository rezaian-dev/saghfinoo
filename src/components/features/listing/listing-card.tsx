import Image from "next/image";
import Link from "next/link";
import { BedDouble, ImageOff, MapPin, Ruler, ShowerHead } from "lucide-react";
import CompareToggle from "@/components/features/listing/compare-toggle";
import SaveButton from "@/components/features/listing/save-button";
import { imageSrc, PROPERTY_LABELS } from "@/lib/listing/labels";
import { formatPrice, toPersianDigits } from "@/lib/format";
import type { ListingItem } from "@/lib/db/listings";
import { listingPath } from "@/lib/seo/paths";

// Listing card: photo with a deal badge and price over a soft gradient, a spec row with icons,
// and compare. Save and compare sit outside the link so they never navigate.
export default function ListingCard({ item }: { item: ListingItem }) {
  const cover = item.images[0];
  const isRent = item.transactionType === "rent";
  const price = isRent ? item.rent : item.price;
  const propertyLabel = PROPERTY_LABELS[item.propertyType] ?? "ملک";
  const specs = [
    item.size ? { icon: Ruler, text: `${toPersianDigits(item.size)} متر` } : null,
    item.bedrooms ?  { icon: BedDouble, text: `${toPersianDigits(item.bedrooms)} خواب` } : null,
    item.bathrooms ?  { icon: ShowerHead, text: `${toPersianDigits(item.bathrooms)} سرویس` } : null,
  ].filter((spec): spec is { icon: typeof Ruler; text: string } => spec !== null);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-gray-4 bg-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-primary/20 hover:shadow-xl">
      <Link href={listingPath(item)} className="flex flex-1 flex-col outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-2">
          {cover ? (
            <Image
              src={imageSrc(cover.img)}
              alt={cover.alt}
              fill
              sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex size-full items-center justify-center gap-2 text-sm text-gray-8" aria-label="بدون تصویر">
              <ImageOff className="size-5" aria-hidden />
              بدون تصویر
            </div>
          )}
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" />
          <span className="absolute start-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white shadow-md">
            {isRent ? "اجاره" : "فروش"}
          </span>
          {price !== undefined && (
            <p className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2 text-white">
              <span className="text-lg font-extrabold drop-shadow">
                {formatPrice(price)}
              </span>
              {isRent && <span className="rounded-md bg-white/20 px-2 py-0.5 text-xs font-medium backdrop-blur">ماهانه</span>}
            </p>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-primary">{propertyLabel}</p>
            <h3 className="line-clamp-1 text-base font-bold text-gray-12">{item.shortLocation}</h3>
            <p className="flex items-center gap-1 text-xs text-gray-8">
              <MapPin className="size-3.5" aria-hidden />
              {item.labelCity}
            </p>
          </div>
          {specs.length > 0 && (
            <ul className="mt-auto flex flex-wrap gap-2 border-t border-gray-4 pt-3">
              {specs.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-1.5 rounded-lg bg-gray-2 px-2.5 py-1.5 text-xs font-medium text-gray-11">
                  <Icon className="size-3.5 text-gray-8" aria-hidden />
                  {text}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Link>

      <div className="px-4 pb-4">
        <CompareToggle listingId={item.id} className="w-full justify-center" />
      </div>

      <div className="absolute end-3 top-3 z-10">
        <SaveButton listingId={item.id} iconOnly />
      </div>
    </article>
  );
}
