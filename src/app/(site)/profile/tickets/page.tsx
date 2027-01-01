import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, LifeBuoy } from "lucide-react";
import TicketForm from "@/components/features/tickets/ticket-form";
import TicketStatusBadge from "@/components/features/tickets/ticket-status-badge";
import { TICKET_CATEGORIES } from "@/lib/user/alert-constants";
import { listTickets } from "@/lib/user/ticket-queries";
import { getCurrentUser } from "@/lib/user/session";
import { formatPersianDate, toPersianDigits } from "@/lib/format";

export const metadata: Metadata = { title: "پشتیبانی و تیکت‌ها | سقفینو", robots: { index: false, follow: false } };

// Support: my tickets and a form to open a new one.
export default async function TicketsPage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <main className="container flex max-w-xl flex-col gap-4 pb-16 pt-23.25">
        <h1 className="text-2xl font-bold text-gray-12">پشتیبانی</h1>
        <p className="text-gray-8">برای ثبت و پیگیری تیکت ابتدا وارد سقفینو شوید.</p>
        <Link href="/login?next=/profile/tickets" className="inline-flex h-11 w-fit items-center rounded-lg bg-primary px-6 text-sm font-bold text-white">ورود</Link>
      </main>
    );
  }
  const tickets = await listTickets(user.id);

  return (
    <main className="container grid max-w-5xl gap-6 pb-16 pt-23.25 lg:grid-cols-[1fr_22rem]">
      <section className="grid content-start gap-4">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-12"><LifeBuoy className="size-6 text-primary" aria-hidden />پشتیبانی و تیکت‌ها</h1>
        {tickets.length === 0 ? (
          <p className="rounded-xl bg-gray-2 p-6 text-center text-gray-8">هنوز تیکتی ثبت نکرده‌اید.</p>
        ) : (
          <ul className="grid gap-3">
            {tickets.map((t) => (
              <li key={t.id}>
                <Link href={`/profile/tickets/${t.id}`} className="group flex items-center gap-4 rounded-xl border border-gray-4 bg-white p-4 shadow-border transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-primary">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <TicketStatusBadge status={t.status} />
                      <span className="text-xs text-gray-8">{TICKET_CATEGORIES[t.category]}</span>
                    </div>
                    <p className="truncate font-bold text-gray-12">{t.subject}</p>
                    <p className="text-xs text-gray-8">
                      {toPersianDigits(t.messageCount)} پیام · آخرین به‌روزرسانی {toPersianDigits(formatPersianDate(t.updatedAt))}
                    </p>
                  </div>
                  <ChevronLeft className="size-5 shrink-0 text-gray-8 transition-transform duration-200 group-hover:-translate-x-1 group-hover:text-primary rtl:rotate-180" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <TicketForm />
      </aside>
    </main>
  );
}
