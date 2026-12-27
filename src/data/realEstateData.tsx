import React from "react";
import {
  User,
  Call,
  Sms,
  Key,
  Home,
  Image,
  Location,
  NoteText,
  RulerPen,
  Setting2,
  Instagram,
  AddCircle,
  Logout,
  ReceiptText,
  Edit,
  House,
  House2,
  People,
  Receipt21,
} from "iconsax-react";

import { propertyType } from "./realEstateDataOptions";
export let userAdlist = [
  {
    id: 1,
    area: "منطقه ۸",
    rent: "10000000",
    mortgage: "300000000",
    posted_at: "لحظاتی پیش",
    images: "../../images/rent/rent-page/house_10.webp",
    alt: "house_9",
    propertyType: "ویلای باغ",
    rooms: "4",
    parking: "4",
    storage: "1",
    elevator: "1",
    bathroom: "5+",
    bathroomType: "any",
    floor: "5+",
    coolSystem: "چیلر",
    hotSystem: "اسپلیت",
    floorMaterial: "موزائیک",
    locationAddress: "۲۵۷ متر، محدوده چایکنار, پاستور جدید, شهر تبریز",
    city: "تبریز",
    label: "Tabriz",
    isAdConfirmed: false,
    cityCoordinates: {
      name: "تبریز",
      label: "Tabriz",
      lat: 38.0962,
      lon: 46.2905,
    },
    saveCount: "۲۰",
    viewCount: "۶۲",
    year: "۷۶",
    propertySize: "۲۵۷",
  },
  {
    id: 2,
    area: "منطقه ۱۱",
    rent: "60000000",
    mortgage: "800000000",
    posted_at: "۵ روز پیش",
    images: "../../images/rent/rent-page/house_9.webp",
    alt: "house_5",
    propertyType: "ویلای باغ",
    rooms: "1",
    parking: "1",
    storage: "1",
    elevator: "2",
    bathroom: "5+",
    bathroomType: "irani",
    floor: "3",
    coolSystem: "کولر آبی",
    hotSystem: "از کف",
    floorMaterial: "سنگ",
    locationAddress:
      "۴۹۰ متر، محدوده میدان شهید بهشتی, کوی امام حسین, شهر گلستان",
    city: "گلستان",
    label: "Golestan",
    isAdConfirmed: true,
    cityCoordinates: {
      name: "گلستان",
      label: "Golestan",
      isAdConfirmed: true,
      cityCoordinates: {
        name: "گلستان",
        label: "Golestan",
        lat: 37.2685,
        lon: 55.4534,
      },
      saveCount: "۷۱",
      viewCount: "۱۹",
      year: "۷۴",
      propertySize: "۴۹۰",
    },
    saveCount: "۷۱",
    viewCount: "۱۹",
    year: "۷۴",
    propertySize: "۴۹۰",
  },
  {
    id: 3,
    area: "منطقه ۷",
    rent: "100000000",
    mortgage: "3000000000",
    posted_at: "۲ روز پیش",
    images: "../../images/rent/rent-page/house_10.webp",
    alt: "house_2",
    propertyType: "دفتر اداری",
    rooms: "4",
    parking: "5+",
    storage: "5+",
    elevator: "4",
    bathroom: "any",
    bathroomType: "irani",
    floor: "groundFloor",
    coolSystem: "any",
    hotSystem: "مرکزی",
    floorMaterial: "سنگ",
    locationAddress: "۹۶۵ متر، محدوده چایکنار, راسته‌کوچه, شهر تبریز",
    city: "تبریز",
    label: "Tabriz",
    isAdConfirmed: false,
    cityCoordinates: {
      name: "تبریز",
      label: "Tabriz",
      isAdConfirmed: false,
      cityCoordinates: {
        name: "تبریز",
        label: "Tabriz",
        lat: 38.0962,
        lon: 46.2905,
      },
      saveCount: "۲۰",
      viewCount: "۵۲",
      year: "۹۶",
      propertySize: "۹۶۵",
    },
    saveCount: "۲۰",
    viewCount: "۵۲",
    year: "۹۶",
    propertySize: "۹۶۵",
  },
];
export const regions = [
  { id: 1, name: "منطقه ۱" },
  { id: 2, name: "منطقه ۲" },
  { id: 3, name: "منطقه ۳" },
  { id: 4, name: "منطقه ۴" },
  { id: 5, name: "منطقه ۵" },
  { id: 6, name: "منطقه ۶" },
  { id: 7, name: "منطقه ۷" },
  { id: 8, name: "منطقه ۸" },
  { id: 9, name: "منطقه ۹" },
  { id: 10, name: "منطقه ۱۰" },
  { id: 11, name: "منطقه ۱۱" },
  { id: 12, name: "منطقه ۱۲" },
  { id: 13, name: "منطقه ۱۳" },
  { id: 14, name: "منطقه ۱۴" },
  { id: 15, name: "منطقه ۱۵" },
  { id: 16, name: "منطقه ۱۶" },
  { id: 17, name: "منطقه ۱۷" },
  { id: 18, name: "منطقه ۱۸" },
  { id: 19, name: "منطقه ۱۹" },
  { id: 20, name: "منطقه ۲۰" },
  { id: 21, name: "منطقه ۲۱" },
  { id: 22, name: "منطقه ۲۲" },
];
export const cities = [
  { id: 1, name: "تهران", slug: "tehran" },
  { id: 2, name: "مشهد", slug: "mashhad" },
  { id: 3, name: "اصفهان", slug: "isfahan" },
  { id: 4, name: "تبریز", slug: "tabriz" },
  { id: 5, name: "شیراز", slug: "shiraz" },
  { id: 6, name: "اهواز", slug: "ahvaz" },
  { id: 7, name: "کرج", slug: "karaj" },
  { id: 8, name: "قم", slug: "qom" },
  { id: 9, name: "ارومیه", slug: "urmia" },
  { id: 10, name: "یزد", slug: "yazd" },
  { id: 11, name: "شمال", slug: "shomal" },
];
export const transactionTypes = [
  { id: 1, name: "فروش" },
  { id: 2, name: "خرید" },
  { id: 3, name: "اجاره" },
  { id: 4, name: "رهن کامل" },
  { id: 5, name: "مشارکت در ساخت" },
  { id: 6, name: "معاوضه" },
  { id: 7, name: "پیش‌فروش" },
];
export const toiletTypes = [
  { id: 1, name: "مهم نیست" },
  { id: 2, name: "ایرانی" },
  { id: 3, name: "فرنگی" },
  { id: 4, name: "هر دو" },
];
export const coolingSystems = [
  { id: 1, name: "مهم نیست" },
  { id: 2, name: "کولر آبی" },
  { id: 3, name: "اسپلیت" },
  { id: 4, name: "فن کوئل" },
  { id: 5, name: "چیلر" },
];
export const heatingSystems = [
  { id: 1, name: "مهم نیست" },
  { id: 2, name: "مرکزی" },
  { id: 3, name: "اسپلیت" },
  { id: 4, name: "شومینه" },
  { id: 5, name: "از کف" },
  { id: 6, name: "رادیاتور" },
];
export const floorMaterials = [
  { id: 1, name: "مهم نیست" },
  { id: 2, name: "سنگ" },
  { id: 3, name: "سرامیک" },
  { id: 4, name: "پارکت" },
  { id: 5, name: "لمینت" },
  { id: 6, name: "موزائیک" },
];
export const FORM_FIELDS = {
  fullName: {
    id: "fullName",
    type: "text",
    required: true,
    label: "نام و نام خانوادگی",
    shortLabel: "نام",
    icon: User,
    dir: "rtl",
  },
  mobile: {
    id: "mobile",
    type: "text",
    required: true,
    label: "شماره موبایل",
    shortLabel: "شماره",
    icon: Call,
    dir: "ltr",
  },
  password: {
    id: "password",
    type: "password",
    required: true,
    label: "رمز عبور",
    shortLabel: "رمز",
    icon: Key,
    dir: "ltr",
    hasToggle: true,
  },
  email: {
    id: "email",
    type: "email",
    required: false,
    label: "ایمیل (اختیاری)",
    shortLabel: "ایمیل",
    icon: Sms,
    dir: "ltr",
  },
};
export const premierAgencies = [
  {
    id: 1,
    title: "مشاور املاک توسی",
    image: "images/landing/home-prouser/logo-tusi.png",
    location: "تهران، نیاوران",
    popularity: "۴/۹ از ۵",
    activeAd: "بیش از ۴۰۰۰",
    comment: " (۱۲ نظر)",
    tikBlue: true,
    alt: "logoTusi",
  },
  {
    id: 2,
    title: "مشاوراملاک ولیعصر",
    image: "images/landing/home-prouser/logo-valiasr.png",
    location: "تهران، خیابان ولیعصر",
    popularity: "۴ از ۵",
    activeAd: "بیش از ۳۵۰۰",
    comment: " (۱۲ نظر)",
    tikBlue: true,
    alt: "logoValiasr",
  },
  {
    id: 3,
    title: "مشاور املاک فرشته",
    image: "images/landing/home-prouser/logo-freshteh.png",
    location: "تهران، خیابان فرشته",
    popularity: "۴ از ۵",
    activeAd: "بیش از ۲۰۰۰",
    comment: " (۱۲ نظر)",
    tikBlue: false,
    alt: "logoFreshteh",
  },
  {
    id: 4,
    title: "مشاور املاک سبز",
    image: "images/landing/home-prouser/logo-sabz.png",
    location: "تهران، پاسداران",
    popularity: "۴ از ۵",
    activeAd: "بیش از  ۲۰۰۰",
    comment: " (۱۲ نظر)",
    tikBlue: false,
    alt: "logoSabz",
  },
  {
    id: 5,
    title: "مشاور املاک سبز",
    image: "images/landing/home-prouser/logo-sabz.png",
    location: "تهران، پاسداران",
    popularity: "۴ از ۵",
    activeAd: "بیش از  ۲۰۰۰",
    comment: " (۱۲ نظر)",
    tikBlue: false,
    alt: "logoSabz",
  },
];
export const ratingReasonsByScore = {
  1: [
    "دریافت کمیسیون اضافی",
    "عدم پاسخگویی",
    "برخورد نامناسب",
    "عدم شناخت بازار",
  ],
  2: [
    "دریافت کمیسیون اضافی",
    "عدم پاسخگویی",
    "برخورد نامناسب",
    "عدم شناخت بازار",
  ],
  3: [
    "متعهد و پیگیر بودن",
    "عدم پاسخگویی",
    "داشتن تخصص و مهارت کافی",
    "عدم شناخت بازار",
    "وقت شناسی",
    "دریافت کمیسیون اضافی",
    "برخورد و رفتار محترمانه",
    "برخورد نامناسب",
  ],
  4: [
    "وقت شناسی",
    "دریافت کمیسیون اضافه",
    "برخورد و رفتار محترمانه",
    "برخورد نامناسب",
  ],
  5: [
    "وقت شناسی",
    "دریافت کمیسیون اضافه",
    "برخورد و رفتار محترمانه",
    "برخورد نامناسب",
  ],
};
export const adReportIssues = [
  "ملک واگذار شده",
  "قیمت اشتباهه",
  "عکس ها مرتبط نیست",
  "کسی پاسخگو نیست",
  "توضیحات ناقصه",
];
export const stepperStages = [
  {
    label: "موقعیت",
    id: 1,
    icon: <Location className="!w-4 !h-4 xl:!w-6 xl:!h-6" color="#FFFFFF" />,
  },
  {
    label: "نوع ملک",
    id: 2,
    icon: <Home className="!w-4 !h-4 xl:!w-6 xl:!h-6" color="#FFFFFF" />,
  },
  {
    label: "ابعاد",
    id: 3,
    icon: <RulerPen className="!w-4 !h-4 xl:!w-6 xl:!h-6" color="#FFFFFF" />,
  },
  {
    label: "امکانات",
    id: 4,
    icon: <Setting2 className="!w-4 !h-4 xl:!w-6 xl:!h-6" color="#FFFFFF" />,
  },
  {
    label: "توضیحات",
    id: 5,
    icon: <NoteText className="!w-4 !h-4 xl:!w-6 xl:!h-6" color="#FFFFFF" />,
  },
  {
    label: "رسانه",
    id: 6,
    icon: <Image className="!w-4 !h-4 xl:!w-6 xl:!h-6" color="#FFFFFF" />,
  },
];
export const constructionNewsArticles = [
  {
    id: 1,
    readingTime: "زمان مطالعه: ۲ دقیقه",
    image: "images/news/housing-news-4.webp",
    title: "دادستان دماوند: تخریب ساخت‌وسازهای غیرمجاز مدیران د...",
    alt: "housing-news-4",
  },
  {
    id: 2,
    readingTime: "زمان مطالعه: ۵ دقیقه",
    image: "images/news/housing-news-5.webp",
    title: "نظارت بر روند ساخت و سازها در دستور کار مدیران شهری همه شه...",
    alt: "housing-news-5",
  },
  {
    id: 3,
    readingTime: "زمان مطالعه: ۷ دقیقه",
    image: "images/news/housing-news-6.webp",
    title: "استفاده از تاسیسات جدید ساختمانی برای صرفه جویی در م...",
    alt: "housing-news-6",
  },
  {
    id: 4,
    readingTime: "زمان مطالعه: ۵ دقیقه",
    image: "images/news/housing-news-7.webp",
    title: "ضرورت استفاده مصالح ساختمانی استاندارد در نهضت م...",
    alt: "housing-news-7",
  },
];
export const housingNewsArticles = [
  {
    id: 1,
    caption:
      "رکود بازار مسکن؛فروشندگان در انتظار خریداران و خریداران در انتظار شکست نرخ فروشندگان",
    img: "images/landing/home-newuser/rokod_bazaar_maskan.webp",
    alt: "rokodBazaar",
    link: "/news/news-details",
  },
  {
    id: 2,
    caption:
      "خطر ویرانی زلزله در آسمان‌خراش‌ها بیشتر است یا در آپارتمان‌های کم‌ارتفاع و یا خانه‌های ویلایی ؟",
    img: "images/landing/home-newuser/khatar_zelze_asemankharash.webp",
    alt: "khatarZelzeAsemankharash",
    link: "/news/news-details",
  },
  {
    id: 3,
    caption:
      "بازار کساد کسب و کار معماران داخلی در پی بالا رفتن قیمت مواد و متریال اولیه و مصالح خارجی",
    img: "images/landing/home-newuser/kasad_bazaar_memaran.webp",
    alt: "kasadBazaar",
    link: "/news/news-details",
  },
  {
    id: 4,
    caption:
      "شهرک ساحلی زمزم در منطقه نور استان مازندران از سوم شهریور وارد بازار مزایده شده است.",
    img: "images/landing/home-newuser/shahrek_sahli_mazandaran.webp",
    alt: "shahrekSahli",
    link: "/news/news-details",
  },
  {
    id: 5,
    caption:
      "شهرک ساحلی زمزم در منطقه نور استان مازندران از سوم شهریور وارد بازار مزایده شده است.",
    img: "images/landing/home-newuser/shahrek_sahli_mazandaran.webp",
    alt: "shahrekSahli",
    link: "/news/news-details",
  },
];
export const featuredRentalArticle = [
  {
    id: 1,
    image: "images/news/housing-news-9.webp",
    readTime: "۵ دقیقه",
    title:
      "چرا سرعت اجاره بهای مسکن در شهرهای کم جمعیت بیشتر از شهرهای پر جمعیت است؟ تورم اجاره مسکن در شهرهای کوچک به شکل محسوس بیشتر از شهرهای بزرگ است؛ این فاصله یا بیش‌فعالی روند هزینه اجاره‌نشینی در شهرهای کم‌جمعیت مختص یکی دو سال اخیر نیست، اما در عصر جهش قیمت، چشمگیرتر شده است.",

    description:
      "تورم اجاره مسکن در شهرهای کوچک به شکل محسوس بیشتر از شهرهای بزرگ است؛ این فاصله یا بیش‌فعالی روند هزینه اجاره‌نشینی در شهرهای کم‌جمعیت مختص یکی دو سال اخیر نیست، اما در عصر جهش قیمت، چشمگیرتر شده است. ",
  },
];
export const secondaryRentalArticles = [
  {
    id: 1,
    image: "images/news/housing-news-10.webp",
    readTime: "۶ دقیقه",
    title: "قیمت رهن یک واحد آپارتمان در منطقه ۴ تهران چقدر است؟",
    description:
      "منطقه ۴ تهران یکی از مناطق پرطرفدار برای سکونت است که به دلیل دسترسی مناسب، امکانات رفاهی متنوع و محله‌های مطلوب، تقاضای بالایی برای اجاره و رهن دارد. قیمت رهن آپارتمان در این منطقه به عواملی مانند متراژ، سن بنا، موقعیت مکانی، دسترسی به مترو و اتوبوس، و امکانات ساختمان (مانند آسانسور، پارکینگ و انباری) بستگی دارد.",

    alt: "housingNews-10",
  },
  {
    id: 2,
    image: "images/news/housing-news-11.webp",
    readTime: "۵ دقیقه",
    title: "بررسی تأثیر افزایش میزان وام ودیعه مسکن در کاهش هزینه‌های مستأجران",
    description:
      "افزایش میزان وام ودیعه مسکن می‌تواند نقش مهمی در کاهش فشار مالی بر مستأجران ایفا کند. با رشد تورم و افزایش قیمت اجاره‌بها، بسیاری از خانوارها برای تأمین مبلغ ودیعه دچار مشکل می‌شوند و مجبور به پرداخت اجاره‌های بالاتر یا جابه‌جایی مکرر هستند. افزایش سقف این وام به مستأجران کمک می‌کند تا با تأمین ودیعه مناسب، هزینه‌های ماهانه اجاره را کاهش داده و فشار اقتصادی کمتری را تجربه کنند. ",
    alt: "housingNews-11",
  },
  {
    id: 3,
    image: "images/news/housing-news-11.webp",
    readTime: "۵ دقیقه",
    title: "بررسی تأثیر افزایش میزان وام ودیعه مسکن در کاهش هزینه‌های مستأجران",
    description:
      "افزایش میزان وام ودیعه مسکن می‌تواند نقش مهمی در کاهش فشار مالی بر مستأجران ایفا کند. با رشد تورم و افزایش قیمت اجاره‌بها، بسیاری از خانوارها برای تأمین مبلغ ودیعه دچار مشکل می‌شوند و مجبور به پرداخت اجاره‌های بالاتر یا جابه‌جایی مکرر هستند. افزایش سقف این وام به مستأجران کمک می‌کند تا با تأمین ودیعه مناسب، هزینه‌های ماهانه اجاره را کاهش داده و فشار اقتصادی کمتری را تجربه کنند. ",

    alt: "housingNews-11",
  },
];
export const filterOptions = {
  hvac: {
    hvacSpecialMode: true,
    labelMap: {
      coolingSystem: "انتخاب سیستم",
      heatingSystem: "انتخاب سیستم",
      floorMaterial: "انتخاب جنس کف",
    },
    shortName: {
      coolingSystem: "سرمایشی",
      heatingSystem: "گرمایشی",
      floorMaterial: "",
    },
  },
  property: {
    labelMap: {
      propertyType: "انتخاب نوع ملک",
      areas: "انتخاب منطقه",
    },
    shortName: {
      propertyType: "",
      areas: "",
    },
  },
};
export const cityNamesFa = {
  tehran: "تهران",
  mashhad: "مشهد",
  isfahan: "اصفهان",
  tabriz: "تبریز",
  shiraz: "شیراز",
  ahvaz: "اهواز",
  karaj: "کرج",
  qom: "قم",
  urmia: "ارومیه",
  yazd: "یزد",
  shomal: "شمال",
};
export const cityMap = {
  یزد: "yazd",
  تهران: "tehran",
  مشهد: "mashhad",
  شیراز: "shiraz",
  کرج: "karaj",
  قم: "qom",
  ارومیه: "urmia",
  اصفهان: "isfahan",
  تبریز: "tabriz",
  اهواز: "ahvaz",
  شمال: "shomal",
};
export const suggestedAreas = [
  { id: 1, title: "املاک در نارمک" },
  { id: 2, title: "املاک در پونک" },
  { id: 3, title: "املاک در ولنجک" },
  { id: 4, title: "املاک در فرمانیه" },
  { id: 5, title: "املاک در نیاوران" },
  { id: 6, title: "املاک در امانیه" },
  { id: 7, title: "املاک در دروس" },
  { id: 8, title: "املاک در الهیه" },
  { id: 9, title: "املاک در قیطریه" },
  { id: 10, title: "املاک در دولت" },
  { id: 11, title: "املاک در قلهک" },
  { id: 12, title: "املاک در ظفر" },
];
export const contactOptions = [
  {
    id: 1,
    text: "تلفن",
    icon: <Call size="24" color="#CB1B1B" variant="Bold" />,
    link: "tel:02141067000",
  },
  {
    id: 2,
    text: "اینستاگرام",
    icon: <Instagram size="24" color="#CB1B1B" variant="Bold" />,
    link: "https://www.instagram.com/",
  },
  {
    id: 3,
    text: "تلگرام",
    icon: (
      <img src="../../svgs/icons/telegram.svg" loading="lazy" alt="telegram" />
    ),
    link: "https://telegram.org/",
  },
];
export const relatedNewsData = [
  {
    id: 1,
    image: "../images/news/housing-news-11.webp",
    readTime: "۶ دقیقه",
    title: "رشد ۵۴ درصدی قیمت مسکن در رکود ۶۵ درصدی بازار",
    alt: "housingNews-2",
  },
  {
    id: 2,
    image: "../images/news/housing-news-13.webp",
    readTime: "۵ دقیقه",
    title:
      "تاثیرپذیری قیمت مسکن از نرخ دلار، خواب زمستانی بازار ارز و املاک ادامه می‌یابد؟",
    alt: "housingNews-3",
  },
  {
    id: 3,
    image: "../images/news/housing-news-12.webp",
    readTime: "۵ دقیقه",
    title:
      "کاهش ۱.۲ درصدی حجم معاملات مسکن در تهران، حکم رانی رکود بر بازار املاک پایتخت",
    alt: "housingNews-3",
  },
];
export const opportunityCardsData = [
  {
    id: 1,
    image: "images/landing/home-prouser/24-7-consultant-support.webp",
    caption: "مشاورین ما ۲۴ ساعته پاسخگوی سوالات ملکی شما هستند",
    alt: "consultantSupport",
  },
  {
    id: 2,
    image: "images/landing/home-prouser/property-search-with-filters.webp",
    caption: "اگر در جست‌وجوی یک سقف نو هستید اینجا کلیک کنید",
    alt: "propertySearch",
  },
  {
    id: 3,
    image: "images/landing/home-prouser/easy-property-registration.webp",
    caption: "با ثبت آسان آگهی، ملک خود را برای اجاره یا فروش اعلان کنید",
    alt: "easyProperty",
  },
];
export const premierRealtorsData = [
  {
    id: 1,
    title: "مشاور املاک توسی",
    image: "images/landing/home-prouser/logo-tusi.png",
    location: "تهران، نیاوران",
    popularity: "۴/۹ از ۵",
    activeAd: "بیش از ۴۰۰۰",
    comment: " (۱۲ نظر)",
    tikBlue: true,
    alt: "logoTusi",
  },
  {
    id: 2,
    title: "مشاوراملاک ولیعصر",
    image: "images/landing/home-prouser/logo-valiasr.png",
    location: "تهران، خیابان ولیعصر",
    popularity: "۴ از ۵",
    activeAd: "بیش از ۳۵۰۰",
    comment: " (۱۲ نظر)",
    tikBlue: true,
    alt: "logoValiasr",
  },
  {
    id: 3,
    title: "مشاور املاک فرشته",
    image: "images/landing/home-prouser/logo-freshteh.png",
    location: "تهران، خیابان فرشته",
    popularity: "۴ از ۵",
    activeAd: "بیش از ۲۰۰۰",
    comment: " (۱۲ نظر)",
    tikBlue: false,
    alt: "logoFreshteh",
  },
  {
    id: 4,
    title: "مشاور املاک سبز",
    image: "images/landing/home-prouser/logo-sabz.png",
    location: "تهران، پاسداران",
    popularity: "۴ از ۵",
    activeAd: "بیش از  ۲۰۰۰",
    comment: " (۱۲ نظر)",
    tikBlue: false,
    alt: "logoSabz",
  },
  {
    id: 5,
    title: "مشاور املاک سبز",
    image: "images/landing/home-prouser/logo-sabz.png",
    location: "تهران، پاسداران",
    popularity: "۴ از ۵",
    activeAd: "بیش از  ۲۰۰۰",
    comment: " (۱۲ نظر)",
    tikBlue: false,
    alt: "logoSabz",
  },
];
export const profileMenuItems = [
  {
    id: 1,
    title: "ویرایش اطلاعات",
    label: "editInfo",
    icon: <Edit size="24" color="#717171" variant="Outline" />,
    link: "/profile",
  },
  {
    id: 2,
    title: "ثبت آگهی جدید",
    label: "newAd",
    icon: <AddCircle size="24" color="#717171" variant="Outline" />,
    link: "/register/1",
  },
  {
    id: 3,
    title: "آگهی‌های من",
    label: "myAds",
    icon: <ReceiptText size="24" color="#717171" variant="Outline" />,
    link: "/profile/my-ads",
  },
  {
    id: 4,
    title: "آگهی‌های ذخیره‌شده",
    label: "savedAds",
    icon: (
      <img
        src="../../svgs/icons/archive-minus.svg"
        alt="archiveMenu"
        loading="lazy"
      />
    ),
    link: "/profile/saved-ads",
  },
  {
    id: 5,
    title: "خروج",
    label: "logout",
    icon: <Logout size="24" color="#717171" variant="Outline" />,
    link: "",
  },
];
export const menuItemsDesktop = [
  { id: 1, name: "اجاره", path: "/rent" },
  { id: 2, name: "خرید", path: "/buy" },
  { id: 3, name: "املاک و مستغلات", path: "/realestates" },
  { id: 4, name: "مشاورین املاک", path: "/realators" },
  { id: 5, name: "اخبار روز", path: "/news" },
];
export const menuItemsMobile = [
  {
    id: 1,
    label: "ثبت آگهی",
    path: "/register/1",
    icon: <AddCircle size="20" />,
  },
  {
    id: 2,
    label: "آگهی های من",
    path: "/profile/my-ads",
    icon: <ReceiptText size="20" />,
  },
  {
    id: 3,
    label: "آگهی های ذخیره شده",
    path: "/profile/saved-ads",
    icon: (
      <img src="../../svgs/icons/archive-minus(bg-gray-11).svg" width={20} />
    ),
  },
  { id: 4, label: "اجاره خانه", path: "/rent", icon: <House size="20" /> },
  { id: 5, label: "خرید خانه", path: "/buy", icon: <Key size="20" /> },
  {
    id: 6,
    label: "املاک و مستغلات",
    path: "/realestates",
    icon: <House2 size="20" />,
  },
  {
    id: 7,
    label: "مشاورین املاک",
    path: "/realators",
    icon: <People size="20" />,
  },
  { id: 8, label: "اخبار روز", path: "/news", icon: <Receipt21 size="20" /> },
  {
    id: 9,
    label: "خروج",
    path: "",
    icon: <Logout size="20" />,
    type: "logout",
  },
];

// 🧭 Compatibility re-exports; feature modules own the large datasets.
export { dataCardRealestates } from "./realEstateDataCard";
export { agents } from "./realEstateDataAgents";
export { dataBase } from "./realEstateDataBase";
export { propertyType, contactNumbers } from "./realEstateDataOptions";
export { footerCategories, mobileFooterCategories, mobileFooterSections, desktopFooterSections } from "./realEstateDataFooter";
