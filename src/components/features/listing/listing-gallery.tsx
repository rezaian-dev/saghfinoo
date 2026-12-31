"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { toPersianDigits } from "@/lib/format";

export type GalleryImage = { id: number | string; src: string; alt: string };

const PER_SLIDE = 3;
const MAX_ZOOM = 3;

// Each slide shows up to three photos in a grid (one large, two stacked). Tapping a photo opens a
// lightbox with zoom controls, double-click toggling and keyboard arrows. Mobile collapses to one column.
export default function ListingGallery({ images }: { images: GalleryImage[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(1);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);

  if (images.length === 0) {
    return <div className="flex aspect-16/9 items-center justify-center rounded-2xl bg-gray-2 text-sm text-gray-8">تصویری برای این آگهی ثبت نشده است</div>;
  }

  const slides: GalleryImage[][] = [];
  for (let i = 0; i < images.length; i += PER_SLIDE) slides.push(images.slice(i, i + PER_SLIDE));
  const totalSlides = slides.length;

  const openAt = (index: number) => {
    setZoom(1);
    setLightbox(index);
  };
  const move = (delta: number) => {
    setZoom(1);
    setLightbox((idx) => (idx === null ? null : (idx + delta + images.length) % images.length));
  };
  const zoomBy = (delta: number) => setZoom((z) => Math.min(MAX_ZOOM, Math.max(1, +(z + delta).toFixed(2))));

  const active = lightbox !== null ? images[lightbox] : null;

  return (
    <section aria-label="تصاویر آگهی" className="relative">
      <Carousel
        setApi={(a) => {
          setApi(a);
          a?.on("select", () => setCurrent(a.selectedScrollSnap() + 1));
        }}
        opts={{ direction: "rtl", loop: totalSlides > 1, align: "start" }}
        className="w-full"
      >
        <CarouselContent className="ms-0">
          {slides.map((group, gi) => (
            <CarouselItem key={gi} className="ps-0">
              <div className="grid h-80 grid-cols-1 gap-2 sm:h-105 md:h-120 md:grid-cols-3 md:grid-rows-2">
                {group.map((img, j) => {
                  const index = gi * PER_SLIDE + j;
                  const featured = j === 0;
                  return (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => openAt(index)}
                      aria-label={`بزرگ‌نمایی تصویر ${toPersianDigits(index + 1)}`}
                      className={`group relative overflow-hidden rounded-2xl bg-gray-2 ${featured ? "md:col-span-2 md:row-span-2" : ""} ${j > 0 && group.length === 1 ? "md:col-span-3 md:row-span-2" : ""}`}
                    >
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        priority={gi === 0 && j === 0}
                        sizes="(min-width: 1024px) 760px, 100vw"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <span className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                      <span className="absolute end-3 bottom-3 grid size-9 place-items-center rounded-full bg-white/90 text-gray-12 shadow-md backdrop-blur transition-transform group-hover:scale-110">
                        <ZoomIn className="size-4" aria-hidden />
                      </span>
                    </button>
                  );
                })}
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        {totalSlides > 1 && (
          <>
            <CarouselPrevious className="start-4 inset-y-auto top-1/2 -translate-y-1/2 border-0 bg-white/90 shadow-md backdrop-blur hover:bg-white" />
            <CarouselNext className="end-4 start-auto inset-y-auto top-1/2 -translate-y-1/2 border-0 bg-white/90 shadow-md backdrop-blur hover:bg-white" />
          </>
        )}
      </Carousel>

      <div className="pointer-events-none absolute bottom-3 start-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white" aria-live="polite">
        {toPersianDigits(current)} از {toPersianDigits(totalSlides)}
      </div>

      {totalSlides > 1 && api && (
        <div className="mt-3 flex justify-center gap-1.5">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`نمایش گروه ${toPersianDigits(i + 1)}`}
              aria-current={i + 1 === current}
              onClick={() => api.scrollTo(i)}
              className={`h-1.5 rounded-full transition-all ${i + 1 === current ? "w-6 bg-primary" : "w-1.5 bg-gray-5"}`}
            />
          ))}
        </div>
      )}

      <Dialog open={lightbox !== null} onOpenChange={(open) => !open && setLightbox(null)}>
        <DialogContent className="flex h-[90vh] max-w-[95vw] flex-col gap-3 border-0 bg-black/95 p-3 sm:max-w-[95vw]">
          <DialogTitle className="sr-only">{active?.alt ?? "تصویر آگهی"}</DialogTitle>
          <div className="flex items-center justify-between text-white">
            <span className="text-sm">{lightbox !== null ? `${toPersianDigits(lightbox + 1)} از ${toPersianDigits(images.length)}` : ""}</span>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="کوچک‌نمایی" onClick={() => zoomBy(-0.5)} disabled={zoom <= 1} className="grid size-9 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20 disabled:opacity-40">
                <ZoomOut className="size-4" aria-hidden />
              </button>
              <span className="w-12 text-center text-xs tabular-nums">{toPersianDigits(Math.round(zoom * 100))}٪</span>
              <button type="button" aria-label="بزرگ‌نمایی" onClick={() => zoomBy(0.5)} disabled={zoom >= MAX_ZOOM} className="grid size-9 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20 disabled:opacity-40">
                <ZoomIn className="size-4" aria-hidden />
              </button>
            </div>
          </div>
          <div className="relative flex-1 overflow-hidden rounded-xl">
            <AnimatePresence mode="wait" initial={false}>
              {active && (
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0, scale: zoom }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 cursor-zoom-in"
                  onDoubleClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
                >
                  <Image src={active.src} alt={active.alt} fill sizes="95vw" className="object-contain" priority />
                </motion.div>
              )}
            </AnimatePresence>
            {images.length > 1 && (
              <>
                <button type="button" aria-label="تصویر بعدی" onClick={() => move(1)} className="absolute start-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30">
                  <ChevronLeft className="size-5" aria-hidden />
                </button>
                <button type="button" aria-label="تصویر قبلی" onClick={() => move(-1)} className="absolute end-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30">
                  <ChevronRight className="size-5" aria-hidden />
                </button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
