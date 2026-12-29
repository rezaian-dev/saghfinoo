// Shared labels and image paths for listings, agents and offices. Client-safe.
export const PROPERTY_LABELS: Record<string, string> = { farm: "آپارتمان", villa: "ویلا", office: "دفتر کار", store: "مغازه" };

export const TRANSACTION_LABELS: Record<string, string> = { buy: "فروش", rent: "اجاره" };

// Seed rows store relative paths like "../../images/x.webp"; keep the part from "images/" on.
export const imageSrc = (path: string) => (path.startsWith("/") || path.startsWith("http") ? path : `/${path.slice(path.indexOf("images/"))}`);
