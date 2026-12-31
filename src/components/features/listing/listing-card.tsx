import Image from "next/image";
import Link from "next/link";
import { ImageOff, MapPin } from "lucide-react";
import CompareToggle from "@/components/features/listing/compare-toggle";
import SaveButton from "@/components/features/listing/save-button";
import { imageSrc, PROPERTY_LABELS } from "@/lib/listing/labels";
import { formatPrice } from "@/lib/format";
import type { ListingItem } from "@/lib/db/listings";
import { listingPath } from "@/lib/seo/paths";

// Listing card: photo with a deal badge, size and place, price, then compare. Save sits outside the link so it never navigates.
export default function ListingCard({ item }: { item: ListingItem }) {
  const cover = item.images[0];
  const isRent = item.transactionType === "rent";
  const price = isRent ? item.rent : item.price;
  const propertyLabel = PROPERTY_LABELS[item.propertyType] ?? "ملک";

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-gray-4 bg-white shadow-border transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-gray-5 hover:shadow-xl">
      <Link href={listingPath(item)} className="flex flex-1 flex-col outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary">
        <div className="relative aspect-4/3 w-full overflow-hidden bg-gray-2">
          {cover ? (
            <Image
              src={imageSrc(cover.img)}
              alt={cover.alt}
              fill
              sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex size-full items-center justify-center gap-2 text-sm text-gray-8" aria-label="بدون تصویر">
              <ImageOff className="size-5" aria-hidden />
              بدون تصویر
            </div>
          )}
          <div aria-hidden className="absolute inset-x-0 top-0 h-16 bg-linear-to-b from-black/35 to-transparent" />
          <span className="absolute start-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white shadow-md">
            {isRent ? "اجاره" : "فروش"}
          </span>
          {item.releaseTime && (
            <span className="absolute bottom-3 end-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-gray-11 backdrop-blur">
              {item.releaseTime}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="space-y-1">
            <p className="text-xs text-gray-8">{propertyLabel}</p>
            <h3 className="line-clamp-1 text-base font-bold text-gray-12">{item.shortLocation}</h3>
          </div>
          <p className="flex items-center gap-1 text-xs text-gray-11">
            <MapPin className="size-3.5 text-gray-8" aria-hidden />
            {item.labelCity}
          </p>
          {price !== undefined && (
            <p className="mt-auto pt-1 text-base font-extrabold text-gray-12">
              {formatPrice(price)}
              {isRent && <span className="ms-1 text-xs font-medium text-gray-8">ماهانه</span>}
            </p>
          )}
        </div>
      </Link>

      <div className="border-t border-gray-4 px-4 py-3">
        <CompareToggle listingId={item.id} className="w-full justify-center" />
      </div>

      <div className="absolute end-3 top-3 z-10">
        <SaveButton listingId={item.id} iconOnly />
      </div>
    </article>
  );
}
