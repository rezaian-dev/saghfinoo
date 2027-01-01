import type { Metadata } from "next";
import Link from "next/link";
import { connectDB } from "@/lib/db/mongo";
import { Ticket } from "@/lib/db/user-models";
import { requireAdmin } from "@/lib/admin/guard";
import { formatPersianDate, toPersianDigits } from "@/lib/format";
import { TICKET_CATEGORIES, TICKET_STATUSES, TICKET_STATUS_LABELS, type TicketStatus } from "@/lib/user/alert-constants";
import TicketStatusBadge from "@/components/features/tickets/ticket-status-badge";
import { pageNumber } from "@/lib/admin/search";
import AdminPager from "@/components/features/admin/admin-pager";

export const metadata: Metadata = { title: "تیکت‌های پشتیبانی | پنل مدیریت سقفینو" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;
type SearchParams = Promise<{ status?: string; page?: string }>;

// Support inbox: newest activity first, filterable by status.
export default async function AdminTicketsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = TICKET_STATUSES.find((s) => s === sp.status);
  const page = pageNumber(sp.page);

  await connectDB();
  const filter = status ? { status } : {};
  const [rows, total] = await Promise.all([
    Ticket.find(filter, { subject: 1, category: 1, status: 1, updatedAt: 1, userId: 1 })
      .sort({ updatedAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    Ticket.countDocuments(filter),
  ]);
  const items = rows as unknown as { _id: { toString(): string }; subject: string; category: keyof typeof TICKET_CATEGORIES; status: TicketStatus; updatedAt: Date }[];

  return (
    <div className="grid gap-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-12">تیکت‌های پشتیبانی</h1>
        <nav aria-label="فیلتر وضعیت" className="flex flex-wrap gap-2">
          {[{ v: "" }, ...TICKET_STATUSES.map((s) => ({ v: s }))].map((f) => {
            const active = (status ?? "") === f.v;
            return (
              <Link
                key={f.v || "all"}
                href={f.v ? `/admin/tickets?status=${f.v}` : "/admin/tickets"}
                aria-current={active ? "page" : undefined}
                className={`rounded-full border px-3 py-1 text-xs transition-colors ${active ? "border-primary bg-primary text-white" : "border-gray-4 bg-white text-gray-11 hover:border-primary"}`}
              >
                {f.v ? TICKET_STATUS_LABELS[f.v as TicketStatus] : "همه"}
              </Link>
            );
          })}
        </nav>
      </header>
      <p className="text-sm text-gray-8">{toPersianDigits(total)} تیکت</p>
      <ul className="grid gap-2">
        {items.map((t) => (
          <li key={t._id.toString()}>
            <Link href={`/admin/tickets/${t._id.toString()}`} className="flex items-center gap-4 rounded-xl border border-gray-4 bg-white p-4 transition-colors hover:border-primary">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <TicketStatusBadge status={t.status} />
                  <span className="text-xs text-gray-8">{TICKET_CATEGORIES[t.category]}</span>
                </div>
                <p className="truncate font-bold text-gray-12">{t.subject}</p>
              </div>
              <time dateTime={t.updatedAt.toISOString()} className="shrink-0 text-xs text-gray-8">{toPersianDigits(formatPersianDate(t.updatedAt))}</time>
            </Link>
          </li>
        ))}
      </ul>
      <AdminPager basePath="/admin/tickets" params={{ status }} page={page} pages={Math.max(1, Math.ceil(total / PAGE_SIZE))} />
    </div>
  );
}
