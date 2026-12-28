import Image from "next/image";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice, toPersianDigits } from "@/lib/format";
import type { ListingItem } from "@/lib/db/listings";

const PROPERTY_LABELS: Record<string, string> = { farm: "آپارتمان", villa: "ویلا", office: "دفتر کار", store: "مغازه" };

// Seed rows store relative paths like "../../images/x.webp"; keep the part from "images/" on.
const imageSrc = (path: string) => `/${path.slice(path.indexOf("images/"))}`;

// Listing summary card: photo, release time, type, location, size and price.
export default function ListingCard({ item }: { item: ListingItem }) {
  const cover = item.images[0];
  return (
    <Card className="gap-0 overflow-hidden rounded-xl border-gray-4 py-0 shadow-border">
      <Link href={`/realestate/${item.id}`} className="block">
        <div className="relative h-[180px] w-full">
          {cover && (
            <Image src={imageSrc(cover.img)} alt={cover.alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
          )}
          {item.releaseTime && (
            <span className="absolute start-3 top-3 rounded-md bg-gray-11/70 px-2 py-1 text-xs text-white">{item.releaseTime}</span>
          )}
        </div>
        <CardContent className="space-y-2 p-4">
          <div className="flex items-center justify-between text-xs text-gray-8">
            <span>خرید {PROPERTY_LABELS[item.propertyType] ?? ""}</span>
            <Bookmark className="size-4" aria-hidden />
          </div>
          <p className="line-clamp-2 text-sm text-gray-12">
            {toPersianDigits(item.size)} متر، {item.shortLocation}
          </p>
          {item.price !== undefined && <p className="text-sm font-bold text-gray-12">{formatPrice(item.price)} خرید</p>}
        </CardContent>
      </Link>
    </Card>
  );
}
