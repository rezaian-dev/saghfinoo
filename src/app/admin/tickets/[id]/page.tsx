import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { connectDB } from "@/lib/db/mongo";
import { Ticket } from "@/lib/db/user-models";
import { toObjectId } from "@/lib/db/object-id";
import { requireAdmin } from "@/lib/admin/guard";
import { TICKET_CATEGORIES, type TicketStatus } from "@/lib/user/alert-constants";
import TicketStatusBadge from "@/components/features/tickets/ticket-status-badge";
import TicketThread from "@/components/features/tickets/ticket-thread";
import AdminTicketReplyForm from "@/components/features/admin/admin-ticket-reply-form";
import TicketStatusSelect from "@/components/features/admin/ticket-status-select";

export const metadata: Metadata = { title: "تیکت | پنل مدیریت سقفینو" };
export const dynamic = "force-dynamic";

type Doc = {
  _id: { toString(): string }; subject: string; category: keyof typeof TICKET_CATEGORIES; status: TicketStatus; userId: string;
  messages: { authorRole: "user" | "admin"; body: string; createdAt: Date }[];
};

// Staff view of one ticket: the full thread, a reply box and a status control.
export default async function AdminTicketPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const oid = toObjectId(id);
  if (!oid) notFound();
  await connectDB();
  const t = (await Ticket.findById(oid).lean()) as unknown as Doc | null;
  if (!t) notFound();

  const messages = t.messages.map((m, i) => ({ id: String(i), authorRole: m.authorRole, body: m.body, createdAt: m.createdAt.toISOString() }));
  const ticketId = t._id.toString();

  return (
    <div className="grid max-w-3xl gap-6">
      <Link href="/admin/tickets" className="inline-flex w-fit items-center gap-1 text-sm text-gray-8 hover:text-primary">
        <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />بازگشت به تیکت‌ها
      </Link>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <TicketStatusBadge status={t.status} />
            <span className="text-xs text-gray-8">{TICKET_CATEGORIES[t.category]}</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-12">{t.subject}</h1>
        </div>
        <div className="w-44">
          <TicketStatusSelect ticketId={ticketId} status={t.status} />
        </div>
      </header>
      <TicketThread messages={messages} viewer="admin" />
      {t.status === "closed" ? null : <AdminTicketReplyForm ticketId={ticketId} />}
    </div>
  );
}
