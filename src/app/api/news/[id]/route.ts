import { getCatalogItem } from "@/lib/db/catalog-api";
import { NewsArticle } from "@/lib/db/models";

// GET /api/news/:id
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return getCatalogItem(NewsArticle, (await params).id);
}
