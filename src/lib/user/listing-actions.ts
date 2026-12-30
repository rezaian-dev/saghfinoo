"use server";

// Ad registration: the signed-in user creates a listing they own (shown in "آگهی‌های من").
import { revalidatePath } from "next/cache";
import { ADMIN_MODELS, nextId } from "@/lib/db/admin-queries";
import { connectDB } from "@/lib/db/mongo";
import { getSiteContent } from "@/lib/db/site-content";
import { notifyMatchingSearches } from "@/lib/user/notifications";
import { listingSchema } from "@/lib/user/listing-schema";
import { getCurrentUser } from "@/lib/user/session";

export type RegisterResult = { ok: true; id: number } | { ok: false; error: string };

export async function createUserListing(input: unknown): Promise<RegisterResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "برای ثبت آگهی ابتدا وارد شوید" };
  const parsed = listingSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const v = parsed.data;

  const cities = await getSiteContent("cities");
  const city = cities.find((c) => c.slug === v.city);
  if (!city) return { ok: false, error: "شهر انتخاب‌شده معتبر نیست" };

  await connectDB();
  const id = await nextId(ADMIN_MODELS.listings);
  const price = v.transactionType === "buy" ? { price: v.amount } : { rent: v.amount };
  await ADMIN_MODELS.listings.create({
    id,
    isSample: false,
    ownerId: user.id,
    city: city.slug,
    labelCity: city.name,
    transactionType: v.transactionType,
    propertyType: v.propertyType,
    address: v.address,
    shortLocation: v.address,
    size: v.size,
    bedrooms: v.bedrooms,
    description: v.description ?? "",
    ...(v.lat !== undefined && v.lng !== undefined ? { lat: v.lat, lng: v.lng, locationOnMap: [{ id: 1, name: "موقعیت آگهی", coordinates: [v.lat, v.lng] }] } : {}),
    images: [],
    releaseTime: "همین امروز",
    ...price,
  });
  // Alerts are best-effort: a notification failure must not undo the saved ad.
  await notifyMatchingSearches(id).catch((err) => console.error("[alerts] notify failed", err));
  revalidatePath("/buy");
  revalidatePath("/rent");
  revalidatePath("/profile/my-ads");
  return { ok: true, id };
}
