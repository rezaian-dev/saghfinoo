"use client";

import Image from "next/image";
import { useState } from "react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { toPersianDigits } from "@/lib/format";

export type GalleryImage = { id: number | string; src: string; alt: string };

// Full photo slider for a listing. Every photo is shown; arrows and swipe work in RTL, and a counter shows the position.
export default function ListingGallery({ images }: { images: GalleryImage[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(1);

  if (images.length === 0) {
    return <div className="flex aspect-16/9 items-center justify-center rounded-2xl bg-gray-2 text-sm text-gray-8">تصویری برای این آگهی ثبت نشده است</div>;
  }

  return (
    <section aria-label="تصاویر آگهی" className="relative">
      <Carousel
        setApi={(a) => {
          setApi(a);
          a?.on("select", () => setCurrent(a.selectedScrollSnap() + 1));
        }}
        opts={{ direction: "rtl", loop: images.length > 1, align: "start" }}
        className="w-full"
      >
        <CarouselContent className="ms-0">
          {images.map((img, i) => (
            <CarouselItem key={img.id} className="ps-0">
              <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-gray-2 md:aspect-16/8">
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  priority={i === 0}
                  sizes="(min-width: 1024px) 1100px, 100vw"
                  className="object-cover"
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        {images.length > 1 && (
          <>
            <CarouselPrevious className="start-4 inset-y-auto top-1/2 -translate-y-1/2 border-0 bg-white/90 shadow-md backdrop-blur hover:bg-white" />
            <CarouselNext className="end-4 start-auto inset-y-auto top-1/2 -translate-y-1/2 border-0 bg-white/90 shadow-md backdrop-blur hover:bg-white" />
          </>
        )}
      </Carousel>
      <div className="pointer-events-none absolute bottom-3 end-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white" aria-live="polite">
        {toPersianDigits(current)} از {toPersianDigits(images.length)}
      </div>
      {images.length > 1 && api && (
        <div className="mt-3 flex justify-center gap-1.5">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              aria-label={`نمایش تصویر ${i + 1}`}
              aria-current={i + 1 === current}
              onClick={() => api.scrollTo(i)}
              className={`h-1.5 rounded-full transition-all ${i + 1 === current ? "w-6 bg-primary" : "w-1.5 bg-gray-5"}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
