import type { Metadata } from "next";
import Link from "next/link";
import { listConversations } from "@/lib/chat/queries";
import { getCurrentUser } from "@/lib/user/session";
import { toPersianDigits } from "@/lib/format";

export const metadata: Metadata = { title: "پیام‌ها | سقفینو", robots: { index: false, follow: false } };

// Inbox: every conversation the user takes part in, newest first.
export default async function MessagesPage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <main className="container flex max-w-xl flex-col gap-4 pb-16 pt-23.25">
        <h1 className="text-2xl font-bold text-gray-12">پیام‌ها</h1>
        <p className="text-gray-8">برای دیدن پیام‌ها ابتدا وارد سقفینو شوید.</p>
      </main>
    );
  }
  const items = await listConversations(user.id);
  return (
    <main className="container flex max-w-2xl flex-col gap-6 pb-16 pt-23.25">
      <h1 className="text-2xl font-bold text-gray-12">پیام‌ها</h1>
      {items.length === 0 ? (
        <p className="text-sm text-gray-8">هنوز گفتگویی ندارید. از صفحه‌ی هر آگهی می‌توانید به مالک آن پیام دهید.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((c) => (
            <li key={c.id}>
              <Link href={`/profile/messages/${c.id}`} className="flex flex-col gap-1 rounded-xl border border-gray-4 bg-white p-4 shadow-border hover:border-primary">
                <span className="text-sm font-bold text-gray-12">{c.listingTitle}</span>
                <span className="text-xs text-gray-8">{c.role === "seller" ? "پیامی از خریدار" : "گفتگو با مالک آگهی"} · {toPersianDigits(new Date(c.updatedAt).toLocaleDateString("fa-IR"))}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
