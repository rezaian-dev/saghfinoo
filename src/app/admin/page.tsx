import type { Metadata } from "next";
import { dashboardCounts } from "@/lib/db/admin-queries";
import { toPersianDigits } from "@/lib/format";

export const metadata: Metadata = { title: "داشبورد مدیریت | سقفینو" };

const LABELS: Record<keyof Awaited<ReturnType<typeof dashboardCounts>>, string> = {
  listings: "آگهی‌ها",
  agents: "مشاوران",
  cards: "دفاتر املاک",
  news: "اخبار",
  users: "کاربران",
  admins: "مدیران",
};

// Dashboard: totals for each collection and for accounts.
export default async function AdminDashboard() {
  const counts = await dashboardCounts();
  return (
    <section>
      <h1 className="mb-6 text-2xl font-bold text-gray-12">داشبورد</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {(Object.keys(LABELS) as (keyof typeof LABELS)[]).map((key) => (
          <div key={key} className="rounded-xl border border-gray-4 bg-white p-4">
            <p className="text-sm text-gray-8">{LABELS[key]}</p>
            <p className="mt-2 text-2xl font-bold text-gray-12">{toPersianDigits(counts[key])}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
