import type { NextRequest } from "next/server";
import { listCatalog } from "@/lib/db/catalog-api";
import { NewsArticle } from "@/lib/db/models";

// GET /api/news?category=&page=&limit=
export function GET(req: NextRequest) {
  return listCatalog(req, NewsArticle, ["category"]);
}
