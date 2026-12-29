"use server";

// Admin mutations. Every action checks the admin role first, then validates its input.
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/guard";
import { deleteRowSchema } from "@/lib/admin/delete-row";
import { connectDB } from "@/lib/db/mongo";
import { ADMIN_TABLES } from "@/lib/db/admin-queries";

export type AdminResult = { ok: true } | { ok: false; error: string };

// Deletes one row by its numeric id from the chosen collection.
export async function deleteCatalogRow(input: unknown): Promise<AdminResult> {
  await requireAdmin();
  const parsed = deleteRowSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const model = ADMIN_TABLES[parsed.data.table];
  await connectDB();
  const res = await model.deleteOne({ id: parsed.data.id });
  if (res.deletedCount === 0) return { ok: false, error: "ردیفی با این شناسه پیدا نشد" };

  revalidatePath(`/admin/${parsed.data.table}`);
  return { ok: true };
}
