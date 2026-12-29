// Listing queries for the buy and rent pages. Sample data is read from the `listings` collection.
import { connectDB } from "./mongo";
import { Listing } from "./models";

export type ListingFilter = {
  city?: string;
  transactionType?: "buy" | "rent";
  propertyType?: string;
};

export type ListingItem = {
  id: number;
  labelCity: string;
  neighborhood?: string;
  shortLocation: string;
  propertyType: string;
  size: number;
  price?: number;
  rent?: number;
  transactionType?: "buy" | "rent";
  releaseTime?: string;
  images: { id: number; img: string; alt: string }[];
};

// Returns matching listings (newest id first) and the total count.
export async function findListings(filter: ListingFilter, page = 1, limit = 20) {
  await connectDB();
  const query: Record<string, string> = {};
  if (filter.city) query.city = filter.city;
  if (filter.transactionType) query.transactionType = filter.transactionType;
  if (filter.propertyType) query.propertyType = filter.propertyType;

  const [items, total] = await Promise.all([
    Listing.find(query).sort({ id: 1 }).skip((page - 1) * limit).limit(limit).lean<ListingItem[]>(),
    Listing.countDocuments(query),
  ]);
  return { items: JSON.parse(JSON.stringify(items)) as ListingItem[], total };
}
