"use server";

// Admin actions for accounts and contact messages. Every action checks the admin session first.
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/guard";
import { connectDB } from "@/lib/db/mongo";

export type PeopleResult = { ok: true } | { ok: false; error: string };

const objectId = z.string().regex(/^[a-f0-9]{24}$/, "شناسه نامعتبر است");
const roleSchema = z.object({ id: objectId, role: z.enum(["user", "admin"]) });
const readSchema = z.object({ id: objectId, read: z.boolean() });

// Changes an account's role. Admins cannot change their own role, so the site always keeps an admin.
export async function setUserRole(input: unknown): Promise<PeopleResult> {
  const me = await requireAdmin();
  const parsed = roleSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "درخواست نامعتبر است." };
  if (parsed.data.id === me.id) return { ok: false, error: "نقش حساب خودتان قابل تغییر نیست." };
  await connectDB();
  const res = await mongoose.connection.db!
    .collection("users")
    .updateOne({ _id: new mongoose.Types.ObjectId(parsed.data.id) }, { $set: { role: parsed.data.role } });
  if (res.matchedCount === 0) return { ok: false, error: "کاربر یافت نشد." };
  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return { ok: true };
}

// Marks a contact message as read or unread.
export async function setMessageRead(input: unknown): Promise<PeopleResult> {
  await requireAdmin();
  const parsed = readSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "درخواست نامعتبر است." };
  await connectDB();
  const res = await mongoose.connection.db!
    .collection("contact_messages")
    .updateOne({ _id: new mongoose.Types.ObjectId(parsed.data.id) }, { $set: { read: parsed.data.read } });
  if (res.matchedCount === 0) return { ok: false, error: "پیام یافت نشد." };
  revalidatePath("/admin/messages");
  revalidatePath("/admin/reports");
  return { ok: true };
}
