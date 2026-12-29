import { getCatalogItem } from "@/lib/db/catalog-api";
import { PUBLISHED_NEWS } from "@/lib/db/news";
import { NewsArticle } from "@/lib/db/models";

// GET /api/news/:id  (drafts return 404)
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return getCatalogItem(NewsArticle, (await params).id, PUBLISHED_NEWS);
}
