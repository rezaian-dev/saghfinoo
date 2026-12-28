"use client";

import { memo, useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import "swiper/css";
import "swiper/css/navigation";
import { Navigation } from "swiper/modules";
import { ChevronLeft, ChevronRight } from "lucide-react";
import HousingNewsBox from "@/components/features/home/housing-news-box/housing-news-box";
import { useCatalog } from "@/lib/api/catalog";

type NewsArticle = { id: number; caption: string; img: string; alt: string; link: string };

// Home section: a carousel of housing news with prev/next buttons.
const HousingNews = memo(() => {
  const articles = useCatalog<NewsArticle>("news?category=housing&limit=100");
  // Swiper instance and edge flags drive the prev/next buttons.
  const swiperRef = useRef<SwiperInstance | null>(null);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);
  const handlePrev = () => swiperRef.current?.slidePrev();
  const handleNext = () => swiperRef.current?.slideNext();

  return (
    <>
      <h3 className="title">آخرین اخبار املاک را از سقفینو دنبال کنید</h3>

      <div className="housing-news__carousel">
        <Swiper
          spaceBetween={24}
          slidesPerView={4}
          loop={false}
          modules={[Navigation]}
          onSwiper={(swiper) => (swiperRef.current = swiper)}
          onSlideChange={(swiper) => {
            setIsBeginning(swiper.isBeginning);
            setIsEnd(swiper.isEnd);
          }}
          breakpoints={{
            320: { slidesPerView: 1, spaceBetween: 16 },
            390: { slidesPerView: 2, spaceBetween: 16 },
            1024: { slidesPerView: 3, spaceBetween: 16 },
            1280: { slidesPerView: 4, spaceBetween: 24 },
          }}
        >
          {articles.map((item) => (
            <SwiperSlide key={item.id}>
              <HousingNewsBox {...item} />
            </SwiperSlide>
          ))}
        </Swiper>

        {!isBeginning && (
          <div onClick={handlePrev} className="navigation-button navigation-button--prev">
            <ChevronRight className="navigation-button__icon" color="#353535" />
          </div>
        )}

        {!isEnd && (
          <div onClick={handleNext} className="navigation-button navigation-button--next">
            <ChevronLeft className="navigation-button__icon" color="#353535" />
          </div>
        )}
      </div>
    </>
  );
});

HousingNews.displayName = "HousingNews";

export default HousingNews;
