"use client";

import { useState } from "react";
import type { Swiper as SwiperType } from "swiper";

// Tracks a Swiper instance and its begin/end position for the prev/next buttons.
export default function useSwiperSlider() {
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);
  const [swiper, setSwiper] = useState<SwiperType | null>(null);

  const handlePrev = () => {
    if (!swiper) return;
    swiper.slidePrev();
    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
  };

  const handleNext = () => {
    if (!swiper) return;
    swiper.slideNext();
    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
  };

  return { isBeginning, setIsBeginning, isEnd, setIsEnd, handleNext, handlePrev, setSwiper };
}
