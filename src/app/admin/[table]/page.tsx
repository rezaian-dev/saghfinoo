import { notFound } from "next/navigation";
import AdminTable from "@/components/features/admin/admin-table";
import { ADMIN_TABLES, pageCatalog } from "@/lib/db/admin-queries";

type Params = Promise<{ table: string }>;
type SearchParams = Promise<{ page?: string }>;

const TITLES: Record<string, string> = {
  listings: "آگهی‌ها",
  agents: "مشاوران",
  "realestate-cards": "دفاتر املاک",
  news: "اخبار",
};

// Read-only table for one catalog collection; unknown names give 404.
export default async function AdminCollectionPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const { table } = await params;
  const model = ADMIN_TABLES[table as keyof typeof ADMIN_TABLES];
  if (!model) notFound();
  const { page } = await searchParams;
  const pageNumber = Math.max(1, Number(page) || 1);
  const { items, pages } = await pageCatalog(model, pageNumber);
  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-12">{TITLES[table]}</h1>
      <AdminTable rows={items} base={`/admin/${table}`} table={table} page={pageNumber} pages={pages} />
    </section>
  );
}
