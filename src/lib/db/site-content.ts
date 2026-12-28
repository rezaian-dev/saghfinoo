// Reads site content documents (menus, footer, contact options, cities) from MongoDB. Server only.
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongo";
import type { SiteContentKey, SiteContentMap } from "@/lib/site/site-content-types";

// Returns the items for one content key. Throws with a clear message when the seed has not run.
export async function getSiteContent<K extends SiteContentKey>(key: K): Promise<SiteContentMap[K]> {
  await connectDB();
  const doc = await mongoose.connection.db!.collection<{ _id: string; items: SiteContentMap[K] }>("site_content").findOne({ _id: key });
  if (!doc) throw new Error(`site_content "${key}" is missing; run npm run seed`);
  return doc.items;
}
