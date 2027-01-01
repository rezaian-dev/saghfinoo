import type { Metadata } from "next";
import Link from "next/link";
import { Bell, CalendarCheck, CalendarClock, FilePlus2, Heart, Home, LifeBuoy, MessageSquare, Search, type LucideIcon } from "lucide-react";
import { connectDB } from "@/lib/db/mongo";
import { Notification, SavedSearch, Ticket, VisitRequest } from "@/lib/db/user-models";
import { getCurrentUser } from "@/lib/user/session";
import { toPersianDigits } from "@/lib/format";

export const metadata: Metadata = { title: "حساب کاربری | سقفینو", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Stat = { label: string; value: number; href: string; icon: LucideIcon };

// Account panel: live counts for the user's activity and shortcuts to each area. Counts are read on the server in one batch.
export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <main className="container flex max-w-xl flex-col gap-4 pb-16 pt-23.25">
        <h1 className="text-2xl font-bold text-gray-12">حساب کاربری</h1>
        <p className="text-gray-8">برای دیدن حساب کاربری ابتدا وارد سقفینو شوید.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/login?next=/profile" className="inline-flex h-11 items-center rounded-lg bg-primary px-6 text-sm font-bold text-white transition-colors hover:bg-primary/90">ورود یا ثبت‌نام</Link>
          <Link href="/" className="inline-flex h-11 items-center rounded-lg border border-gray-4 bg-white px-6 text-sm text-gray-12 transition-colors hover:border-primary hover:text-primary">بازگشت به خانه</Link>
        </div>
      </main>
    );
  }

  await connectDB();
  const [unread, savedSearches, openTickets, pendingVisits] = await Promise.all([
    Notification.countDocuments({ userId: user.id, readAt: null }),
    SavedSearch.countDocuments({ userId: user.id }),
    Ticket.countDocuments({ userId: user.id, status: { $ne: "closed" } }),
    VisitRequest.countDocuments({ ownerId: user.id, status: "pending" }),
  ]);

  const stats: Stat[] = [
    { label: "اعلان‌های خوانده‌نشده", value: unread, href: "/profile/alerts", icon: Bell },
    { label: "جستجوی ذخیره‌شده", value: savedSearches, href: "/profile/alerts", icon: Search },
    { label: "تیکت‌های باز", value: openTickets, href: "/profile/tickets", icon: LifeBuoy },
    { label: "درخواست بازدید در انتظار", value: pendingVisits, href: "/profile/visits", icon: CalendarClock },
  ];
  const actions = [
    { href: "/profile/new-ad", label: "ثبت آگهی جدید", icon: FilePlus2 },
    { href: "/profile/my-ads", label: "آگهی‌های من", icon: Home },
    { href: "/profile/saved-ads", label: "آگهی‌های ذخیره‌شده", icon: Heart },
    { href: "/profile/messages", label: "پیام‌ها", icon: MessageSquare },
    { href: "/profile/visits", label: "درخواست‌های بازدید", icon: CalendarCheck },
    { href: "/profile/tickets", label: "پشتیبانی", icon: LifeBuoy },
  ];

  return (
    <main className="container grid max-w-4xl gap-6 pb-16 pt-23.25">
      <section className="flex items-center gap-4 rounded-2xl border border-gray-4 bg-white p-5 shadow-border">
        <span aria-hidden className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-bold text-white">
          {user.name.slice(0, 1)}
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold text-gray-12">{user.name}</h1>
          <p dir="ltr" className="text-start text-sm text-gray-8">{toPersianDigits(user.username ?? "")}</p>
        </div>
      </section>

      <section aria-label="خلاصه‌ی فعالیت" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="group flex flex-col gap-3 rounded-xl border border-gray-4 bg-white p-4 shadow-border transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-primary">
            <s.icon className="size-5 text-primary" aria-hidden />
            <span className="text-2xl font-bold tabular-nums text-gray-12">{toPersianDigits(s.value)}</span>
            <span className="text-xs text-gray-8">{s.label}</span>
          </Link>
        ))}
      </section>

      <section aria-label="دسترسی سریع" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {actions.map((a) => (
          <Link key={a.href + a.label} href={a.href} className="flex h-14 items-center gap-3 rounded-xl border border-gray-4 bg-white px-4 text-sm font-medium text-gray-12 transition-colors duration-200 hover:border-primary hover:text-primary">
            <a.icon className="size-5 text-primary" aria-hidden />
            {a.label}
          </Link>
        ))}
      </section>
    </main>
  );
}
