// 📚 Read-only catalog API (Express 5 Router). Public reads; writes happen only through the seed.
import { Router, type Request, type Response } from "express";
import { Listing, Agent, RealestateCard, NewsArticle, type CatalogDoc } from "../models";
import type { Model } from "mongoose";

const router = Router();

function num(v: unknown, fallback: number, max = 100): number {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.min(n, max) : fallback;
}

// 🔎 Shared list handler: optional `city` filter + pagination, returns { items, total }.
function listHandler(model: Model<CatalogDoc>, filterKeys: string[] = ["city"]) {
  return async (req: Request, res: Response) => {
    const filter: Record<string, unknown> = {};
    for (const key of filterKeys) {
      const value = req.query[key];
      if (typeof value === "string" && value) filter[key] = value;
    }
    const page = num(req.query.page, 1, 10_000);
    const limit = num(req.query.limit, 20);
    const [items, total] = await Promise.all([
      model.find(filter).sort({ id: 1 }).skip((page - 1) * limit).limit(limit).lean(),
      model.countDocuments(filter),
    ]);
    res.json({ items, total, page, limit });
  };
}

// 🔎 Shared detail handler by numeric `id`.
function detailHandler(model: Model<CatalogDoc>) {
  return async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "invalid id" });
    const item = await model.findOne({ id }).lean();
    if (!item) return res.status(404).json({ error: "not found" });
    res.json({ item });
  };
}

router.get("/listings", listHandler(Listing, ["city", "propertyType", "transactionType"]));
router.get("/listings/:id", detailHandler(Listing));
router.get("/agents", listHandler(Agent));
router.get("/agents/:id", detailHandler(Agent));
router.get("/realestate-cards", listHandler(RealestateCard));
router.get("/news", listHandler(NewsArticle, ["category"]));

export default router;
