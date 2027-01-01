import { memo } from "react";
import PlannerCard from "@/components/features/home/planner-card/planner-card";

const CARDS = [
  {
    id: 1,
    title: "به آسانی یک خانه اجاره کنید",
    caption:
      "در میان صدها آگهی که روزانه به وب‌سایت سقفینو افزوده می‌شود، با استفاده از بیش از ۲۸ فیلتر کاربردی تلاش کرده‌ایم خانه‌ای که در جست‌وجوی آن هستید را هر چه سریعتر پیدا و اجاره کنید.",
    btnContent: "اجاره خانه",
    img: "/images/landing/home-newuser/rent-home-easily.webp",
    alt: "RentHome",
    link: "/rent",
  },
  {
    id: 2,
    title: "خانه مورد علاقه‌تان را بخرید",
    caption:
      "بالای ۱ میلیون آگهی فروش در وب‌سایت سقفینو وجود دارد. ما علاوه بر آگهی‌های فراوان با به‌کارگیری املاک و مشاورین متخصص در هر شهر، تلاش می‌کنیم در تجربه لذت یک خرید آسان با شما سهیم باشد.",
    btnContent: "خرید خانه",
    img: "/images/landing/home-newuser/buy-your-home.webp",
    alt: "buyHome",
    link: "/buy",
  },
  {
    id: 3,
    title: "مالک هستید؟",
    caption:
      "آیا می‌دانید میانگین بازدید از وب‌سایت به‌طور متوسط روزانه بالای هزاران نفر است؟ پس به‌سادگی و با چند کلیک ساده، ملک‌تان را به‌صورت رایگان در سقفینو آگهی و در سریع‌ترین زمان ممکن معامله کنید.",
    btnContent: "ثبت آگهی",
    img: "/images/landing/home-newuser/property-owner.webp",
    alt: "propertyOwner",
    link: "/profile/new-ad",
  },
];

// Home section: three cards that guide visitors to rent, buy or list a property.
const Planner = memo(() => (
  <>
    <h3 className="title leading-11.25">سقفینو چطور به خانه‌دار شدن شما کمک می‌کند</h3>
    <div className="grid gap-6 xl:grid-cols-3">
      {CARDS.map((item) => (
        <PlannerCard key={item.id} {...item} />
      ))}
    </div>
  </>
));

Planner.displayName = "Planner";

export default Planner;
