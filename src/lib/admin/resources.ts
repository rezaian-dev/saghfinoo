// Admin resources: which collections exist and which fields an admin may edit. Client-safe.
export type FieldType = "text" | "number";
export type ResourceField = { key: string; label: string; type: FieldType; required?: boolean; max?: number };
export type Resource = {
  table: "listings" | "agents" | "realestate-cards" | "news";
  title: string;
  singular: string;
  titleKey: string; // main label shown in lists
  searchKeys: string[];
  fields: ResourceField[];
};

export const RESOURCES: Resource[] = [
  {
    table: "listings",
    title: "آگهی‌ها",
    singular: "آگهی",
    titleKey: "address",
    searchKeys: ["address", "city", "neighborhood"],
    fields: [
      { key: "address", label: "نشانی", type: "text", required: true, max: 200 },
      { key: "city", label: "شهر (کد)", type: "text", required: true, max: 40 },
      { key: "price", label: "قیمت (تومان)", type: "number" },
    ],
  },
  {
    table: "agents",
    title: "مشاوران",
    singular: "مشاور",
    titleKey: "name",
    searchKeys: ["name", "agency", "city"],
    fields: [
      { key: "name", label: "نام", type: "text", required: true, max: 80 },
      { key: "agency", label: "نام دفتر", type: "text", max: 120 },
      { key: "ratingText", label: "امتیاز (متن)", type: "text", max: 60 },
    ],
  },
  {
    table: "realestate-cards",
    title: "دفاتر املاک",
    singular: "دفتر املاک",
    titleKey: "title",
    searchKeys: ["title", "location", "city"],
    fields: [
      { key: "title", label: "عنوان", type: "text", required: true, max: 120 },
      { key: "location", label: "نشانی", type: "text", max: 200 },
      { key: "activeAd", label: "آگهی‌های فعال (متن)", type: "text", max: 60 },
      { key: "comment", label: "نظرات (متن)", type: "text", max: 60 },
    ],
  },
  {
    table: "news",
    title: "اخبار",
    singular: "خبر",
    titleKey: "title",
    searchKeys: ["title", "category"],
    fields: [
      { key: "title", label: "عنوان خبر", type: "text", required: true, max: 200 },
      { key: "category", label: "دسته", type: "text", max: 60 },
      { key: "readingTime", label: "زمان مطالعه", type: "text", max: 40 },
    ],
  },
];

export const RESOURCE_BY_TABLE = Object.fromEntries(RESOURCES.map((r) => [r.table, r])) as Record<Resource["table"], Resource>;
