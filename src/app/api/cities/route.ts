// GET /api/cities?q=تهر&limit=40
// Searches the full Iranian city list (site_content "cities"). Used by the city picker.
import { NextResponse, type NextRequest } from "next/server";
import { getSiteContent } from "@/lib/db/site-content";

const MAX_LIMIT = 100;

// Lower-case and collapse spaces, zero-width non-joiners and dashes so "خرم‌آباد" and "خرم آباد" match.
const fold = (s: string) => s.replace(/[\u200c\u200d\-\s]+/g, "").toLowerCase();

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const q = fold((p.get("q") ?? "").slice(0, 60));
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number(p.get("limit")) || 40));

  const cities = await getSiteContent("cities");
  const matches = cities
    .filter((c) => !q || fold(c.name).includes(q) || fold(c.province ?? "").includes(q))
    .sort((a, b) => Number(!fold(a.name).startsWith(q)) - Number(!fold(b.name).startsWith(q)))
    .slice(0, limit)
    .map(({ name, slug, province }) => ({ name, slug, province }));

  return NextResponse.json(
    { items: matches, total: matches.length },
    { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } },
  );
}
