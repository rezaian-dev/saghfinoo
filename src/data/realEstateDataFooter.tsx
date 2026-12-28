import React from "react";
import { Phone } from "lucide-react";
import { FaInstagram } from "react-icons/fa6";

// 📦 Footer-only data stays out of agent and property dataset chunks.
export const footerCategories = [
  {
    id: 1,
    title: "بازارهای املاک و مستغلات", // 🏠 Real estate markets category
    items: [
      {
        id: 1,
        content: "بازار املاک و مستغلات تهران",
        link: "/buy?city=tehran",
      },
      {
        id: 2,
        content: "بازار املاک و مستغلات اصفهان",
        link: "/buy?city=isfahan",
      },
      {
        id: 3,
        content: "بازار املاک و مستغلات شمال",
        link: "/buy?city=shomal",
      },
    ],
  },
  {
    id: 2,
    title: "بیشترین جست‌وجوها", // 🔍 Most searched category
    items: [
      { id: 1, content: "آپارتمان نزدیک مترو" },
      { id: 2, content: "خانه نزدیک بر اصلی خیابان" },
      { id: 3, content: "آپارتمان تک واحده" },
    ],
  },
  {
    id: 3,
    title: "پرامتیازترین مشاوران املاک", // ⭐ Most rated real estate agents category
    items: [
      { id: 1, content: "میترا جباری" },
      { id: 2, content: "حسام‌الدین عزیزی" },
      { id: 3, content: "بهرام مشعوف" },
    ],
  },
];
export const mobileFooterCategories = [
  {
    id: 1,
    title: "بیشترین جست‌وجوها", // 🔍 Most searched properties
    items: [
      { id: 1, content: "آپارتمان کوچک مترو" },
      { id: 2, content: "خانه ویلایی در اطراف شهر" },
      { id: 3, content: "آپارتمان‌های تازه‌ساز" },
    ],
  },
  {
    id: 2,
    title: "بازارهای املاک و مستغلات", // 🏠 Real estate markets
    items: [
      { id: 1, content: "بازار املاک و مستغلات تهران",link:"/realestates?city=tehran" },
      { id: 2, content: "بازار املاک و مستغلات اصفهان",link:"/realestates?city=isfahan" },
      { id: 3, content: "بازار املاک و مستغلات شمال",link:"/realestates?city=shomal" },
    ],
  },
];
export const mobileFooterSections = [
  {
    id: 1,
    title: "خدمات", // ⚙️ Services
    items: [
      { id: 1, content: "اجاره", link: "/rent" },
      { id: 2, content: "خرید", link: "/buy" },
      { id: 3, content: "ثبت رایگان آگهی ملک", link: "/register/1" },
      { id: 4, content: "املاک و مستغلات", link: "/realestates" },
      { id: 5, content: "مشاورین املاک", link: "/realators" },
      { id: 6, content: "اخبار روز املاک", link: "/news" },
      { id: 7, content: "سوال ملکی دارید؟", link: "/contact-us" },
    ],
    mobile: true,
  },
  {
    id: 2,
    title: "ارتباط با ما", // 📞 Contact us
    items: [
      {
        id: 1,
        content: "تلفن",
        link: "tel:02112345678",
        icon: <Phone size="16" color="#CB1B1B" />,
      },
      {
        id: 2,
        content: "اینستاگرام",
        link: "https://www.instagram.com/saqfino",
        icon: <FaInstagram size={16} color="#CB1B1B" />,
      },
      {
        id: 3,
        content: "تلگرام",
        link: "https://t.me/saqfino",
        icon: (
          <img
            src="../../svgs/icons/telegram.svg"
            width={16}
            loading="lazy"
            alt="telegram"
          />
        ),
      },
    ],
  },
  {
    id: 3,
    title: "اطلاعات", // ℹ️ Information
    items: [
      { id: 1, content: "دانلود اپلیکیشن سقفینو", link: "https://cafebazaar.ir/" },
      { id: 2, content: "تماس با ما", link: "/contact-us" },
      { id: 3, content: "داستان سقفینو", link: "/about" },
      { id: 4, content: "پرسش‌های پرتکرار", link: "" },
      { id: 5, content: "یک سقف؛ بلاگ سقفینو", link: "/about" },
      { id: 6, content: "حریم شخصی شما", link: "" },
      { id: 7, content: "تعهدات ما و شما", link: "" },
    ],
    mobile: true,
  },
];
export const desktopFooterSections = [
  {
    id: 1,
    title: "خدمات", // Services section
    items: [
      { id: 1, content: "اجاره", link: "/rent" },
      { id: 2, content: "خرید", link: "/buy" },
      { id: 3, content: "ثبت رایگان آگهی ملک", link: "/register/1" },
      { id: 4, content: "املاک و مستغلات", link: "/realestates" },
      { id: 5, content: "مشاورین املاک", link: "/realators" },
      { id: 6, content: "اخبار روز املاک", link: "/news" },
      { id: 7, content: "سوال ملکی دارید؟", link: "/contact-us" },
    ],
  },
  {
    id: 2,
    title: "اطلاعات", // Information section
    items: [
      {
        id: 1,
        content: "دانلود اپلیکیشن سقفینو",
        link: "https://cafebazaar.ir/",
      },
      { id: 2, content: "تماس با ما", link: "/contact-us" },
      { id: 3, content: "داستان سقفینو", link: "/about" },
      { id: 4, content: "پرسش‌های پرتکرار", link: "" },
      { id: 5, content: "یک سقف؛ بلاگ سقفینو", link: "/about" },
      { id: 6, content: "حریم شخصی شما", link: "" },
      { id: 7, content: "تعهدات ما و شما", link: "" },
    ],
  },
  {
    id: 3,
    title: "حساب کاربری", // User account section
    items: [
      { id: 1, content: "پروفایل من", link: "/profile" },
      { id: 2, content: "ملک‌های نشان‌شده", link: "/profile/saved-ads" },
      { id: 3, content: "آگهی‌های من", link: "/profile/my-ads" },
    ],
  },
];
