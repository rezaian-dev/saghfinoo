// Listing queries for the buy and rent pages. Sample data is read from the `listings` collection.
import { connectDB } from "./mongo";
import { Listing, PUBLIC_LISTING } from "./models";
import type { ListingFilters } from "@/lib/listing/filters";

// Filters for the buy and rent pages. Price is the sale price for buy and the monthly rent for rent.
export type ListingFilter = Partial<Omit<ListingFilters, "page" | "sort">> & {
  city?: string;
  transactionType?: "buy" | "rent";
  sort?: ListingFilters["sort"];
};

export type ListingItem = {
  id: number;
  labelCity: string;
  neighborhood?: string;
  shortLocation: string;
  propertyType: string;
  size: number;
  bedrooms?: number;
  bathrooms?: number;
  price?: number;
  rent?: number;
  transactionType?: "buy" | "rent";
  releaseTime?: string;
  images: { id: number; img: string; alt: string }[];
};

// Count filters: 0 is exact ("none"); 1–4 are minimums; 5 means "5 or more".
const countQuery = (v: number) => (v === 0 ? 0 : { $gte: v });

const SORTS: Record<NonNullable<ListingFilter["sort"]>, (priceField: string) => Record<string, 1 | -1>> = {
  newest: () => ({ id: -1 }),
  price_asc: (f) => ({ [f]: 1, id: -1 }),
  price_desc: (f) => ({ [f]: -1, id: -1 }),
  size_desc: () => ({ size: -1, id: -1 }),
};

// Returns matching listings and the total count. Newest first by default.
export async function findListings(filter: ListingFilter, page = 1, limit = 20) {
  await connectDB();
  const query: Record<string, unknown> = { ...PUBLIC_LISTING };
  if (filter.city) query.city = filter.city;
  if (filter.transactionType) query.transactionType = filter.transactionType;
  if (filter.propertyType) query.propertyType = filter.propertyType;
  if (filter.bedrooms !== undefined) query.bedrooms = countQuery(filter.bedrooms);
  if (filter.parking !== undefined) query.parking = countQuery(filter.parking);
  if (filter.storage !== undefined) query.storage = countQuery(filter.storage);
  if (filter.elevator !== undefined) query.elevator = countQuery(filter.elevator);
  if (filter.bathrooms !== undefined) query.bathrooms = countQuery(filter.bathrooms);
  if (filter.bathroomType) query.bathroomType = filter.bathroomType;
  if (filter.immediate) query.immediate = true;

  const priceField = filter.transactionType === "rent" ? "rent" : "price";
  const priceRange: Record<string, number> = {};
  if (filter.minPrice !== undefined) priceRange.$gte = filter.minPrice;
  if (filter.maxPrice !== undefined) priceRange.$lte = filter.maxPrice;
  if (Object.keys(priceRange).length) query[priceField] = priceRange;

  const sizeRange: Record<string, number> = {};
  if (filter.minSize !== undefined) sizeRange.$gte = filter.minSize;
  if (filter.maxSize !== undefined) sizeRange.$lte = filter.maxSize;
  if (Object.keys(sizeRange).length) query.size = sizeRange;

  const sort = SORTS[filter.sort ?? "newest"](priceField);

  const [items, total] = await Promise.all([
    Listing.find(query).sort(sort).skip((page - 1) * limit).limit(limit).lean<ListingItem[]>(),
    Listing.countDocuments(query),
  ]);
  return { items: JSON.parse(JSON.stringify(items)) as ListingItem[], total };
}

// Map centre for a city: the average position of its listings (server-only, never sent as exact addresses).
// Returns null when the city has no located listings, so the caller can show a wider view instead.
export async function cityCenter(city: string): Promise<[number, number] | null> {
  await connectDB();
  const [row] = await Listing.aggregate([
    { $match: { city, lat: { $type: "number" }, lng: { $type: "number" } } },
    { $group: { _id: null, lat: { $avg: "$lat" }, lng: { $avg: "$lng" } } },
  ]);
  return row ? [row.lat, row.lng] : null;
}
