import type { NextRequest } from "next/server";
import { listCatalog } from "@/lib/db/catalog-api";
import { RealestateCard } from "@/lib/db/models";

// GET /api/realestate-cards
export function GET(req: NextRequest) {
  return listCatalog(req, RealestateCard);
}
