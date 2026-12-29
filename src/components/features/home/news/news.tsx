"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import NewsCard from "@/components/features/home/news-card/news-card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useCatalog } from "@/lib/api/catalog";
import { newsPath } from "@/lib/seo/paths";

type NewsArticle = { id: number; slug?: string; title: string; image: string; alt: string };

// Home section: a carousel of housing news. Embla runs right-to-left for the Persian layout.
export default function News() {
  const articles = useCatalog<NewsArticle>("news?category=housing&limit=100");

  return (
    <>
      <h3 className="mb-8 text-2xl font-bold leading-11.25 text-gray-12 md:text-[32px]">آخرین اخبار املاک را از سقفینو دنبال کنید</h3>

      <Carousel opts={{ align: "start", direction: "rtl" }} className="relative">
        <CarouselContent className="-ms-4">
          {articles.map((item) => (
            <CarouselItem key={item.id} className="ps-4 basis-full sm:basis-1/2 lg:basis-1/3 xl:basis-1/4">
              <NewsCard caption={item.title} img={item.image} alt={item.alt} link={newsPath(item)} />
            </CarouselItem>
          ))}
        </CarouselContent>

        {/* Arrows sit inside the carousel below 1400px and outside it on wide screens. */}
        <CarouselPrevious
          className="start-auto end-2 top-1/2 -translate-y-1/2 min-[1400px]:-end-12"
          aria-label="خبر قبلی"
        >
          <ChevronRight />
        </CarouselPrevious>
        <CarouselNext
          className="start-2 end-auto top-1/2 -translate-y-1/2 min-[1400px]:-start-12"
          aria-label="خبر بعدی"
        >
          <ChevronLeft />
        </CarouselNext>
      </Carousel>
    </>
  );
}
