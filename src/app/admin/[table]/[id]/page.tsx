import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import RowForm from "@/components/features/admin/row-form";
import { RESOURCE_BY_TABLE, type Resource } from "@/lib/admin/resources";
import { ADMIN_MODELS } from "@/lib/db/admin-queries";
import { connectDB } from "@/lib/db/mongo";
import { toPersianDigits } from "@/lib/format";

type Params = Promise<{ table: string; id: string }>;

export const metadata: Metadata = { title: "ویرایش | پنل مدیریت سقفینو" };

// Edit page for one row: the form shows only the fields declared in the resource.
export default async function AdminEditPage({ params }: { params: Params }) {
  const { table, id } = await params;
  const resource = RESOURCE_BY_TABLE[table as Resource["table"]];
  const numericId = Number(id);
  if (!resource || !Number.isInteger(numericId) || numericId <= 0) notFound();

  await connectDB();
  const row = await ADMIN_MODELS[resource.table].findOne({ id: numericId }).lean();
  if (!row) notFound();

  const defaults = Object.fromEntries(resource.fields.map((f) => [f.key, row[f.key] as string | number | undefined]));
  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <nav className="text-sm text-gray-8">
        <Link href={`/admin/${resource.table}`} className="hover:text-primary">{resource.title}</Link>
        <span className="mx-2">/</span>
        <span className="text-gray-12">ویرایش {toPersianDigits(numericId)}</span>
      </nav>
      <h1 className="text-2xl font-bold text-gray-12">ویرایش {resource.singular}</h1>
      <RowForm resource={resource} id={numericId} defaults={defaults} />
    </section>
  );
}
