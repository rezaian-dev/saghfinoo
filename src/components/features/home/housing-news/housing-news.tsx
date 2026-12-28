"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import HousingNewsBox from "@/components/features/home/housing-news-box/housing-news-box";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useCatalog } from "@/lib/api/catalog";

type NewsArticle = { id: number; caption: string; img: string; alt: string; link: string };

// Home section: a carousel of housing news. Embla runs right-to-left for the Persian layout.
export default function HousingNews() {
  const articles = useCatalog<NewsArticle>("news?category=housing&limit=100");

  return (
    <>
      <h3 className="mb-8 text-2xl font-bold leading-[45px] text-gray-12 md:text-[32px]">آخرین اخبار املاک را از سقفینو دنبال کنید</h3>

      <Carousel opts={{ align: "start", direction: "rtl" }} className="relative">
        <CarouselContent className="-ms-4">
          {articles.map((item) => (
            <CarouselItem key={item.id} className="ps-4 basis-full sm:basis-1/2 lg:basis-1/3 xl:basis-1/4">
              <HousingNewsBox caption={item.caption} img={item.img} alt={item.alt} link={item.link} />
            </CarouselItem>
          ))}
        </CarouselContent>

        {/* Arrows swap sides for RTL: "previous" sits on the right. */}
        <CarouselPrevious
          className="start-auto end-0 top-1/2 -translate-y-1/2 translate-x-full md:-end-12 md:translate-x-0"
          aria-label="خبر قبلی"
        >
          <ChevronRight />
        </CarouselPrevious>
        <CarouselNext
          className="start-0 end-auto top-1/2 -translate-y-1/2 -translate-x-full md:-start-12 md:translate-x-0"
          aria-label="خبر بعدی"
        >
          <ChevronLeft />
        </CarouselNext>
      </Carousel>
    </>
  );
}
