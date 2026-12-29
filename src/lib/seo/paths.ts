// Canonical URL paths. Slugs are lowercase ASCII words joined with hyphens; city slugs are Persian and percent-encoded by Next.js.
const PROPERTY_SLUG: Record<string, string> = {
  farm: "apartment",
  apartment: "apartment",
  villa: "villa",
  garden_villa: "garden-villa",
  penthouse: "penthouse",
  office: "office",
  commercial: "commercial",
  store: "shop",
  land: "land",
  single_unit: "unit",
};
const TRANSACTION_SLUG: Record<string, string> = { buy: "for-sale", rent: "for-rent" };

export const listingSlug = (item: { id: number; propertyType?: string; transactionType?: string }) =>
  `${item.id}-${PROPERTY_SLUG[item.propertyType ?? ""] ?? "property"}-${TRANSACTION_SLUG[item.transactionType ?? "buy"] ?? "for-sale"}`;
export const listingPath = (item: { id: number; propertyType?: string; transactionType?: string }) => `/realestate/${listingSlug(item)}`;

export const newsSlug = (item: { id: number; slug?: string }) => (item.slug ? `${item.id}-${item.slug}` : String(item.id));
export const newsPath = (item: { id: number; slug?: string }) => `/news/${newsSlug(item)}`;

export const cityPath = (base: "/buy" | "/rent", citySlug: string) => `${base}/${encodeURIComponent(citySlug)}`;

// Splits "12-some-slug" into the numeric id and the rest; null when the param does not start with an id.
export function parseIdParam(param: string): { id: number; rest: string } | null {
  const m = /^(\d+)(?:-(.*))?$/.exec(param);
  if (!m) return null;
  const id = Number(m[1]);
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  return { id, rest: m[2] ?? "" };
}
