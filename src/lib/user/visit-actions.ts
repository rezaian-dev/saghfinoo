"use server";

// Visit requests: a buyer asks to visit a listing on a day and slot; the owner accepts or declines.
import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import { connectDB } from "@/lib/db/mongo";
import { Listing } from "@/lib/db/models";
import { VisitRequest } from "@/lib/db/user-models";
import { VISIT_SLOTS, type VisitSlot } from "@/lib/user/alert-constants";
import { visitRequestSchema } from "@/lib/user/alert-schemas";
import { notifyUser } from "@/lib/user/notifications";
import { isVisitDayAllowed } from "@/lib/user/visit-dates";
import { getCurrentUser } from "@/lib/user/session";

export type VisitResult = { ok: true } | { ok: false; error: string };

const toObjectId = (id: string) => (/^[a-f\d]{24}$/i.test(id) ? new ObjectId(id) : null);
const DUPLICATE_KEY = 11000;

export async function createVisitRequest(input: unknown): Promise<VisitResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "برای درخواست بازدید ابتدا وارد شوید" };
  const parsed = visitRequestSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const v = parsed.data;
  if (!isVisitDayAllowed(v.date)) return { ok: false, error: "روز بازدید باید در ۷ روز آینده باشد" };

  await connectDB();
  const listing = (await Listing.findOne({ id: v.listingId }, { _id: 0, ownerId: 1, labelCity: 1, size: 1 }).lean()) as
    | { ownerId?: string; labelCity: string; size: number }
    | null;
  if (!listing?.ownerId) return { ok: false, error: "این آگهی امکان بازدید ندارد" };
  if (listing.ownerId === user.id) return { ok: false, error: "این آگهی متعلق به شماست" };

  try {
    await VisitRequest.create({
      listingId: v.listingId,
      ownerId: listing.ownerId,
      buyerId: user.id,
      date: v.date,
      slot: v.slot,
      note: v.note?.trim() ?? "",
      status: "pending",
      createdAt: new Date(),
    });
  } catch (err) {
    if ((err as { code?: number }).code === DUPLICATE_KEY) return { ok: false, error: "برای این روز و بازه، درخواست باز دارید" };
    throw err;
  }

  await notifyUser(listing.ownerId, {
    kind: "visit_requested",
    title: `درخواست بازدید برای ${listing.size} متر در ${listing.labelCity}`,
    body: `${VISIT_SLOTS[v.slot as VisitSlot]} · ${v.date}`,
    href: "/profile/visits",
  });
  revalidatePath("/profile/visits");
  return { ok: true };
}

// Owner decision on a pending request.
export async function respondToVisit(id: string, decision: "accepted" | "declined"): Promise<VisitResult> {
  const user = await getCurrentUser();
  const oid = toObjectId(id);
  if (!user || !oid) return { ok: false, error: "درخواست پیدا نشد" };
  await connectDB();
  const visit = await VisitRequest.findOneAndUpdate({ _id: oid, ownerId: user.id, status: "pending" }, { $set: { status: decision } }).lean();
  if (!visit) return { ok: false, error: "این درخواست دیگر در انتظار نیست" };

  await notifyUser(visit.buyerId, {
    kind: decision === "accepted" ? "visit_accepted" : "visit_declined",
    title: decision === "accepted" ? "درخواست بازدید شما تأیید شد" : "درخواست بازدید شما رد شد",
    body: `${visit.date} · ${VISIT_SLOTS[visit.slot as VisitSlot]}`,
    href: "/profile/visits",
  });
  revalidatePath("/profile/visits");
  return { ok: true };
}

// Buyer withdraws a pending request.
export async function cancelVisit(id: string): Promise<VisitResult> {
  const user = await getCurrentUser();
  const oid = toObjectId(id);
  if (!user || !oid) return { ok: false, error: "درخواست پیدا نشد" };
  await connectDB();
  const visit = await VisitRequest.findOneAndUpdate({ _id: oid, buyerId: user.id, status: "pending" }, { $set: { status: "cancelled" } }).lean();
  if (!visit) return { ok: false, error: "این درخواست دیگر قابل لغو نیست" };

  await notifyUser(visit.ownerId, {
    kind: "visit_cancelled",
    title: "یک درخواست بازدید لغو شد",
    body: `${visit.date} · ${VISIT_SLOTS[visit.slot as VisitSlot]}`,
    href: "/profile/visits",
  });
  revalidatePath("/profile/visits");
  return { ok: true };
}
