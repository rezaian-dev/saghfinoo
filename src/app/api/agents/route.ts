import type { NextRequest } from "next/server";
import { listCatalog } from "@/lib/db/catalog-api";
import { Agent } from "@/lib/db/models";

// GET /api/agents
export function GET(req: NextRequest) {
  return listCatalog(req, Agent);
}
