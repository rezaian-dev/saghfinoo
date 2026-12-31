import type { Metadata } from "next";
import Link from "next/link";
import { Building, Home, Newspaper, ShieldCheck, UserRound, Users } from "lucide-react";
import StatCard from "@/components/features/admin/stat-card";
import { ADMIN_MODELS, dashboardCounts } from "@/lib/db/admin-queries";
import { NEWS_CATEGORIES } from "@/lib/db/news";
import { getSiteContent } from "@/lib/db/site-content";
import { connectDB } from "@/lib/db/mongo";
import { toPersianDigits } from "@/lib/format";

export const metadata: Metadata = { title: "داشبورد مدیریت | سقفینو" };

// Dashboard: totals, the latest additions across collections, and quick links.
export default async function AdminDashboard() {
  const c = await dashboardCounts();
  await connectDB();
  const [recentListings, recentNews, cities] = await Promise.all([
    ADMIN_MODELS.listings.find({}, { id: 1, address: 1, city: 1 }).sort({ id: -1 }).limit(4).lean(),
    ADMIN_MODELS.news.find({}, { id: 1, title: 1, category: 1 }).sort({ id: -1 }).limit(4).lean(),
    getSiteContent("cities"),
  ]);
  const cityName = (slug: string) => cities.find((c) => c.slug === slug)?.name ?? slug;
  const categoryName = (value: string) => NEWS_CATEGORIES.find((c) => c.value === value)?.label ?? "";
  // Listings per city, largest first: the admin sees where the inventory is concentrated.
  const byCity = (await ADMIN_MODELS.listings.aggregate([
    { $group: { _id: "$labelCity", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 6 },
  ])) as { _id: string; count: number }[];
  const topMax = Math.max(1, ...byCity.map((c) => c.count));
  const recent = [
    ...recentListings.map((r) => ({ href: `/admin/listings/${r.id}`, title: String(r.address ?? ""), meta: `آگهی · ${cityName(String(r.city ?? ""))}` })),
    ...recentNews.map((r) => ({ href: `/admin/news/${r.id}`, title: String(r.title ?? ""), meta: `خبر · ${categoryName(String(r.category ?? "")) || "عمومی"}` })),
  ].slice(0, 6);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-12">داشبورد</h1>
        <p className="mt-1 text-sm text-gray-8">نمای کلی محتوا و حساب‌های سایت</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
        <StatCard label="آگهی‌ها" value={c.listings} icon={Home} />
        <StatCard label="مشاوران" value={c.agents} icon={Users} />
        <StatCard label="دفاتر املاک" value={c.cards} icon={Building} />
        <StatCard label="اخبار" value={c.news} icon={Newspaper} />
        <StatCard label="کاربران" value={c.users} icon={UserRound} />
        <StatCard label="مدیران" value={c.admins} icon={ShieldCheck} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="rounded-xl border border-gray-4 bg-white p-5 shadow-border">
          <h2 className="mb-4 text-lg font-bold text-gray-12">آخرین موارد</h2>
          {recent.length === 0 ? (
            <p className="py-6 text-sm text-gray-8">هنوز موردی ثبت نشده است.</p>
          ) : (
            <ul className="divide-y divide-gray-4">
              {recent.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="flex items-center justify-between gap-3 py-3 text-sm hover:text-primary">
                    <span className="min-w-0">
                      <span className="line-clamp-1 block font-medium text-gray-12">{item.title || "بدون عنوان"}</span>
                      <span className="text-xs text-gray-8">{item.meta}</span>
                    </span>
                    <span aria-hidden className="shrink-0 text-gray-7">←</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-xl border border-gray-4 bg-white p-5 shadow-border">
          <h2 className="mb-4 text-lg font-bold text-gray-12">دسترسی سریع</h2>
          <div className="grid gap-2">
            {[
              { href: "/admin/listings", label: "مدیریت آگهی‌ها" },
              { href: "/admin/agents", label: "مدیریت مشاوران" },
              { href: "/admin/realestate-cards", label: "مدیریت دفاتر املاک" },
              { href: "/admin/news", label: "مدیریت اخبار" },
              { href: "/admin/news/new", label: `افزودن خبر (${toPersianDigits(c.news)} خبر)` },
            ].map((q) => (
              <Link key={q.href} href={q.href} className="flex items-center justify-between rounded-lg border border-gray-4 px-4 py-3 text-sm text-gray-12 transition-colors hover:border-primary hover:text-primary">
                {q.label}
                <span aria-hidden>←</span>
              </Link>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-gray-4 bg-white p-5 shadow-border xl:col-span-2">
          <h2 className="mb-4 text-lg font-bold text-gray-12">آگهی‌ها به تفکیک شهر</h2>
          {byCity.length === 0 ? (
            <p className="py-6 text-sm text-gray-8">هنوز آگهی‌ای ثبت نشده است.</p>
          ) : (
            <ul className="space-y-3">
              {byCity.map((c) => (
                <li key={c._id ?? "-"} className="grid grid-cols-[7rem_1fr_3.5rem] items-center gap-3 text-sm">
                  <span className="truncate text-gray-12">{c._id || "نامشخص"}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-gray-3" aria-hidden>
                    <span className="block h-full rounded-full bg-primary transition-[width] duration-700" style={{ width: `${(c.count / topMax) * 100}%` }} />
                  </span>
                  <span className="text-end font-medium tabular-nums text-gray-12">{toPersianDigits(c.count)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
