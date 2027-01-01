import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/user/session";

export const metadata: Metadata = { title: "حساب کاربری | سقفینو", robots: { index: false, follow: false } };

// Account overview. Guests are asked to sign in from the header.
export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <main className="container flex max-w-xl flex-col gap-4 pb-16 pt-23.25">
        <h1 className="text-2xl font-bold text-gray-12">حساب کاربری</h1>
        <p className="text-gray-8">برای دیدن حساب کاربری ابتدا وارد سقفینو شوید.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/login?next=/profile" className="inline-flex h-11 items-center rounded-lg bg-primary px-6 text-sm font-bold text-white transition-colors hover:bg-primary/90">ورود یا ثبت‌نام</Link>
          <Link href="/" className="inline-flex h-11 items-center rounded-lg border border-gray-4 bg-white px-6 text-sm text-gray-12 transition-colors hover:border-primary hover:text-primary">بازگشت به صفحه اصلی</Link>
        </div>
      </main>
    );
  }
  return (
    <main className="container flex max-w-xl flex-col gap-6 pb-16 pt-23.25">
      <h1 className="text-2xl font-bold text-gray-12">حساب کاربری</h1>
      <dl className="rounded-xl border border-gray-4 bg-white p-5 shadow-border">
        <div className="flex justify-between border-b border-gray-4 py-3 text-sm"><dt className="text-gray-8">نام</dt><dd className="text-gray-12">{user.name}</dd></div>
        <div className="flex justify-between py-3 text-sm"><dt className="text-gray-8">شماره موبایل</dt><dd className="text-gray-12">{user.username}</dd></div>
      </dl>
      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/profile/my-ads" className="flex h-12 items-center justify-center rounded-lg border border-gray-4 bg-white text-sm text-gray-12 hover:border-primary hover:text-primary">آگهی‌های من</Link>
        <Link href="/profile/saved-ads" className="flex h-12 items-center justify-center rounded-lg border border-gray-4 bg-white text-sm text-gray-12 hover:border-primary hover:text-primary">آگهی‌های ذخیره‌شده</Link>
        <Link href="/profile/messages" className="flex h-12 items-center justify-center rounded-lg border border-gray-4 bg-white text-sm text-gray-12 hover:border-primary hover:text-primary">پیام‌های من</Link>
        <Link href="/profile/tickets" className="flex h-12 items-center justify-center rounded-lg border border-gray-4 bg-white text-sm text-gray-12 hover:border-primary hover:text-primary">پشتیبانی و تیکت‌ها</Link>
        <Link href="/profile/alerts" className="flex h-12 items-center justify-center rounded-lg border border-gray-4 bg-white text-sm text-gray-12 hover:border-primary hover:text-primary">اعلان‌ها و جستجوهای ذخیره‌شده</Link>
        <Link href="/profile/visits" className="flex h-12 items-center justify-center rounded-lg border border-gray-4 bg-white text-sm text-gray-12 hover:border-primary hover:text-primary">درخواست‌های بازدید</Link>
      </div>
    </main>
  );
}
