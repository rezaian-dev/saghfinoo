import type { Metadata } from "next";
import Link from "next/link";
import { Building, Home, Newspaper, ShieldCheck, Users, UserRound } from "lucide-react";
import StatCard from "@/components/features/admin/stat-card";
import { dashboardCounts } from "@/lib/db/admin-queries";

export const metadata: Metadata = { title: "داشبورد مدیریت | سقفینو" };

const QUICK = [
  { href: "/admin/listings", label: "مدیریت آگهی‌ها" },
  { href: "/admin/agents", label: "مدیریت مشاوران" },
  { href: "/admin/realestate-cards", label: "مدیریت دفاتر املاک" },
  { href: "/admin/news", label: "مدیریت اخبار" },
];

// Dashboard: totals per collection, accounts and quick links.
export default async function AdminDashboard() {
  const c = await dashboardCounts();
  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-12">داشبورد</h1>
        <p className="mt-1 text-sm text-gray-8">نمای کلی محتوا و حساب‌های سایت</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="آگهی‌ها" value={c.listings} icon={Home} />
        <StatCard label="مشاوران" value={c.agents} icon={Users} />
        <StatCard label="دفاتر املاک" value={c.cards} icon={Building} />
        <StatCard label="اخبار" value={c.news} icon={Newspaper} />
        <StatCard label="کاربران" value={c.users} icon={UserRound} />
        <StatCard label="مدیران" value={c.admins} icon={ShieldCheck} />
      </div>
      <div className="rounded-xl border border-gray-4 bg-white p-6 shadow-border">
        <h2 className="mb-4 text-lg font-bold text-gray-12">دسترسی سریع</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {QUICK.map((q) => (
            <Link key={q.href} href={q.href} className="flex items-center justify-between rounded-lg border border-gray-4 px-4 py-3 text-sm text-gray-12 transition-colors hover:border-primary hover:text-primary">
              {q.label}
              <span aria-hidden>←</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
