// Read-only queries for the admin pages. Server only.
import mongoose, { type Model } from "mongoose";
import { connectDB } from "@/lib/db/mongo";
import { Agent, Listing, NewsArticle, RealestateCard, type CatalogDoc } from "@/lib/db/models";

export const ADMIN_PAGE_SIZE = 20;

// Pages through one catalog collection; returns plain objects for the client-safe table.
export type CatalogQuery = { q?: string; city?: string; searchKeys?: string[]; page: number };

export async function pageCatalog(model: Model<CatalogDoc>, { q, city, searchKeys = [], page }: CatalogQuery) {
  await connectDB();
  const skip = (page - 1) * ADMIN_PAGE_SIZE;
  const filter: Record<string, unknown> = {};
  if (city) filter.city = city;
  if (q) {
    const pattern = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = searchKeys.map((key) => ({ [key]: pattern }));
  }
  const [items, total] = await Promise.all([
    model.find(filter).sort({ id: 1 }).skip(skip).limit(ADMIN_PAGE_SIZE).lean(),
    model.countDocuments(filter),
  ]);
  return { items: JSON.parse(JSON.stringify(items)) as CatalogDoc[], total, pages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)) };
}

// Dashboard counts: catalog collections and registered accounts by role.
export async function dashboardCounts() {
  await connectDB();
  const db = mongoose.connection.db!;
  const [listings, agents, cards, news, users, admins] = await Promise.all([
    Listing.countDocuments({}),
    Agent.countDocuments({}),
    RealestateCard.countDocuments({}),
    NewsArticle.countDocuments({}),
    db.collection("users").countDocuments({}),
    db.collection("users").countDocuments({ role: "admin" }),
  ]);
  return { listings, agents, cards, news, users, admins };
}

export const ADMIN_MODELS = {
  listings: Listing,
  agents: Agent,
  "realestate-cards": RealestateCard,
  news: NewsArticle,
} as const;
