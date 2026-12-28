import { getCatalogItem } from "@/lib/db/catalog-api";
import { Agent } from "@/lib/db/models";

// GET /api/agents/:id
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return getCatalogItem(Agent, (await params).id);
}
