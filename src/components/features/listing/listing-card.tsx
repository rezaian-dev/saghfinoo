import Image from "next/image";
import Link from "next/link";
import { Bookmark, ImageOff } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { imageSrc, PROPERTY_LABELS } from "@/lib/listing/labels";
import { formatPrice, toPersianDigits } from "@/lib/format";
import type { ListingItem } from "@/lib/db/listings";
import { listingPath } from "@/lib/seo/paths";
import CompareToggle from "@/components/features/listing/compare-toggle";

// Listing summary card: photo, release time, type, location, size and the price for its transaction type.
export default function ListingCard({ item }: { item: ListingItem }) {
  const cover = item.images[0];
  const isRent = item.transactionType === "rent";
  const price = isRent ? item.rent : item.price;
  return (
    <Card className="h-full gap-0 overflow-hidden rounded-xl border-gray-4 py-0 shadow-border">
      <Link href={listingPath(item)} className="flex flex-1 flex-col">
        <div className="relative h-45 w-full bg-gray-2">
          {cover ? (
            <Image src={imageSrc(cover.img)} alt={cover.alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center gap-2 text-sm text-gray-11" aria-label="بدون تصویر">
              <ImageOff className="size-5" aria-hidden />
              بدون تصویر
            </div>
          )}
          {item.releaseTime && (
            <span className="absolute start-3 top-3 rounded-md bg-gray-11/70 px-2 py-1 text-xs text-white">{item.releaseTime}</span>
          )}
        </div>
        <CardContent className="flex-1 space-y-2 p-4">
          <div className="flex items-center justify-between text-xs text-gray-8">
            <span>{isRent ? "اجاره" : "خرید"} {PROPERTY_LABELS[item.propertyType] ?? ""}</span>
            <Bookmark className="size-4" aria-hidden />
          </div>
          <p className="line-clamp-2 text-sm text-gray-12">
            {toPersianDigits(item.size)} متر، {item.shortLocation}
          </p>
          {price !== undefined && (
            <p className="text-sm font-bold text-gray-12">
              {formatPrice(price)}{isRent ? " ماهانه" : ""}
            </p>
          )}
        </CardContent>
      </Link>
      <div className="px-4 pb-4">
        <CompareToggle listingId={item.id} className="w-full justify-center" />
      </div>
    </Card>
  );
}
