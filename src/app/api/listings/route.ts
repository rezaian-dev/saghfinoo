import type { NextRequest } from "next/server";
import { listCatalog } from "@/lib/db/catalog-api";
import { Listing, PUBLIC_LISTING } from "@/lib/db/models";

// GET /api/listings?city=&propertyType=&transactionType=&page=&limit=
export function GET(req: NextRequest) {
  return listCatalog(req, Listing, ["city", "propertyType", "transactionType"], { base: PUBLIC_LISTING });
}
