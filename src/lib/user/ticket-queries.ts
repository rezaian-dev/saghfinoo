// Read-only ticket queries for server components. Plain objects only, so they can be passed to client components.
import { connectDB } from "@/lib/db/mongo";
import { Ticket } from "@/lib/db/user-models";
import { toObjectId } from "@/lib/db/object-id";
import type { TicketCategory, TicketStatus } from "@/lib/user/alert-constants";

export type TicketSummary = {
  id: string; subject: string; category: TicketCategory; status: TicketStatus; updatedAt: string; messageCount: number;
};
export type TicketDetail = TicketSummary & {
  messages: { id: string; authorRole: "user" | "admin"; body: string; createdAt: string }[];
};

type Lean = {
  _id: { toString(): string }; subject: string; category: TicketCategory; status: TicketStatus; updatedAt: Date;
  messages: { authorRole: "user" | "admin"; body: string; createdAt: Date }[];
};

const summarize = (t: Lean): TicketSummary => ({
  id: t._id.toString(),
  subject: t.subject,
  category: t.category,
  status: t.status,
  updatedAt: t.updatedAt.toISOString(),
  messageCount: t.messages.length,
});

export async function listTickets(userId: string): Promise<TicketSummary[]> {
  await connectDB();
  const rows = (await Ticket.find({ userId }, { messages: 1, subject: 1, category: 1, status: 1, updatedAt: 1 })
    .sort({ updatedAt: -1 })
    .limit(100)
    .lean()) as unknown as Lean[];
  return rows.map(summarize);
}

export async function getTicket(userId: string, id: string): Promise<TicketDetail | null> {
  const oid = toObjectId(id);
  if (!oid) return null;
  await connectDB();
  const t = (await Ticket.findOne({ _id: oid, userId }).lean()) as unknown as Lean | null;
  if (!t) return null;
  return {
    ...summarize(t),
    messages: t.messages.map((m, i) => ({ id: String(i), authorRole: m.authorRole, body: m.body, createdAt: m.createdAt.toISOString() })),
  };
}
