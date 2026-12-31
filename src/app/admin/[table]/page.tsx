import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import AdminTable from "@/components/features/admin/admin-table";
import AdminToolbar from "@/components/features/admin/admin-toolbar";
import { RESOURCE_BY_TABLE, RESOURCES, TABLES, type Table } from "@/lib/admin/resources";
import { ADMIN_MODELS, SORTABLE, pageCatalog } from "@/lib/db/admin-queries";
import { getSiteContent } from "@/lib/db/site-content";
import { toPersianDigits } from "@/lib/format";

type Params = Promise<{ table: string }>;
type SearchParams = Promise<{ q?: string; city?: string; sort?: string; dir?: string; page?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { table } = await params;
  return { title: `${RESOURCES.find((r) => r.table === table)?.title ?? "مدیریت"} | پنل مدیریت سقفینو` };
}

// Searchable, filterable, sortable and paged list for one collection; the new-record button sits in the header.
export default async function AdminCollectionPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const { table } = await params;
  if (!TABLES.includes(table as Table)) notFound();
  const resource = RESOURCE_BY_TABLE[table as Table];

  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const city = (sp.city ?? "").trim();
  const sort = sp.sort ?? "id";
  const dir = sp.dir === "desc" ? "desc" : "asc";
  const pageNumber = Math.max(1, Number(sp.page) || 1);

  // Map the URL sort key to a real field; only whitelisted fields reach the database.
  const fieldFor = (key: string) => (key === "main" ? resource.titleKey : key === "secondary" ? resource.secondaryKey : key);
  const sortKey = fieldFor(sort);
  const safeSort = (SORTABLE as readonly string[]).includes(sortKey) || sortKey === "id" ? sortKey : "id";

  const [{ items, pages, total }, cities] = await Promise.all([
    pageCatalog(ADMIN_MODELS[resource.table], { q, city, searchKeys: resource.searchKeys, page: pageNumber, sortKey: safeSort, dir }),
    getSiteContent("cities"),
  ]);

  const query = new URLSearchParams(Object.entries({ q, city, sort, dir }).filter(([, v]) => v));
  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-gray-12">{resource.title}</h1>
          <p className="mt-1 text-sm text-gray-8">{toPersianDigits(total)} مورد</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/admin/${resource.table}/export${query.toString() ? `?${query.toString()}` : ""}`} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-gray-5 bg-white px-4 text-sm font-medium text-gray-12 hover:border-primary hover:text-primary">
            {q || city ? "خروجی نتایج فیلتر شده" : "خروجی CSV"}
          </a>
          <Link href={`/admin/${resource.table}/new`} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-white">
            <Plus className="size-4" aria-hidden /> افزودن {resource.singular}
          </Link>
        </div>
      </div>

      <AdminToolbar resource={resource} q={q} city={city} sort={sort} dir={dir} cities={cities} />
      <AdminTable resource={resource} rows={items} page={pageNumber} pages={pages} query={query} sort={sort} dir={dir} />
    </section>
  );
}
