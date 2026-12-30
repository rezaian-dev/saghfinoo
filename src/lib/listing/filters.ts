// Listing filters shared by the server (query + page) and the client (filter dialog).
// Everything lives in the URL, so filtered results are shareable and render on the server.
import { PROPERTY_LABELS } from "@/lib/listing/labels";

export const SORT_OPTIONS = [
  { value: "newest", label: "جدیدترین" },
  { value: "price_asc", label: "ارزان‌ترین" },
  { value: "price_desc", label: "گران‌ترین" },
  { value: "size_desc", label: "بزرگ‌ترین متراژ" },
] as const;
export type SortKey = (typeof SORT_OPTIONS)[number]["value"];

export const BATHROOM_OPTIONS = [
  { value: "iranian", label: "ایرانی" },
  { value: "foreign", label: "فرنگی" },
  { value: "both", label: "هر دو" },
] as const;
export type BathroomType = (typeof BATHROOM_OPTIONS)[number]["value"];

// Counts: 0 means "none" (exact); 1–4 mean "at least"; 5 means "5 or more".
export type CountFilter = 0 | 1 | 2 | 3 | 4 | 5;

export type ListingFilters = {
  propertyType?: string;
  bedrooms?: CountFilter;
  parking?: CountFilter;
  storage?: CountFilter;
  elevator?: CountFilter;
  bathrooms?: Exclude<CountFilter, 0>; // health services (toilets): 1–4 at least, 5 = 5+
  bathroomType?: BathroomType;
  minPrice?: number; // toman; the price field depends on the page (sale price or monthly rent)
  maxPrice?: number;
  minSize?: number; // square metres
  maxSize?: number;
  immediate?: boolean;
  sort: SortKey;
  page: number;
};

type RawQuery = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

// Whole non-negative number, or undefined for anything else.
const num = (v: string | string[] | undefined) => {
  const s = first(v);
  if (s === undefined || s.trim() === "") return undefined;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : undefined;
};

const count = (v: string | string[] | undefined): CountFilter | undefined => {
  const n = num(v);
  return n !== undefined && n <= 5 ? (n as CountFilter) : undefined;
};

export function parseListingFilters(q: RawQuery): ListingFilters {
  const page = Math.max(1, num(q.page) ?? 1);
  const sortRaw = first(q.sort);
  const sort = SORT_OPTIONS.some((o) => o.value === sortRaw) ? (sortRaw as SortKey) : "newest";
  const propertyRaw = first(q.propertyType);
  const bathRaw = first(q.bathroomType);
  const minPrice = num(q.minPrice);
  const maxPrice = num(q.maxPrice);
  const minSize = num(q.minSize);
  const maxSize = num(q.maxSize);
  return {
    propertyType: propertyRaw && propertyRaw in PROPERTY_LABELS ? propertyRaw : undefined,
    bedrooms: count(q.bedrooms),
    parking: count(q.parking),
    storage: count(q.storage),
    elevator: count(q.elevator),
    bathrooms: (() => { const n = count(q.bathrooms); return n && n > 0 ? n : undefined; })(),
    bathroomType: BATHROOM_OPTIONS.some((o) => o.value === bathRaw) ? (bathRaw as BathroomType) : undefined,
    minPrice,
    maxPrice: minPrice !== undefined && maxPrice !== undefined && maxPrice < minPrice ? minPrice : maxPrice,
    minSize,
    maxSize: minSize !== undefined && maxSize !== undefined && maxSize < minSize ? minSize : maxSize,
    immediate: first(q.immediate) === "1" ? true : undefined,
    sort,
    page,
  };
}

// Serialises the filters that differ from the defaults. The page is included only when asked for.
export function filtersToQuery(f: Partial<ListingFilters>, { withPage = false } = {}): string {
  const p = new URLSearchParams();
  const set = (k: string, v: string | number | boolean | undefined) => {
    if (v !== undefined && v !== "" && v !== false) p.set(k, String(v));
  };
  set("propertyType", f.propertyType);
  set("bedrooms", f.bedrooms);
  set("parking", f.parking);
  set("storage", f.storage);
  set("elevator", f.elevator);
  set("bathrooms", f.bathrooms);
  set("bathroomType", f.bathroomType);
  set("minPrice", f.minPrice);
  set("maxPrice", f.maxPrice);
  set("minSize", f.minSize);
  set("maxSize", f.maxSize);
  set("immediate", f.immediate ? "1" : undefined);
  if (f.sort && f.sort !== "newest") set("sort", f.sort);
  if (withPage && f.page && f.page > 1) set("page", f.page);
  return p.toString();
}

// True when any filter (not sort or page) narrows the results.
export const hasActiveFilters = (f: ListingFilters) =>
  Boolean(
    f.propertyType || f.bedrooms !== undefined || f.parking !== undefined || f.storage !== undefined ||
      f.elevator !== undefined || f.bathrooms !== undefined || f.bathroomType || f.minPrice !== undefined || f.maxPrice !== undefined ||
      f.minSize !== undefined || f.maxSize !== undefined || f.immediate,
  );
