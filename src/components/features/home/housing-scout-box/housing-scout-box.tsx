"use client";

import { memo, useEffect, useRef } from "react";

type HousingScoutBoxProps = {
  img: string;
  alt: string;
  price: number;
  caption: string;
};

const formatNumber = (num: number) => num.toLocaleString("fa-IR").replace(/٬/g, ".");

// Card whose price counts up once it scrolls into view.
const HousingScoutBox = memo(({ img, alt, price, caption }: HousingScoutBoxProps) => {
  const counterRef = useRef<HTMLHeadingElement>(null);
  const countRef = useRef(0);

  useEffect(() => {
    const animateCounter = () => {
      const increment = Math.max(1, Math.floor(price / 400));

      const timer = setInterval(() => {
        countRef.current += increment;
        if (countRef.current >= price) {
          countRef.current = price;
          clearInterval(timer);
        }
        if (counterRef.current) counterRef.current.innerText = formatNumber(countRef.current);
      }, 80);
    };

    const scrollHandler = () => {
      const top = counterRef.current?.getBoundingClientRect().top ?? Infinity;
      if (countRef.current === 0 && top < window.innerHeight) animateCounter();
    };

    window.addEventListener("scroll", scrollHandler);
    scrollHandler();

    return () => window.removeEventListener("scroll", scrollHandler);
  }, [price]);

  return (
    <div className="housing-scout-box">
      <img className="housing-scout-box__image" src={img} alt={alt} loading="lazy" width={288} height={239} />
      <div className="housing-scout-box__content">
        <h5 className="housing-scout-box__price" ref={counterRef}>
          {formatNumber(0)}
        </h5>
        <span className="housing-scout-box__caption">{caption}</span>
      </div>
    </div>
  );
});

HousingScoutBox.displayName = "HousingScoutBox";

export default HousingScoutBox;
