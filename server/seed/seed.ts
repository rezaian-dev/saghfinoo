// 🌱 Repeatable sample seed (50 records total across sections). Run:
//    npm run seed            → upsert every sample by `sampleKey` (safe to re-run)
//    npm run seed -- --remove → delete only documents with isSample: true
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { connectDB, dbName } from "../db";
import { Listing, Agent, RealestateCard, NewsArticle, type CatalogDoc } from "../models";
import type { Model } from "mongoose";
import mongoose from "mongoose";

const SECTIONS: { file: string; model: Model<CatalogDoc>; prefix: string }[] = [
  { file: "listings.json", model: Listing, prefix: "listing" },
  { file: "agents.json", model: Agent, prefix: "agent" },
  { file: "realestate_cards.json", model: RealestateCard, prefix: "card" },
  { file: "news_articles.json", model: NewsArticle, prefix: "news" },
];

// 🖼️ Source records used paths relative to the old src/data folder; the API serves public/ at "/".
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
      await model.updateOne({ sampleKey }, { $set: doc }, { upsert: true });
    }
    total += records.length;
    console.log(`[seed] ${model.collection.collectionName}: ${records.length} samples`);
  }
  console.log(`[seed] done: ${total} samples in ${dbName()}`);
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
