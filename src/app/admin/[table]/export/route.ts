// CSV export for one admin collection: all records, UTF-8 with BOM so Excel opens Persian text correctly.
import { headers } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth/auth";
import { isAdminRole } from "@/lib/admin/guard";
import { RESOURCE_BY_TABLE, TABLES, type Table } from "@/lib/admin/resources";
import { ADMIN_MODELS, catalogFilter } from "@/lib/db/admin-queries";
import { connectDB } from "@/lib/db/mongo";

export const dynamic = "force-dynamic";
const MAX_ROWS = 5000;

// Quote a cell when needed and neutralise spreadsheet formulas (=, +, -, @) to prevent CSV injection.
function cell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ table: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || !isAdminRole((session.user as { role?: unknown }).role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const { table } = await params;
  if (!TABLES.includes(table as Table)) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const resource = RESOURCE_BY_TABLE[table as Table];
  const columns = ["id", ...resource.fields.map((f) => f.key)];
  await connectDB();
  // Exports exactly what the list shows for the current search and city (sort by id).
  const sp = req.nextUrl.searchParams;
  const q = (sp.get("q") ?? "").trim().slice(0, 100);
  const city = (sp.get("city") ?? "").trim().slice(0, 60);
  const filter = catalogFilter({ q, city, searchKeys: resource.searchKeys });
  const rows = await ADMIN_MODELS[resource.table]
    .find(filter, Object.fromEntries(columns.map((c) => [c, 1]).concat([["_id", 0]])))
    .sort({ id: 1 })
    .limit(MAX_ROWS)
    .lean();

  const lines = [columns.join(","), ...rows.map((r) => columns.map((c) => cell((r as Record<string, unknown>)[c])).join(","))];
  const date = new Date().toISOString().slice(0, 10);
  const suffix = q || city ? "-filtered" : "";
  return new NextResponse("\uFEFF" + lines.join("\r\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${table}${suffix}-${date}.csv"`,
      "cache-control": "no-store",
    },
  });
}
