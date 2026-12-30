// Price per square metre compared with similar sale listings in the same city and type. Server only.
import { connectDB } from "./mongo";
import { Listing } from "./models";
import { median, percentFrom } from "@/lib/listing/price";

export type PriceInsight = { percent: number; medianPerMeter: number; count: number };

// Returns null when the ad is not a sale or there are fewer than 5 comparable listings.
export async function priceInsight(item: { id: number; city: string; propertyType: string; transactionType?: string; price?: number; size: number }): Promise<PriceInsight | null> {
  if (item.transactionType === "rent" || !item.price || !item.size) return null;
  await connectDB();
  const rows = (await Listing.find(
    { city: item.city, propertyType: item.propertyType, transactionType: "buy", id: { $ne: item.id }, price: { $gt: 0 }, size: { $gt: 0 } },
    { _id: 0, price: 1, size: 1 },
  ).limit(500).lean()) as unknown as { price: number; size: number }[];
  if (rows.length < 5) return null;
  const perMeter = rows.map((r) => r.price / r.size);
  const medianPerMeter = median(perMeter);
  return { percent: percentFrom(item.price / item.size, medianPerMeter), medianPerMeter, count: rows.length };
}
