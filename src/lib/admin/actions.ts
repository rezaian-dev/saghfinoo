"use server";

// Admin mutations. Each action checks the admin role first, then validates its input.
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/guard";
import { deleteRowSchema } from "@/lib/admin/delete-row";
import { RESOURCE_BY_TABLE, type Resource } from "@/lib/admin/resources";
import { rowSchema } from "@/lib/admin/row-schema";
import { connectDB } from "@/lib/db/mongo";
import { ADMIN_MODELS } from "@/lib/db/admin-queries";

export type AdminResult = { ok: true } | { ok: false; error: string };

// Deletes one row by its numeric id from the chosen collection.
export async function deleteCatalogRow(input: unknown): Promise<AdminResult> {
  await requireAdmin();
  const parsed = deleteRowSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  await connectDB();
  const res = await ADMIN_MODELS[parsed.data.table].deleteOne({ id: parsed.data.id });
  if (res.deletedCount === 0) return { ok: false, error: "ردیفی با این شناسه پیدا نشد" };

  revalidatePath(`/admin/${parsed.data.table}`);
  return { ok: true };
}

// Updates the editable fields of one row. Only fields declared in the resource are accepted.
export async function updateCatalogRow(table: Resource["table"], id: number, input: unknown): Promise<AdminResult> {
  await requireAdmin();
  const resource = RESOURCE_BY_TABLE[table];
  if (!resource) return { ok: false, error: "جدول نامعتبر است" };
  if (!Number.isInteger(id) || id <= 0) return { ok: false, error: "شناسه نامعتبر است" };

  const parsed = rowSchema(resource).safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  await connectDB();
  const res = await ADMIN_MODELS[table].updateOne({ id }, { $set: parsed.data });
  if (res.matchedCount === 0) return { ok: false, error: "ردیفی با این شناسه پیدا نشد" };

  revalidatePath(`/admin/${table}`);
  revalidatePath(`/admin/${table}/${id}`);
  return { ok: true };
}
