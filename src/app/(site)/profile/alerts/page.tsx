import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import MarkAllReadButton from "@/components/features/alerts/mark-all-read-button";
import SavedSearchDeleteButton from "@/components/features/alerts/saved-search-delete-button";
import { listNotifications, listSavedSearches } from "@/lib/user/alert-queries";
import { getCurrentUser } from "@/lib/user/session";
import { toPersianDigits } from "@/lib/format";

export const metadata: Metadata = { title: "اعلان‌ها و جستجوهای ذخیره‌شده | سقفینو", robots: { index: false, follow: false } };

const timeText = (iso: string) => new Date(iso).toLocaleString("fa-IR", { timeZone: "Asia/Tehran", dateStyle: "medium", timeStyle: "short" });

// Notifications (newest first) and saved searches for the signed-in user.
export default async function AlertsPage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <main className="container flex max-w-xl flex-col gap-4 pb-16 pt-23.25">
        <h1 className="text-2xl font-bold text-gray-12">اعلان‌ها</h1>
        <p className="text-gray-8">برای دیدن اعلان‌ها ابتدا وارد سقفینو شوید.</p>
      </main>
    );
  }
  const [{ items, unread }, searches] = await Promise.all([listNotifications(user.id), listSavedSearches(user.id)]);

  return (
    <main className="container flex max-w-3xl flex-col gap-10 pb-16 pt-23.25">
      <section aria-labelledby="notifications-title" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 id="notifications-title" className="flex items-center gap-2 text-2xl font-bold text-gray-12">
            اعلان‌ها
            {unread > 0 && <Badge>{toPersianDigits(unread)}</Badge>}
          </h1>
          <MarkAllReadButton disabled={unread === 0} />
        </div>
        {items.length === 0 ? (
          <p className="text-sm text-gray-8">اعلانی ندارید. با ذخیره‌ی جستجو یا ارسال درخواست بازدید، اینجا خبر می‌گیرید.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {items.map((n) => (
              <li key={n.id}>
                <Link href={n.href} className={`flex flex-col gap-1 rounded-xl border bg-white p-4 shadow-border hover:border-primary ${n.unread ? "border-primary/40" : ""}`}>
                  <span className="flex items-center gap-2 text-sm font-bold text-gray-12">
                    {n.unread && <span className="size-2 rounded-full bg-primary" aria-label="خوانده نشده" />}
                    {n.title}
                  </span>
                  {n.body && <span className="text-xs text-gray-8">{n.body}</span>}
                  <span className="text-xs text-gray-8">{timeText(n.createdAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="searches-title" className="flex flex-col gap-4">
        <h2 id="searches-title" className="text-xl font-bold text-gray-12">جستجوهای ذخیره‌شده</h2>
        {searches.length === 0 ? (
          <p className="text-sm text-gray-8">هنوز جستجویی ذخیره نکرده‌اید. در صفحه‌ی خرید یا اجاره، دکمه‌ی «ذخیره این جستجو» را بزنید.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {searches.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 rounded-xl border bg-white p-4 shadow-border">
                <span className="text-sm text-gray-12">{s.label}</span>
                <SavedSearchDeleteButton id={s.id} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
