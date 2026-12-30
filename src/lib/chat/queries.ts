// Read side of chat for server pages and the stream route. Server only; every read checks participation.
import { ObjectId } from "mongodb";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongo";
import { Listing } from "@/lib/db/models";
import { listingTitle } from "@/lib/listing/labels";

export type ChatMessage = { id: string; senderId: string; text: string; createdAt: string };
export type ConversationSummary = { id: string; listingId: number; listingTitle: string; role: "buyer" | "seller"; updatedAt: string };

const conversations = () => mongoose.connection.db!.collection("conversations");
const messages = () => mongoose.connection.db!.collection("messages");

export const toObjectId = (id: string) => (/^[a-f\d]{24}$/i.test(id) ? new ObjectId(id) : null);

// The user's conversations, most recently active first, with the listing title.
export async function listConversations(userId: string): Promise<ConversationSummary[]> {
  await connectDB();
  const rows = await conversations()
    .find({ $or: [{ buyerId: userId }, { sellerId: userId }] })
    .sort({ updatedAt: -1 })
    .limit(100)
    .toArray();
  const listingIds = [...new Set(rows.map((r) => r.listingId as number))];
  const listings = (await Listing.find({ id: { $in: listingIds } }, { _id: 0, id: 1, labelCity: 1, propertyType: 1, size: 1 }).lean()) as unknown as { id: number; labelCity: string; propertyType: string; size: number }[];
  const byId = new Map(listings.map((l) => [l.id, l]));
  return rows.map((r) => {
    const l = byId.get(r.listingId as number);
    return {
      id: String(r._id),
      listingId: r.listingId as number,
      listingTitle: listingTitle(l ?? {}, r.listingId as number),
      role: r.buyerId === userId ? "buyer" : "seller",
      updatedAt: (r.updatedAt as Date).toISOString(),
    };
  });
}

// One conversation if the user takes part in it, otherwise null.
export async function getConversationFor(conversationId: string, userId: string) {
  const oid = toObjectId(conversationId);
  if (!oid) return null;
  await connectDB();
  const conv = await conversations().findOne({ _id: oid });
  if (!conv || (conv.buyerId !== userId && conv.sellerId !== userId)) return null;
  return { id: conversationId, role: conv.buyerId === userId ? ("buyer" as const) : ("seller" as const), listingId: conv.listingId as number };
}

// Messages after a timestamp (or the latest ones when no timestamp is given), oldest first.
export async function readMessages(conversationId: string, after?: Date, limit = 200): Promise<ChatMessage[]> {
  const oid = toObjectId(conversationId);
  if (!oid) return [];
  const filter: Record<string, unknown> = { conversationId: oid };
  if (after) filter.createdAt = { $gt: after };
  const rows = await messages().find(filter).sort({ createdAt: after ? 1 : -1 }).limit(limit).toArray();
  const ordered = after ? rows : rows.reverse();
  return ordered.map((m) => ({ id: String(m._id), senderId: m.senderId as string, text: m.text as string, createdAt: (m.createdAt as Date).toISOString() }));
}
