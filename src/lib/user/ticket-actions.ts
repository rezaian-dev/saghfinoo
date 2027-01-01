"use server";

// Support tickets: users open tickets and reply; admins reply and change status. All checks run on the server.
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db/mongo";
import { Ticket } from "@/lib/db/user-models";
import { toObjectId } from "@/lib/db/object-id";
import { requireAdmin } from "@/lib/admin/guard";
import { getCurrentUser } from "@/lib/user/session";
import { notifyUser } from "@/lib/user/notifications";
import { ticketCreateSchema, ticketReplySchema, ticketStatusSchema } from "@/lib/user/alert-schemas";
import type { TicketStatus } from "@/lib/user/alert-constants";

type Result = { ok: true; id?: string } | { ok: false; error: string };

export async function createTicket(input: unknown): Promise<Result> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "برای ثبت تیکت ابتدا وارد شوید" };
  const parsed = ticketCreateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const { subject, category, body } = parsed.data;

  await connectDB();
  const now = new Date();
  const ticket = await Ticket.create({
    userId: user.id,
    subject,
    category,
    status: "open",
    messages: [{ authorId: user.id, authorRole: "user", body, createdAt: now }],
    createdAt: now,
    updatedAt: now,
  });
  revalidatePath("/profile/tickets");
  return { ok: true, id: ticket._id.toString() };
}

export async function replyToTicket(input: unknown): Promise<Result> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "برای پاسخ ابتدا وارد شوید" };
  const parsed = ticketReplySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const oid = toObjectId(parsed.data.ticketId);
  if (!oid) return { ok: false, error: "تیکت پیدا نشد" };
  await connectDB();
  const ticket = await Ticket.findOne({ _id: oid, userId: user.id }, { status: 1 }).lean();
  if (!ticket) return { ok: false, error: "تیکت پیدا نشد" };
  if (ticket.status === "closed") return { ok: false, error: "این تیکت بسته شده است" };

  await Ticket.updateOne(
    { _id: ticket._id },
    {
      $push: { messages: { authorId: user.id, authorRole: "user", body: parsed.data.body, createdAt: new Date() } },
      $set: { status: "open", updatedAt: new Date() },
    },
  );
  revalidatePath(`/profile/tickets/${ticket._id}`);
  revalidatePath("/profile/tickets");
  revalidatePath("/admin/tickets");
  return { ok: true };
}

export async function adminReplyToTicket(input: unknown): Promise<Result> {
  const admin = await requireAdmin();
  const parsed = ticketReplySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const oid = toObjectId(parsed.data.ticketId);
  if (!oid) return { ok: false, error: "تیکت پیدا نشد" };
  await connectDB();
  const ticket = await Ticket.findById(oid, { userId: 1, subject: 1 }).lean();
  if (!ticket) return { ok: false, error: "تیکت پیدا نشد" };

  const now = new Date();
  await Ticket.updateOne(
    { _id: ticket._id },
    {
      $push: { messages: { authorId: admin.id, authorRole: "admin", body: parsed.data.body, createdAt: now } },
      $set: { status: "answered", updatedAt: now },
    },
  );
  await notifyUser(ticket.userId, {
    kind: "ticket_reply",
    title: `پاسخ به تیکت: ${ticket.subject}`,
    href: `/profile/tickets/${ticket._id}`,
  });
  revalidatePath("/admin/tickets");
  revalidatePath(`/profile/tickets/${ticket._id}`);
  return { ok: true };
}

export async function setTicketStatus(input: unknown): Promise<Result> {
  await requireAdmin();
  const parsed = ticketStatusSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const oid = toObjectId(parsed.data.ticketId);
  if (!oid) return { ok: false, error: "تیکت پیدا نشد" };
  await connectDB();
  const status: TicketStatus = parsed.data.status;
  const res = await Ticket.updateOne({ _id: oid }, { $set: { status, updatedAt: new Date() } });
  if (res.matchedCount === 0) return { ok: false, error: "تیکت پیدا نشد" };
  revalidatePath("/admin/tickets");
  return { ok: true };
}
