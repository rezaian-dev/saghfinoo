// Repeatable sample seed (500 records per collection; cities from site-content.json). Run:
//    npm run seed            → upsert every sample by `sampleKey` (safe to re-run)
//    npm run seed -- --remove → delete only documents with isSample: true
import { sampleLatLng } from "./geo";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { connectDB } from "../../src/lib/db/mongo";
import { siteContent } from "./site-content";
import { Listing, Agent, RealestateCard, NewsArticle, type CatalogDoc } from "../../src/lib/db/models";
import type { Model } from "mongoose";
import mongoose from "mongoose";

const SECTIONS: { file: string; model: Model<CatalogDoc>; prefix: string }[] = [
  { file: "listings.json", model: Listing, prefix: "listing" },
  { file: "agents.json", model: Agent, prefix: "agent" },
  { file: "realestate-cards.json", model: RealestateCard, prefix: "card" },
  { file: "news-articles.json", model: NewsArticle, prefix: "news" },
];

// Seed records reference images with relative paths; rewrite them to public/ URLs ("/").
function normalizeAssets<T>(value: T): T {
  return JSON.parse(
    JSON.stringify(value).replace(/(\.\.\/)+images\//g, "/images/"),
  ) as T;
}

async function seed() {
  await connectDB();
  let total = 0;
  for (const { file, model, prefix } of SECTIONS) {
    const records = JSON.parse(readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "data", file), "utf8")) as CatalogDoc[];
    for (const record of records) {
      const sampleKey = `${prefix}-${record.id}`;
      const doc = normalizeAssets({ ...record, isSample: true, sampleKey });
      // Listings get map coordinates (real when the record has them, city centre otherwise).
      if (prefix === "listing") Object.assign(doc, sampleLatLng(record));
      // Dates in the JSON are strings; store them as Date so sorting works across seeded and admin records.
      if (typeof doc.publishedAt === "string") doc.publishedAt = new Date(doc.publishedAt);
      // Replace, not merge: old fields from earlier seeds must not survive.
      await model.replaceOne({ sampleKey }, doc, { upsert: true });
    }
    total += records.length;
    console.log(`[seed] ${model.collection.collectionName}: ${records.length} samples`);
  }
  // Site content: one document per key (replaces the whole list, so re-runs stay identical).
  const siteCollection = mongoose.connection.db!.collection("site_content");
  for (const [key, items] of Object.entries(siteContent)) {
    await siteCollection.updateOne({ _id: key as never }, { $set: { items } }, { upsert: true });
  }
  console.log(`[seed] site_content: ${Object.keys(siteContent).length} documents`);
  console.log(`[seed] done: ${total} samples in ${mongoose.connection.name}`);
}

async function remove() {
  await connectDB();
  for (const { model } of SECTIONS) {
    const res = await model.deleteMany({ isSample: true });
    console.log(`[seed] ${model.collection.collectionName}: removed ${res.deletedCount} samples`);
  }
}

(process.argv.includes("--remove") ? remove() : seed())
  .catch((err) => {
    console.error("[seed] failed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
