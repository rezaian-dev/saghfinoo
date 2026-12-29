import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AdminForm from "@/components/features/admin/admin-form";
import PageCrumbs from "@/components/features/admin/page-crumbs";
import { RESOURCE_BY_TABLE, TABLES, type Table } from "@/lib/admin/resources";
import { ADMIN_MODELS } from "@/lib/db/admin-queries";
import { getSiteContent } from "@/lib/db/site-content";
import { connectDB } from "@/lib/db/mongo";
import { toPersianDigits } from "@/lib/format";

type Params = Promise<{ table: string; id: string }>;

export const metadata: Metadata = { title: "ویرایش | پنل مدیریت سقفینو" };

// Edit page for one row: the same form as create, filled with the stored values.
export default async function AdminEditPage({ params }: { params: Params }) {
  const { table, id } = await params;
  const numericId = Number(id);
  if (!TABLES.includes(table as Table) || !Number.isInteger(numericId) || numericId <= 0) notFound();
  const resource = RESOURCE_BY_TABLE[table as Table];

  await connectDB();
  const [row, cities] = await Promise.all([ADMIN_MODELS[resource.table].findOne({ id: numericId }).lean(), getSiteContent("cities")]);
  if (!row) notFound();

  const defaults = Object.fromEntries(resource.fields.map((f) => [f.key, row[f.key] as string | number | boolean | undefined]));
  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <PageCrumbs table={resource.table} title={resource.title} current={`ویرایش ${toPersianDigits(numericId)}`} />
      <h1 className="text-2xl font-bold text-gray-12">ویرایش {resource.singular}</h1>
      <AdminForm resource={resource} mode="edit" id={numericId} cities={cities} defaults={defaults} />
    </section>
  );
}
