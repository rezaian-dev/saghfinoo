import type { NextRequest } from "next/server";
import { listCatalog } from "@/lib/db/catalog-api";
import { NEWS_SORT, PUBLISHED_NEWS } from "@/lib/db/news";
import { NewsArticle } from "@/lib/db/models";

// GET /api/news?category=&page=&limit=  (published articles only)
export function GET(req: NextRequest) {
  return listCatalog(req, NewsArticle, ["category"], { base: PUBLISHED_NEWS, sort: NEWS_SORT });
}
