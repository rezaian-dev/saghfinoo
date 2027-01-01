"use server";

// Admin action for listing moderation: hide a listing from the public site, or show it again.
// Hidden listings are excluded by PUBLIC_LISTING in every public query and return 404 on detail pages.
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { revalidatePublicSite } from "@/lib/cache/revalidate";
import { requireAdmin } from "@/lib/admin/guard";
import { connectDB } from "@/lib/db/mongo";
import { Listing } from "@/lib/db/models";

export type ModerationResult = { ok: true } | { ok: false; error: string };

const schema = z.object({ id: z.number().int().positive(), status: z.enum(["approved", "hidden"]) });

export async function setListingModeration(input: unknown): Promise<ModerationResult> {
  await requireAdmin();
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "درخواست نامعتبر است." };
  await connectDB();
  const res = await Listing.updateOne({ id: parsed.data.id }, { $set: { moderation: parsed.data.status } });
  if (res.matchedCount === 0) return { ok: false, error: "آگهی یافت نشد." };
  revalidatePath("/admin/moderation");
  revalidatePublicSite();
  return { ok: true };
}
