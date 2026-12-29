import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Search } from "lucide-react";
import AdminTable from "@/components/features/admin/admin-table";
import { RESOURCE_BY_TABLE, RESOURCES, type Resource } from "@/lib/admin/resources";
import { ADMIN_MODELS, pageCatalog } from "@/lib/db/admin-queries";

type Params = Promise<{ table: string }>;
type SearchParams = Promise<{ q?: string; city?: string; page?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { table } = await params;
  const resource = RESOURCES.find((r) => r.table === table);
  return { title: `${resource?.title ?? "مدیریت"} | پنل مدیریت سقفینو` };
}

// Searchable, filterable, paged list for one collection.
export default async function AdminCollectionPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const { table } = await params;
  const resource = RESOURCE_BY_TABLE[table as Resource["table"]];
  if (!resource) notFound();

  const { q = "", city = "", page } = await searchParams;
  const pageNumber = Math.max(1, Number(page) || 1);
  const { items, pages, total } = await pageCatalog(ADMIN_MODELS[resource.table], {
    q,
    city,
    searchKeys: resource.searchKeys,
    page: pageNumber,
  });
  const baseQuery = new URLSearchParams(Object.entries({ q, city }).filter(([, v]) => v)).toString();

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-12">{resource.title}</h1>
          <p className="mt-1 text-sm text-gray-8">{total.toLocaleString("fa-IR")} مورد</p>
        </div>
      </div>

      <form className="flex flex-col gap-3 rounded-xl border border-gray-4 bg-white p-4 shadow-border md:flex-row md:items-center" role="search">
        <label className="flex h-11 flex-1 items-center gap-2 rounded-lg border border-gray-5 px-3 focus-within:border-primary">
          <Search className="size-4 text-gray-8" aria-hidden />
          <input name="q" defaultValue={q} placeholder="جستجو..." className="w-full bg-transparent text-sm outline-none" />
        </label>
        <input name="city" defaultValue={city} placeholder="شهر (کد)" className="h-11 rounded-lg border border-gray-5 px-3 text-sm outline-none focus:border-primary md:w-48" />
        <div className="flex gap-2">
          <button type="submit" className="h-11 rounded-lg bg-primary px-5 text-sm font-medium text-white">اعمال فیلتر</button>
          <Link href={`/admin/${resource.table}`} className="inline-flex h-11 items-center rounded-lg border border-gray-5 px-5 text-sm text-gray-12">پاک کردن</Link>
        </div>
      </form>

      <AdminTable resource={resource} rows={items} page={pageNumber} pages={pages} baseQuery={baseQuery} />
    </section>
  );
}
