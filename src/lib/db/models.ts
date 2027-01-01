// 🧱 Catalog collections (snake_case, one per section). Every sample record carries
//    `isSample: true` and a stable `sampleKey`, so `npm run seed` is repeatable and
//    `npm run seed -- --remove` deletes only sample data.
import mongoose, { Schema, type Model } from "mongoose";

const catalogOptions = { strict: false, timestamps: true } as const;

export type CatalogDoc = {
  id: number;
  isSample?: boolean;
  sampleKey?: string;
  [key: string]: unknown;
};

function catalogModel(name: string, collection: string, extraIndexes: Record<string, 1 | -1>[] = []): Model<CatalogDoc> {
  const schema = new Schema<CatalogDoc>(
    {
      id: { type: Number, required: true, index: true },
      isSample: { type: Boolean, default: false, index: true },
      sampleKey: { type: String, unique: true, sparse: true },
    },
    { ...catalogOptions, collection },
  );
  schema.index({ city: 1 });
  extraIndexes.forEach((index) => schema.index(index));
  return (mongoose.models[name] as Model<CatalogDoc>) ?? mongoose.model<CatalogDoc>(name, schema);
}

export const Listing = catalogModel("Listing", "listings", [{ lat: 1, lng: 1 }]); // lat/lng: map viewport queries
export const Agent = catalogModel("Agent", "agents");
// Listings hidden by an admin have moderation "hidden"; documents without the field are visible.
export const PUBLIC_LISTING = { moderation: { $ne: "hidden" } } as const;
export const RealestateCard = catalogModel("RealestateCard", "realestate_cards");
export const NewsArticle = catalogModel("NewsArticle", "news_articles");

