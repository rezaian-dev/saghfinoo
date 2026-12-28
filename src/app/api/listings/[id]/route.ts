import { getCatalogItem } from "@/lib/db/catalog-api";
import { Listing } from "@/lib/db/models";

// GET /api/listings/:id
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return getCatalogItem(Listing, (await params).id);
}
