import { memo } from "react";
import HousingSupportBox from "@/components/LayoutComponents/Boxes/HousingSupportBox/HousingSupportBox";

const CARDS = [
  { id: 1, img: "/images/landing/home-newuser/kharid_ejare_melk.webp", alt: "kharidEjareMelk", caption: "امکان خرید و اجاره ملک در اکثر نقاط کشور" },
  { id: 2, img: "/images/landing/home-newuser/moghayese_baresi_melk.webp", alt: "moghayeseBaresiMelk", caption: "مقایسه و بررسی صدها ملک براحتی و در کمترین زمان" },
  { id: 3, img: "/images/landing/home-newuser/ertebat_asan_moshaverin.webp", alt: "ertebatAsanMoshaverin", caption: "ارتباط آسان با برترین املاک و مشاورین کشور" },
];

// Home section: intro text and three support cards.
const HousingSupport = memo(() => (
  <>
    <div className="housing-support__text">
      <h3 className="housing-support__title">همه به شما مشاوره می‌دهند!</h3>
      <p className="housing-support__description">اما در سقفینو مشاوران املاک کِنار شما می‌مانند</p>
    </div>
    <div className="housing-support__grid">
      {CARDS.map((item) => (
        <HousingSupportBox key={item.id} {...item} />
      ))}
    </div>
  </>
));

HousingSupport.displayName = "HousingSupport";

export default HousingSupport;
