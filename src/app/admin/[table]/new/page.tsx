import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AdminForm from "@/components/features/admin/admin-form";
import PageCrumbs from "@/components/features/admin/page-crumbs";
import { RESOURCE_BY_TABLE, TABLES, type Table } from "@/lib/admin/resources";
import { emptyValues } from "@/lib/admin/row-schema";
import { getSiteContent } from "@/lib/db/site-content";

type Params = Promise<{ table: string }>;

export const metadata: Metadata = { title: "افزودن | پنل مدیریت سقفینو" };

// Create page: the same form as edit, starting from the resource's defaults.
export default async function AdminNewPage({ params }: { params: Params }) {
  const { table } = await params;
  if (!TABLES.includes(table as Table)) notFound();
  const resource = RESOURCE_BY_TABLE[table as Table];
  const cities = await getSiteContent("cities");
  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <PageCrumbs table={resource.table} title={resource.title} current={`افزودن ${resource.singular}`} />
      <h1 className="text-2xl font-bold text-gray-12">افزودن {resource.singular}</h1>
      <AdminForm resource={resource} mode="create" cities={cities} defaults={emptyValues(resource)} />
    </section>
  );
}
