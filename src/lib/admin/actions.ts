"use server";

// Admin mutations. Each action checks the admin role first, then validates its input against the resource.
import { revalidatePath } from "next/cache";
import { revalidatePublicSite } from "@/lib/cache/revalidate";
import { requireAdmin } from "@/lib/admin/guard";
import { deleteRowSchema } from "@/lib/admin/delete-row";
import { RESOURCE_BY_TABLE, TABLES, type Table } from "@/lib/admin/resources";
import { rowSchema } from "@/lib/admin/row-schema";
import { ADMIN_MODELS, nextId } from "@/lib/db/admin-queries";
import { connectDB } from "@/lib/db/mongo";
import { getSiteContent } from "@/lib/db/site-content";

export type AdminResult = { ok: true; id?: number } | { ok: false; error: string };
type Values = Record<string, unknown>;

const isTable = (value: unknown): value is Table => TABLES.includes(value as Table);

// Shared validation: known table, schema rules, and city slugs that exist in site content.
async function validate(table: Table, input: unknown): Promise<{ ok: true; data: Values } | { ok: false; error: string }> {
  const resource = RESOURCE_BY_TABLE[table];
  const parsed = rowSchema(resource).safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  if (resource.hasCity && typeof parsed.data.city === "string" && parsed.data.city) {
    const cities = await getSiteContent("cities");
    if (!cities.some((c) => c.slug === parsed.data.city)) return { ok: false, error: "شهر انتخاب‌شده معتبر نیست" };
  }
  return { ok: true, data: parsed.data as Values };
}

// News gets its publish date the first time it is published; later edits keep it.
function withPublishDate(table: Table, data: Values, existing: { publishedAt?: unknown } | null): Values {
  if (table !== "news" || data.status !== "published" || existing?.publishedAt) return data;
  return { ...data, publishedAt: new Date() };
}

// Creates a row with the next id; sample flags are never set from the form.
export async function createCatalogRow(table: unknown, input: unknown): Promise<AdminResult> {
  await requireAdmin();
  if (!isTable(table)) return { ok: false, error: "جدول نامعتبر است" };
  const valid = await validate(table, input);
  if (!valid.ok) return valid;

  await connectDB();
  const id = await nextId(ADMIN_MODELS[table]);
  await ADMIN_MODELS[table].create({ ...withPublishDate(table, valid.data, null), id, isSample: false });
  revalidatePath(`/admin/${table}`);
  revalidatePublicSite();
  return { ok: true, id };
}

// Updates the editable fields of one row.
export async function updateCatalogRow(table: unknown, id: number, input: unknown): Promise<AdminResult> {
  await requireAdmin();
  if (!isTable(table)) return { ok: false, error: "جدول نامعتبر است" };
  if (!Number.isInteger(id) || id <= 0) return { ok: false, error: "شناسه نامعتبر است" };
  const valid = await validate(table, input);
  if (!valid.ok) return valid;

  await connectDB();
  const existing = table === "news" ? await ADMIN_MODELS.news.findOne({ id }, { publishedAt: 1 }).lean() : null;
  const res = await ADMIN_MODELS[table].updateOne({ id }, { $set: withPublishDate(table, valid.data, existing) });
  if (res.matchedCount === 0) return { ok: false, error: "ردیفی با این شناسه پیدا نشد" };

  revalidatePath(`/admin/${table}`);
  revalidatePath(`/admin/${table}/${id}`);
  revalidatePublicSite();
  return { ok: true, id };
}

// Deletes one row by its numeric id from the chosen collection.
export async function deleteCatalogRow(input: unknown): Promise<AdminResult> {
  await requireAdmin();
  const parsed = deleteRowSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  await connectDB();
  const res = await ADMIN_MODELS[parsed.data.table].deleteOne({ id: parsed.data.id });
  if (res.deletedCount === 0) return { ok: false, error: "ردیفی با این شناسه پیدا نشد" };

  revalidatePath(`/admin/${parsed.data.table}`);
  revalidatePublicSite();
  return { ok: true };
}
