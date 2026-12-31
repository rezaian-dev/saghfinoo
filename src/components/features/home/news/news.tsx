"use client";

import { useRef } from "react";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import NewsCard from "@/components/features/home/news-card/news-card";
import { newsPath } from "@/lib/seo/paths";

type NewsArticle = { id: number; slug?: string; title: string; image: string; alt: string };

const arrowClass =
  "absolute top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-gray-4 bg-white text-gray-12 shadow-border transition-colors hover:bg-gray-2 focus-visible:outline-2 focus-visible:outline-primary";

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

      <div className="relative">
        {/* tabIndex lets keyboard users scroll the track, since its items are links. */}
        <ul
          ref={track}
          tabIndex={0}
          aria-label="آخرین اخبار املاک"
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-primary"
        >
          {articles.map((item, index) => (
            <motion.li
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: Math.min(index, 6) * 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="flex w-full shrink-0 snap-start sm:w-1/2 lg:w-1/3 xl:w-1/4"
            >
              <NewsCard caption={item.title} img={item.image} alt={item.alt} link={newsPath(item)} />
            </motion.li>
          ))}
        </ul>

        {/* Arrows sit inside the track below 1400px and outside it on wide screens. */}
        {/* RTL: "previous" sits on the right and points right; "next" sits on the left and points left. */}
        <button type="button" aria-label="خبر قبلی" onClick={() => scrollPage(-1)} className={`${arrowClass} start-2 min-[1400px]:-start-12`}>
          <ChevronRight size={20} aria-hidden />
        </button>
        <button type="button" aria-label="خبر بعدی" onClick={() => scrollPage(1)} className={`${arrowClass} end-2 min-[1400px]:-end-12`}>
          <ChevronLeft size={20} aria-hidden />
        </button>
      </div>
    </>
  );
}
