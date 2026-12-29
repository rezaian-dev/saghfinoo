import { getCatalogItem } from "@/lib/db/catalog-api";
import { RealestateCard } from "@/lib/db/models";

// GET /api/realestate-cards/:id
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return getCatalogItem(RealestateCard, (await params).id);
}
