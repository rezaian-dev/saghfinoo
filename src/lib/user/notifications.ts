// Server-only helpers that write in-app notifications. Not a server action file, so nothing here is exposed to the client.
import { Listing } from "@/lib/db/models";
import { Notification, SavedSearch } from "@/lib/db/user-models";
import { connectDB } from "@/lib/db/mongo";
import { matchesSavedSearch } from "@/lib/user/saved-search-match";
import type { NotificationKind } from "@/lib/user/alert-constants";

export async function notifyUser(userId: string, n: { kind: NotificationKind; title: string; body?: string; href: string }) {
  await Notification.create({ userId, body: "", ...n, readAt: null, createdAt: new Date() });
}

// Called after a new ad is saved: tells every user whose saved search matches it (never the owner).
export async function notifyMatchingSearches(listingId: number) {
  await connectDB();
  const listing = (await Listing.findOne({ id: listingId }, { _id: 0, ownerId: 1, city: 1, transactionType: 1, propertyType: 1, labelCity: 1, size: 1 }).lean()) as
    | { ownerId?: string; city: string; transactionType: string; propertyType: string; labelCity: string; size: number }
    | null;
  if (!listing) return;

  const searches = await SavedSearch.find({ userId: { $ne: listing.ownerId ?? "" }, transactionType: listing.transactionType as "buy" | "rent", city: listing.city }).lean();
  const matched = searches.filter((s) => matchesSavedSearch(s, listing));
  if (matched.length === 0) return;

  const title = `آگهی جدید مطابق جستجوی شما: ${listing.size} متر در ${listing.labelCity}`;
  await Notification.insertMany(
    matched.map((s) => ({
      userId: s.userId,
      kind: "search_match",
      title,
      body: s.label,
      href: `/profile/alerts`,
      readAt: null,
      createdAt: new Date(),
    })),
  );
}
