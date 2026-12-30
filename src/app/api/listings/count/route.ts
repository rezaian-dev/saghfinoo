import { NextResponse, type NextRequest } from "next/server";
import { findListings } from "@/lib/db/listings";
import { parseListingFilters } from "@/lib/listing/filters";

// Live result count for the filter dialog. Same query string as the listing pages, plus transactionType and city.
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const params = Object.fromEntries(req.nextUrl.searchParams.entries());
  const transactionType = params.transactionType === "rent" ? "rent" : "buy";
  const city = typeof params.city === "string" && /^[a-z0-9-]{2,60}$/i.test(params.city) ? params.city : undefined;
  const filters = parseListingFilters(params);
  const { total } = await findListings({ ...filters, city, transactionType }, 1, 1);
  return NextResponse.json({ total }, { headers: { "cache-control": "no-store" } });
}
