"use server";

// Contact form: validates the message and stores it for the team.
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongo";
import { contactSchema } from "@/lib/contact/schema";

export type ContactResult = { ok: true } | { ok: false; error: string };

export async function sendContactMessage(input: unknown): Promise<ContactResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  await connectDB();
  await mongoose.connection.db!.collection("contact_messages").insertOne({ ...parsed.data, createdAt: new Date(), read: false });
  return { ok: true };
}
