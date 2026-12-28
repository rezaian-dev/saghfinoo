"use client";

import { memo } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { Navigation } from "swiper/modules";
import { ArrowLeft2, ArrowRight2 } from "iconsax-react";
import HousingNewsBox from "@/components/LayoutComponents/Boxes/HousingNewsBox/HousingNewsBox";
import useSwiperSlider from "@/hooks/useSwiperSlider";
import { useCatalog } from "@/api/catalog";

type NewsArticle = { id: number; caption: string; img: string; alt: string; link: string };

// Home section: a carousel of housing news with prev/next buttons.
const HousingNews = memo(() => {
  const articles = useCatalog<NewsArticle>("news?category=housing&limit=100");
  const { isBeginning, setIsBeginning, isEnd, setIsEnd, handleNext, handlePrev, setSwiper } = useSwiperSlider();

  return (
    <>
      <h3 className="title">آخرین اخبار املاک را از سقفینو دنبال کنید</h3>

      <div className="housing-news__carousel">
        <Swiper
          spaceBetween={24}
          slidesPerView={4}
          loop={false}
          modules={[Navigation]}
          onSwiper={setSwiper}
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
            <ArrowRight2 className="navigation-button__icon" color="#353535" variant="Outline" />
          </div>
        )}

        {!isEnd && (
          <div onClick={handleNext} className="navigation-button navigation-button--next">
            <ArrowLeft2 className="navigation-button__icon" color="#353535" variant="Outline" />
          </div>
        )}
      </div>
    </>
  );
});

HousingNews.displayName = "HousingNews";

export default HousingNews;
