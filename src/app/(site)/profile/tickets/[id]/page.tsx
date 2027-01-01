import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import TicketReplyForm from "@/components/features/tickets/ticket-reply-form";
import TicketStatusBadge from "@/components/features/tickets/ticket-status-badge";
import TicketThread from "@/components/features/tickets/ticket-thread";
import { TICKET_CATEGORIES } from "@/lib/user/alert-constants";
import { getTicket } from "@/lib/user/ticket-queries";
import { getCurrentUser } from "@/lib/user/session";

export const metadata: Metadata = { title: "تیکت | سقفینو", robots: { index: false, follow: false } };

// One ticket thread. Only the owner can open it; closed tickets are read-only.
export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) notFound();
  const ticket = await getTicket(user.id, id);
  if (!ticket) notFound();

  return (
    <main className="container grid max-w-3xl gap-6 pb-16 pt-23.25">
      <Link href="/profile/tickets" className="inline-flex w-fit items-center gap-1 text-sm text-gray-8 hover:text-primary">
        <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />بازگشت به تیکت‌ها
      </Link>
      <header className="grid gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <TicketStatusBadge status={ticket.status} />
          <span className="text-xs text-gray-8">{TICKET_CATEGORIES[ticket.category]}</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-12">{ticket.subject}</h1>
      </header>
      <TicketThread messages={ticket.messages} viewer="user" />
      {ticket.status === "closed" ? (
        <p className="rounded-xl bg-gray-2 p-4 text-center text-sm text-gray-8">این تیکت بسته شده است.</p>
      ) : (
        <TicketReplyForm ticketId={ticket.id} />
      )}
    </main>
  );
}
