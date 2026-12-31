import { memo } from "react";
import PropertyTypeCard from "@/components/features/home/property-type-card/property-type-card";

const CARDS = [
  { id: 1, img: "/images/generated/townhouse-facade.jpg", alt: "نمای خانه مسکونی با پنجره‌های روشن", price: 28900, caption: "خانه مسکونی" },
  { id: 2, img: "/images/generated/new-build-tower.jpg", alt: "برج آپارتمانی مدرن", price: 309798, caption: "آپارتمان و برج" },
  { id: 3, img: "/images/generated/villa-garden-pool.jpg", alt: "ویلای لوکس با استخر و باغ", price: 946, caption: "ویلا" },
  { id: 4, img: "/images/generated/retail-shop-front.jpg", alt: "واحد تجاری با ویترین شیشه‌ای", price: 27339, caption: "تجاری و اداری" },
];

// Home section: property types with counters that animate on scroll.
const PropertyTypes = memo(() => (
  <>
    <h3 className="title leading-11.25">در سقفینو دنبال چه نوع ملکی هستید</h3>
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
      {CARDS.map((item) => (
        <PropertyTypeCard key={item.id} {...item} />
      ))}
    </div>
  </>
));

PropertyTypes.displayName = "PropertyTypes";

export default PropertyTypes;
