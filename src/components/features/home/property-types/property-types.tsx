import { memo } from "react";
import PropertyTypeCard from "@/components/features/home/property-type-card/property-type-card";

const CARDS = [
  { id: 1, img: "/images/landing/home-newuser/residential-house.webp", alt: "ResidentialHouse", price: 28900, caption: "خانه مسکونی" },
  { id: 2, img: "/images/landing/home-newuser/apartment-tower.webp", alt: "ApartmentTower", price: 309798, caption: "آپارتمان و برج" },
  { id: 3, img: "/images/landing/home-newuser/luxury-villa.webp", alt: "LuxuryVilla", price: 946, caption: "ویلا" },
  { id: 4, img: "/images/landing/home-newuser/commercial-office.webp", alt: "CommercialOffice", price: 27339, caption: "تجاری و اداری" },
];

// Home section: property types with counters that animate on scroll.
const PropertyTypes = memo(() => (
  <>
    <h3 className="title leading-[45px]">در سقفینو دنبال چه نوع ملکی هستید</h3>
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
      {CARDS.map((item) => (
        <PropertyTypeCard key={item.id} {...item} />
      ))}
    </div>
  </>
));

PropertyTypes.displayName = "PropertyTypes";

export default PropertyTypes;
