// Shared labels and image paths for listings, agents and offices. Client-safe.
export const PROPERTY_LABELS: Record<string, string> = {
  farm: "آپارتمان",
  apartment: "آپارتمان",
  villa: "ویلا",
  garden_villa: "ویلا باغ",
  penthouse: "پنت‌هاوس",
  office: "دفتر کار",
  commercial: "تجاری",
  store: "مغازه",
  land: "زمین",
  single_unit: "واحد مستقل",
};

export const TRANSACTION_LABELS: Record<string, string> = { buy: "فروش", rent: "اجاره" };

// Seed rows store relative paths like "../../images/x.webp"; keep the part from "images/" on.
export const imageSrc = (path: string) => (path.startsWith("/") || path.startsWith("http") ? path : `/${path.slice(path.indexOf("images/"))}`);

// One-line listing title used in lists (chat, visits, alerts).
export const listingTitle = (l: { size?: number; labelCity?: string }, fallbackId?: number) =>
  l.size && l.labelCity ? `${l.size} متر در ${l.labelCity}` : `آگهی ${fallbackId ?? ""}`.trim();

// Dynamic segments can arrive still percent-encoded (Persian city slugs), so decode before matching.
export const decodeParam = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};
