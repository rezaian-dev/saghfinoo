import HousingSupportBox from "@/components/features/home/housing-support-box/housing-support-box";

const CARDS = [
  { id: 1, img: "/images/landing/home-newuser/kharid_ejare_melk.webp", alt: "kharidEjareMelk", caption: "امکان خرید و اجاره ملک در اکثر نقاط کشور" },
  { id: 2, img: "/images/landing/home-newuser/moghayese_baresi_melk.webp", alt: "moghayeseBaresiMelk", caption: "مقایسه و بررسی صدها ملک براحتی در کمترین زمان" },
  { id: 3, img: "/images/landing/home-newuser/ertebat_asan_moshaverin.webp", alt: "ertebatAsanMoshaverin", caption: "ارتباط آسان با برترین املاک و مشاورین کشور" },
];

// Home section: intro text and three support cards.
export default function HousingSupport() {
  return (
    <>
      <div className="mb-8 text-center md:mb-10">
        <h3 className="text-2xl font-bold text-gray-12 md:text-[32px]">همه به شما مشاوره می‌دهند!</h3>
        <p className="mt-2 text-base text-gray-11 md:text-lg">اما در سقفینو مشاوران املاک کِنار شما می‌مانند</p>
      </div>
      <div className="flex flex-wrap justify-center gap-6 md:gap-12">
        {CARDS.map((item) => (
          <HousingSupportBox key={item.id} img={item.img} alt={item.alt} caption={item.caption} />
        ))}
      </div>
    </>
  );
}
