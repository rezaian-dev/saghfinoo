"use server";

// Buyer <-> owner conversations about one listing. Every action checks the session and participation.
import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongo";
import { Listing } from "@/lib/db/models";
import { getCurrentUser } from "@/lib/user/session";
import { messageSchema } from "./schema";

export type ChatResult = { ok: true; id: string } | { ok: false; error: string };

const conversations = () => mongoose.connection.db!.collection("conversations");
const messages = () => mongoose.connection.db!.collection("messages");

const toObjectId = (id: string) => (/^[a-f\d]{24}$/i.test(id) ? new ObjectId(id) : null);

// Opens (or reuses) the conversation between the signed-in buyer and the listing owner.
export async function startConversation(listingId: number): Promise<ChatResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "برای پیام دادن ابتدا وارد شوید" };
  if (!Number.isInteger(listingId) || listingId <= 0) return { ok: false, error: "آگهی نامعتبر است" };
  await connectDB();
  const listing = (await Listing.findOne({ id: listingId }, { _id: 0, ownerId: 1 }).lean()) as { ownerId?: string } | null;
  if (!listing?.ownerId) return { ok: false, error: "این آگهی امکان پیام ندارد" };
  if (listing.ownerId === user.id) return { ok: false, error: "این آگهی متعلق به شماست" };

  const key = { listingId, buyerId: user.id };
  await conversations().updateOne(
    key,
    { $setOnInsert: { ...key, sellerId: listing.ownerId, createdAt: new Date() }, $set: { updatedAt: new Date() } },
    { upsert: true },
  );
  const doc = await conversations().findOne(key, { projection: { _id: 1 } });
  return { ok: true, id: String(doc!._id) };
}

// Sends one message. Only the two participants may write.
export async function sendMessage(conversationId: string, input: unknown): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "برای ارسال پیام ابتدا وارد شوید" };
  const oid = toObjectId(conversationId);
  const parsed = messageSchema.safeParse(input);
  if (!oid || !parsed.success) return { ok: false, error: parsed.success ? "گفتگو نامعتبر است" : parsed.error.issues[0].message };
  await connectDB();
  const conv = await conversations().findOne({ _id: oid });
  if (!conv || (conv.buyerId !== user.id && conv.sellerId !== user.id)) return { ok: false, error: "دسترسی به این گفتگو ندارید" };
  const now = new Date();
  await messages().insertOne({ conversationId: oid, senderId: user.id, text: parsed.data.text, createdAt: now });
  await conversations().updateOne({ _id: oid }, { $set: { updatedAt: now } });
  revalidatePath("/profile/messages");
  return { ok: true };
}
