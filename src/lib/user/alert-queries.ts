// Read side of saved searches, notifications and visit requests. Server only.
import { Listing } from "@/lib/db/models";
import { Notification, SavedSearch, VisitRequest } from "@/lib/db/user-models";
import { connectDB } from "@/lib/db/mongo";
import { listingTitle, PROPERTY_LABELS, TRANSACTION_LABELS } from "@/lib/listing/labels";

export type SavedSearchItem = { id: string; label: string; transactionType: string; city: string; propertyType: string | null };
export type NotificationItem = { id: string; kind: string; title: string; body: string; href: string; unread: boolean; createdAt: string };
export type VisitItem = { id: string; status: string; date: string; slot: string; note: string; listingTitle: string; listingId: number; createdAt: string };

export async function listSavedSearches(userId: string): Promise<SavedSearchItem[]> {
  await connectDB();
  const rows = await SavedSearch.find({ userId }).sort({ createdAt: -1 }).lean();
  return rows.map((r) => ({
    id: String(r._id),
    label: r.label,
    transactionType: TRANSACTION_LABELS[r.transactionType] ?? r.transactionType,
    city: r.city,
    propertyType: r.propertyType ? PROPERTY_LABELS[r.propertyType] ?? r.propertyType : null,
  }));
}

export async function listNotifications(userId: string, limit = 50): Promise<{ items: NotificationItem[]; unread: number }> {
  await connectDB();
  const [rows, unread] = await Promise.all([
    Notification.find({ userId }).sort({ createdAt: -1 }).limit(limit).lean(),
    Notification.countDocuments({ userId, readAt: null }),
  ]);
  return {
    unread,
    items: rows.map((r) => ({
      id: String(r._id),
      kind: r.kind,
      title: r.title,
      body: r.body ?? "",
      href: r.href,
      unread: r.readAt === null,
      createdAt: new Date(r.createdAt).toISOString(),
    })),
  };
}

// Visits split by side: requests on my listings (owner) and requests I sent (buyer).
export async function listVisits(userId: string): Promise<{ incoming: VisitItem[]; outgoing: VisitItem[] }> {
  await connectDB();
  const [incomingRows, outgoingRows] = await Promise.all([
    VisitRequest.find({ ownerId: userId }).sort({ date: 1 }).limit(100).lean(),
    VisitRequest.find({ buyerId: userId }).sort({ createdAt: -1 }).limit(100).lean(),
  ]);
  const ids = [...new Set([...incomingRows, ...outgoingRows].map((r) => r.listingId))];
  const listings = (await Listing.find({ id: { $in: ids } }, { _id: 0, id: 1, size: 1, labelCity: 1 }).lean()) as { id: number; size?: number; labelCity?: string }[];
  const byId = new Map(listings.map((l) => [l.id, l]));
  const toItem = (r: (typeof incomingRows)[number]): VisitItem => ({
    id: String(r._id),
    status: r.status,
    date: r.date,
    slot: r.slot,
    note: r.note ?? "",
    listingId: r.listingId,
    listingTitle: listingTitle(byId.get(r.listingId) ?? {}, r.listingId),
    createdAt: new Date(r.createdAt).toISOString(),
  });
  return { incoming: incomingRows.map(toItem), outgoing: outgoingRows.map(toItem) };
}
