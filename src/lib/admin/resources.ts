import { NEWS_CATEGORIES } from "@/lib/db/news";
// Admin resources: collections, editable fields (create and edit), list columns and sort keys. Client-safe.
export type Table = "listings" | "agents" | "realestate-cards" | "news";
export type FieldType = "text" | "textarea" | "number" | "select" | "boolean" | "city";
export type ResourceField = {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  max?: number;
  options?: readonly { value: string; label: string }[];
  defaultValue?: string | number | boolean;
  hint?: string;
  markdown?: boolean; // textarea with a live Markdown preview
  pattern?: { source: string; message: string }; // format check for text fields (plain string: resources reach client components)
};
export type Resource = {
  table: Table;
  title: string;
  singular: string;
  titleKey: string;
  secondaryKey: string;
  secondaryLabel: string;
  searchKeys: string[];
  hasCity: boolean;
  fields: ResourceField[];
};

const CITY: ResourceField = { key: "city", label: "شهر", type: "city", required: true };

export const RESOURCES: Resource[] = [
  {
    table: "listings",
    title: "آگهی‌ها",
    singular: "آگهی",
    titleKey: "address",
    secondaryKey: "city",
    secondaryLabel: "شهر",
    searchKeys: ["address", "city", "neighborhood", "shortLocation"],
    hasCity: true,
    fields: [
      { key: "address", label: "نشانی", type: "text", required: true, max: 200 },
      { key: "shortLocation", label: "موقعیت کوتاه", type: "text", max: 200, hint: "مثال: ۴۰۵ متر، محدوده ولیعصر" },
      CITY,
      { key: "size", label: "متراژ (متر)", type: "number", required: true },
      { key: "price", label: "قیمت (تومان)", type: "number" },
      {
        key: "propertyType",
        label: "نوع ملک",
        type: "select",
        required: true,
        defaultValue: "farm",
        options: [
          { value: "farm", label: "آپارتمان" },
          { value: "villa", label: "ویلا" },
          { value: "office", label: "دفتر کار" },
          { value: "store", label: "مغازه" },
        ],
      },
      {
        key: "transactionType",
        label: "نوع معامله",
        type: "select",
        required: true,
        defaultValue: "buy",
        options: [
          { value: "buy", label: "خرید" },
          { value: "rent", label: "اجاره" },
        ],
      },
    ],
  },
  {
    table: "agents",
    title: "مشاوران",
    singular: "مشاور",
    titleKey: "name",
    secondaryKey: "agency",
    secondaryLabel: "دفتر",
    searchKeys: ["name", "agency", "city"],
    hasCity: true,
    fields: [
      { key: "name", label: "نام", type: "text", required: true, max: 80 },
      { key: "agency", label: "نام دفتر", type: "text", max: 120 },
      CITY,
      { key: "ratingText", label: "امتیاز (متن)", type: "text", max: 60, hint: "مثال: امتیاز ۴ از ۵" },
      { key: "isFemale", label: "مشاور خانم", type: "boolean", defaultValue: false },
    ],
  },
  {
    table: "realestate-cards",
    title: "دفاتر املاک",
    singular: "دفتر املاک",
    titleKey: "title",
    secondaryKey: "location",
    secondaryLabel: "نشانی",
    searchKeys: ["title", "location", "city"],
    hasCity: true,
    fields: [
      { key: "title", label: "عنوان", type: "text", required: true, max: 120 },
      { key: "location", label: "نشانی", type: "text", max: 200 },
      CITY,
      { key: "popularity", label: "میزان رضایتمندی (متن)", type: "text", max: 60, hint: "مثال: ۴ از ۵" },
      { key: "activeAd", label: "آگهی‌های فعال (متن)", type: "text", max: 60 },
      { key: "comment", label: "نظرات (متن)", type: "text", max: 60 },
      { key: "tikBlue", label: "نشان تأیید", type: "boolean", defaultValue: false },
    ],
  },
  {
    table: "news",
    title: "اخبار",
    singular: "خبر",
    titleKey: "title",
    secondaryKey: "category",
    secondaryLabel: "دسته",
    searchKeys: ["title", "category"],
    hasCity: false,
    fields: [
      { key: "title", label: "عنوان خبر", type: "text", required: true, max: 200 },
      {
        key: "status",
        label: "وضعیت انتشار",
        type: "select",
        required: true,
        defaultValue: "draft",
        options: [
          { value: "draft", label: "پیش‌نویس (منتشر نشده)" },
          { value: "published", label: "منتشر شده" },
        ],
      },
      {
        key: "category",
        label: "دسته",
        type: "select",
        required: true,
        defaultValue: "housing",
        options: NEWS_CATEGORIES,
      },
      { key: "slug", label: "نشانی انگلیسی", type: "text", max: 80, hint: "حروف کوچک انگلیسی و خط تیره؛ مثال: rental-market-2026", pattern: { source: "^[a-z0-9]+(-[a-z0-9]+)*$", message: "فقط حروف کوچک انگلیسی، عدد و خط تیره" } },
      { key: "image", label: "مسیر تصویر", type: "text", required: true, max: 200, hint: "مثال: images/news/housing-news-4.webp" },
      { key: "alt", label: "متن جایگزین تصویر", type: "text", max: 120 },
      { key: "readingTime", label: "زمان مطالعه", type: "text", max: 60, hint: "مثال: زمان مطالعه: ۲ دقیقه" },
      { key: "description", label: "خلاصه", type: "textarea", max: 300, hint: "نمایش در فهرست اخبار" },
      {
        key: "body",
        label: "متن مقاله",
        type: "textarea",
        markdown: true,
        max: 20000,
        hint: "Markdown: # تیتر، ## زیرتیتر، **متن پررنگ**، - فهرست، [پیوند](https://...)",
      },
    ],
  },
];

export const RESOURCE_BY_TABLE = Object.fromEntries(RESOURCES.map((r) => [r.table, r])) as Record<Table, Resource>;
export const TABLES = RESOURCES.map((r) => r.table) as Table[];
