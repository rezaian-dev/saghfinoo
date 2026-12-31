import type { Metadata } from "next";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongo";
import { Listing } from "@/lib/db/models";
import { toPersianDigits } from "@/lib/format";

export const metadata: Metadata = { title: "گزارش‌ها | پنل مدیریت سقفینو" };
export const dynamic = "force-dynamic";

const MONTHS = 6;
const monthKey = (d: Date) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;

// Last six months: new listings, new accounts and contact messages, with the totals above.
export default async function AdminReportsPage() {
  await connectDB();
  const db = mongoose.connection.db!;
  const since = new Date();
  since.setUTCDate(1);
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCMonth(since.getUTCMonth() - (MONTHS - 1));

  const byMonth = (rows: { _id: string; count: number }[]) => new Map(rows.map((r) => [r._id, r.count]));
  const group = [{ $match: { createdAt: { $gte: since } } }, { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, count: { $sum: 1 } } }];

  const [listingRows, userRows, messageRows, totals, admins, unread] = await Promise.all([
    Listing.aggregate(group) as Promise<{ _id: string; count: number }[]>,
    db.collection("users").aggregate(group).toArray() as Promise<{ _id: string; count: number }[]>,
    db.collection("contact_messages").aggregate(group).toArray() as Promise<{ _id: string; count: number }[]>,
    Promise.all([Listing.countDocuments({}), db.collection("users").countDocuments({}), db.collection("contact_messages").countDocuments({})]),
    db.collection("users").countDocuments({ role: "admin" }),
    db.collection("contact_messages").countDocuments({ read: { $ne: true } }),
  ]);

  const listings = byMonth(listingRows);
  const users = byMonth(userRows);
  const messages = byMonth(messageRows);
  const months = Array.from({ length: MONTHS }, (_, i) => {
    const d = new Date(since);
    d.setUTCMonth(since.getUTCMonth() + i);
    return { key: monthKey(d), label: new Intl.DateTimeFormat("fa-IR-u-ca-persian", { month: "long", year: "numeric", timeZone: "Asia/Tehran" }).format(d) };
  });
  const series = [
    { title: "آگهی‌های جدید", data: listings, color: "bg-primary" },
    { title: "حساب‌های جدید", data: users, color: "bg-gray-12" },
    { title: "پیام‌های تماس", data: messages, color: "bg-shade-1" },
  ];

  const [listingTotal, userTotal, messageTotal] = totals;
  const stats = [
    { label: "کل آگهی‌ها", value: listingTotal },
    { label: "کل حساب‌ها", value: userTotal },
    { label: "مدیران", value: admins },
    { label: "پیام خوانده‌نشده", value: unread },
    { label: "کل پیام‌ها", value: messageTotal },
  ];

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-12">گزارش‌ها</h1>
        <p className="mt-1 text-sm text-gray-8">روند ثبت در {toPersianDigits(MONTHS)} ماه اخیر</p>
      </div>

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-gray-4 bg-white p-4 shadow-border">
            <dt className="text-xs text-gray-8">{s.label}</dt>
            <dd className="mt-1 text-2xl font-extrabold tabular-nums text-gray-12">{toPersianDigits(s.value)}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-5 xl:grid-cols-3">
        {series.map((s) => {
          const max = Math.max(1, ...months.map((m) => s.data.get(m.key) ?? 0));
          return (
            <div key={s.title} className="rounded-xl border border-gray-4 bg-white p-5 shadow-border">
              <h2 className="mb-4 text-base font-bold text-gray-12">{s.title}</h2>
              <ul className="space-y-3">
                {months.map((m) => {
                  const value = s.data.get(m.key) ?? 0;
                  return (
                    <li key={m.key} className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-2 text-sm">
                      <span className="truncate text-gray-8">{m.label}</span>
                      <span className="h-2 overflow-hidden rounded-full bg-gray-3" aria-hidden>
                        <span className={`block h-full rounded-full ${s.color}`} style={{ width: `${(value / max) * 100}%` }} />
                      </span>
                      <span className="text-end font-medium tabular-nums text-gray-12">{toPersianDigits(value)}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
