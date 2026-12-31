"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import NewsCard from "@/components/features/home/news-card/news-card";
import { newsPath } from "@/lib/seo/paths";

type NewsArticle = { id: number; slug?: string; title: string; image: string; alt: string };

const arrowClass =
  "flex size-10 items-center justify-center rounded-full border border-gray-4 bg-white text-gray-12 shadow-border transition-colors hover:bg-gray-2 focus-visible:outline-2 focus-visible:outline-primary";

// Home section: housing news in a native scroll-snap track (no JS slider). Arrows scroll one page.
export default function News({ articles }: { articles: NewsArticle[] }) {
  const track = useRef<HTMLUListElement>(null);

  // RTL: scrolling toward the left (next) is a negative scrollLeft step.
  const scrollPage = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: -dir * el.clientWidth * 0.9, behavior: "smooth" });
  };

  return (
    <>
      <h3 className="mb-8 text-2xl font-bold leading-11.25 text-gray-12 md:text-[32px]">آخرین اخبار املاک را از سقفینو دنبال کنید</h3>

      <div>
        {/* tabIndex lets keyboard users scroll the track, since its items are links. */}
        <ul
          ref={track}
          tabIndex={0}
          aria-label="آخرین اخبار املاک"
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-1 py-3 outline-none focus-visible:outline-2 focus-visible:outline-primary"
        >
          {articles.map((item) => (
            <li
              key={item.id}
              className="flex h-full w-[82%] shrink-0 snap-start animate-reveal-3d sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)] xl:w-[calc((100%-3rem)/4)]"
            >
              <NewsCard caption={item.title} img={item.image} alt={item.alt} link={newsPath(item)} />
            </li>
          ))}
        </ul>

        {/* Arrows sit in a row under the track, so they never cover a card. */}
        {/* RTL: "previous" sits on the right and points right; "next" sits on the left and points left. */}
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" aria-label="خبر قبلی" onClick={() => scrollPage(-1)} className={arrowClass}>
            <ChevronRight size={20} aria-hidden />
          </button>
          <button type="button" aria-label="خبر بعدی" onClick={() => scrollPage(1)} className={arrowClass}>
            <ChevronLeft size={20} aria-hidden />
          </button>
        </div>
      </div>
    </>
  );
}
