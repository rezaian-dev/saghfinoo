"use server";

// Saved (bookmarked) listings per user. Each action checks the session first.
import { connectDB } from "@/lib/db/mongo";
import { getCurrentUser } from "@/lib/user/session";
import mongoose from "mongoose";

export type SaveResult = { ok: true; saved: boolean } | { ok: false; error: string };

const collection = () => mongoose.connection.db!.collection("saved_listings");

// Adds or removes one listing from the signed-in user's saved list.
export async function toggleSavedListing(listingId: number): Promise<SaveResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "برای ذخیره آگهی ابتدا وارد شوید" };
  if (!Number.isInteger(listingId) || listingId <= 0) return { ok: false, error: "شناسه آگهی نامعتبر است" };
  await connectDB();
  const filter = { userId: user.id, listingId };
  const removed = await collection().deleteOne(filter);
  if (removed.deletedCount > 0) return { ok: true, saved: false };
  await collection().insertOne({ ...filter, createdAt: new Date() });
  return { ok: true, saved: true };
}

// Whether the signed-in user saved this listing (false for guests). Read on the client after mount.
export async function isListingSaved(listingId: number): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user || !Number.isInteger(listingId)) return false;
  await connectDB();
  return (await collection().countDocuments({ userId: user.id, listingId }, { limit: 1 })) > 0;
}

// Listing ids the user has saved, most recent first.
export async function savedListingIds(userId: string): Promise<number[]> {
  await connectDB();
  const rows = await collection().find({ userId }, { projection: { listingId: 1 } }).sort({ createdAt: -1 }).toArray();
  return rows.map((r) => r.listingId as number);
}
