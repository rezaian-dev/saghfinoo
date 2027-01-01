// GET /api/listings/map?south=&west=&north=&east=&transactionType=buy|rent
// Listings with coordinates inside the viewport. Capped at 300 pins per request.
import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongo";
import { Listing, PUBLIC_LISTING } from "@/lib/db/models";
import { parseBbox } from "@/lib/geo/bbox";
import { approximateLocation } from "@/lib/geo/approximate";

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const box = parseBbox({ south: p.get("south"), west: p.get("west"), north: p.get("north"), east: p.get("east") });
  if (!box) return NextResponse.json({ error: "invalid_bounds" }, { status: 400 });

  const trx = p.get("transactionType");
  const query: Record<string, unknown> = {
    ...PUBLIC_LISTING,
    lat: { $gte: box.south, $lte: box.north },
    lng: { $gte: box.west, $lte: box.east },
  };
  if (trx === "buy" || trx === "rent") query.transactionType = trx;

  await connectDB();
  const docs = await Listing.find(query, {
    _id: 0, id: 1, labelCity: 1, shortLocation: 1, propertyType: 1, transactionType: 1,
    price: 1, rent: 1, size: 1, bedrooms: 1, lat: 1, lng: 1, images: { $slice: 1 },
  }).limit(300).lean();
  // Never send exact coordinates: each pin is moved to a stable approximate spot.
  const items = (docs as unknown as { id: number; lat: number; lng: number }[]).map((d) => {
    const approx = approximateLocation(d.id, d.lat, d.lng);
    return { ...(d as object), lat: approx.lat, lng: approx.lng };
  });
  return NextResponse.json({ items: JSON.parse(JSON.stringify(items)) });
}
