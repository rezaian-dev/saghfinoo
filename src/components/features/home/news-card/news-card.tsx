import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";

type HousingNewsBoxProps = {
  caption: string;
  img: string;
  alt: string;
  link: string;
};

// Seed rows store image paths without a leading slash; next/image needs one.
const toSrc = (path: string) => (path.startsWith("/") || path.startsWith("http") ? path : `/${path}`);

// News teaser: a linked image with a headline.
export default function NewsCard({ caption, img, alt, link }: HousingNewsBoxProps) {
  return (
    <Card className="h-full w-full gap-0 overflow-hidden rounded-2xl border-gray-4 py-0 shadow-border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link href={link} className="group flex h-full flex-col">
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-gray-2">
          <Image src={toSrc(img)} alt={alt} fill sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
        </div>
        <CardContent className="flex flex-1 flex-col p-5">
          <h5 className="line-clamp-2 min-h-14 text-base font-bold leading-7 text-gray-12">{caption}</h5>
        </CardContent>
      </Link>
    </Card>
  );
}
