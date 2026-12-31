import type { Metadata } from "next";
import mongoose from "mongoose";
import { Search } from "lucide-react";
import SelectField from "@/components/features/shared/select-field";
import AdminPager from "@/components/features/admin/admin-pager";
import MessageReadToggle from "@/components/features/admin/message-read-toggle";
import { pageNumber, searchPattern } from "@/lib/admin/search";
import { connectDB } from "@/lib/db/mongo";
import { formatPersianDate, toPersianDigits } from "@/lib/format";

export const metadata: Metadata = { title: "پیام‌های تماس | پنل مدیریت سقفینو" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;
type SearchParams = Promise<{ q?: string; status?: string; page?: string }>;

// Contact messages, including those sent from office pages (with the office name).
export default async function AdminMessagesPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const status = sp.status === "unread" || sp.status === "read" ? sp.status : "";
  const page = pageNumber(sp.page);

  await connectDB();
  const filter: Record<string, unknown> = {};
  const pattern = searchPattern(q);
  if (pattern) filter.$or = [{ name: pattern }, { phone: pattern }, { message: pattern }, { officeName: pattern }];
  if (status === "unread") filter.read = { $ne: true };
  if (status === "read") filter.read = true;

  const messages = mongoose.connection.db!.collection("contact_messages");
  const [items, total, unread] = await Promise.all([
    messages.find(filter).sort({ createdAt: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).toArray(),
    messages.countDocuments(filter),
    messages.countDocuments({ read: { $ne: true } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-12">پیام‌های تماس</h1>
          <p className="mt-1 text-sm text-gray-8">{toPersianDigits(unread)} پیام خوانده‌نشده · {toPersianDigits(total)} پیام در این فهرست</p>
        </div>
      </div>

      <form role="search" className="grid gap-3 rounded-xl border border-gray-4 bg-white p-3 shadow-border sm:grid-cols-[1fr_200px_auto] md:p-4">
        <label className="flex h-11 items-center gap-2 rounded-lg border border-gray-5 px-3 focus-within:border-primary">
          <Search className="size-4 shrink-0 text-gray-8" aria-hidden />
          <span className="sr-only">جستجوی پیام</span>
          <input name="q" defaultValue={q} placeholder="نام، موبایل، متن یا دفتر" className="w-full min-w-0 bg-transparent text-sm text-gray-12 outline-none placeholder:text-gray-7" />
        </label>
        <SelectField name="status" defaultValue={status} aria-label="وضعیت پیام" options={[{ value: "", label: "همه پیام‌ها" }, { value: "unread", label: "خوانده‌نشده" }, { value: "read", label: "خوانده‌شده" }]} />
        <button type="submit" className="h-11 rounded-lg bg-primary px-5 text-sm font-medium text-white">اعمال</button>
      </form>

      {items.length === 0 ? (
        <p className="rounded-xl border border-gray-4 bg-white p-8 text-center text-sm text-gray-8">پیامی با این مشخصات وجود ندارد.</p>
      ) : (
        <ul className="grid gap-4">
          {items.map((m) => {
            const id = String(m._id);
            const read = m.read === true;
            return (
              <li key={id} className={`space-y-3 rounded-xl border bg-white p-4 shadow-border sm:p-5 ${read ? "border-gray-4" : "border-primary/40"}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {!read && <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-white">جدید</span>}
                    <p className="font-bold text-gray-12">{String(m.name ?? "")}</p>
                    {m.officeName ? <span className="rounded-full bg-tint-1 px-2.5 py-0.5 text-xs text-primary">{String(m.officeName)}</span> : null}
                  </div>
                  <time className="text-xs text-gray-8" dateTime={new Date(m.createdAt as Date).toISOString()}>{formatPersianDate(m.createdAt as Date)}</time>
                </div>
                <p className="whitespace-pre-line text-sm leading-7 text-gray-12">{String(m.message ?? "")}</p>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-4 pt-3">
                  <a href={`tel:${String(m.phone ?? "")}`} dir="ltr" className="text-sm font-medium text-gray-12 hover:text-primary">{toPersianDigits(String(m.phone ?? ""))}</a>
                  <MessageReadToggle id={id} read={read} />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <AdminPager basePath="/admin/messages" params={{ q, status }} page={page} pages={pages} />
    </section>
  );
}
