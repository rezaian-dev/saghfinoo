"use server";

// Saved searches and notifications for the signed-in user. Every write is scoped to the current user.
import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import { connectDB } from "@/lib/db/mongo";
import { SavedSearch, Notification } from "@/lib/db/user-models";
import { getSiteContent } from "@/lib/db/site-content";
import { TRANSACTION_LABELS, PROPERTY_LABELS } from "@/lib/listing/labels";
import { MAX_SAVED_SEARCHES } from "@/lib/user/alert-constants";
import { savedSearchSchema } from "@/lib/user/alert-schemas";
import { getCurrentUser } from "@/lib/user/session";

export type ActionResult = { ok: true } | { ok: false; error: string };

const toObjectId = (id: string) => (/^[a-f\d]{24}$/i.test(id) ? new ObjectId(id) : null);

// Saves the current buy/rent search with a city and optional property type.
export async function createSavedSearch(input: unknown): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "برای ذخیره جستجو ابتدا وارد شوید" };
  const parsed = savedSearchSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const v = parsed.data;

  const cities = await getSiteContent("cities");
  const city = cities.find((c) => c.slug === v.city);
  if (!city) return { ok: false, error: "شهر انتخاب‌شده معتبر نیست" };

  await connectDB();
  const count = await SavedSearch.countDocuments({ userId: user.id });
  if (count >= MAX_SAVED_SEARCHES) return { ok: false, error: `حداکثر ${MAX_SAVED_SEARCHES} جستجوی ذخیره‌شده دارید` };

  const duplicate = await SavedSearch.exists({ userId: user.id, transactionType: v.transactionType, city: v.city, propertyType: v.propertyType ?? null });
  if (duplicate) return { ok: true };

  const typeLabel = v.propertyType ? PROPERTY_LABELS[v.propertyType] : "همه ملک‌ها";
  const label = `${TRANSACTION_LABELS[v.transactionType]} ${typeLabel} در ${city.name}`;
  await SavedSearch.create({ userId: user.id, label, transactionType: v.transactionType, city: v.city, propertyType: v.propertyType ?? null, createdAt: new Date() });
  revalidatePath("/profile/alerts");
  return { ok: true };
}

export async function deleteSavedSearch(id: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  const oid = toObjectId(id);
  if (!user || !oid) return { ok: false, error: "جستجو پیدا نشد" };
  await connectDB();
  await SavedSearch.deleteOne({ _id: oid, userId: user.id });
  revalidatePath("/profile/alerts");
  return { ok: true };
}

export async function markAllNotificationsRead(): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "برای مشاهده اعلان‌ها ابتدا وارد شوید" };
  await connectDB();
  await Notification.updateMany({ userId: user.id, readAt: null }, { $set: { readAt: new Date() } });
  revalidatePath("/profile/alerts");
  return { ok: true };
}
