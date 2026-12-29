// Shared handlers for the read-only catalog API (Route Handlers). Writes happen only through the seed script.
import { NextResponse, type NextRequest } from "next/server";
import type { Model } from "mongoose";
import { connectDB } from "@/lib/db/mongo";
import type { CatalogDoc } from "@/lib/db/models";

// Parses a positive integer query value with a cap.
function positiveInt(value: string | null, fallback: number, max = 100): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.min(n, max) : fallback;
}

// Internal fields (Mongo version, owner account id) are never part of the public API.
const PUBLIC_FIELDS = { _id: 0, __v: 0, ownerId: 0 } as const;

type CatalogOptions = { base?: Record<string, unknown>; sort?: Record<string, 1 | -1> };

// List with optional exact-match filters and pagination: returns { items, total, page, limit }.
// `base` is always applied (for example, only published news); `sort` defaults to the numeric id.
export async function listCatalog(req: NextRequest, model: Model<CatalogDoc>, filterKeys: string[] = ["city"], options: CatalogOptions = {}) {
  await connectDB();
  const params = req.nextUrl.searchParams;
  const filter: Record<string, unknown> = { ...options.base };
  for (const key of filterKeys) {
    const value = params.get(key);
    if (value) filter[key] = value;
  }
  const page = positiveInt(params.get("page"), 1, 10_000);
  const limit = positiveInt(params.get("limit"), 20);
  const [items, total] = await Promise.all([
    model.find(filter, PUBLIC_FIELDS).sort(options.sort ?? { id: 1 }).skip((page - 1) * limit).limit(limit).lean(),
    model.countDocuments(filter),
  ]);
  return NextResponse.json({ items, total, page, limit });
}

// Detail by numeric `id`.
export async function getCatalogItem(model: Model<CatalogDoc>, rawId: string, base: Record<string, unknown> = {}) {
  const id = Number(rawId);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "invalid id" }, { status: 400 });
  await connectDB();
  const item = await model.findOne({ id, ...base }, PUBLIC_FIELDS).lean();
  if (!item) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ item });
}
