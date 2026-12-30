import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "درباره ما | سقفینو", description: "درباره سقفینو: پلتفرم خرید، فروش و اجاره ملک با آگهی‌های به‌روز، دفاتر املاک و مشاوران معتبر.", alternates: { canonical: "/about" } };

// About page: what Saghfinoo offers and where to go next.
// ISR: content pages are regenerated at most every 5 minutes, and immediately after admin edits (on-demand).
export const revalidate = 300;

export default function AboutPage() {
  return (
    <main className="container flex max-w-3xl flex-col gap-6 pb-16 pt-23.25">
      <h1 className="text-2xl font-bold text-gray-12 md:text-[32px]">درباره سقفینو</h1>
      <p className="leading-8 text-gray-11">سقفینو یک پلتفرم املاک است که خریداران، مستأجران، مالکان و مشاوران را کنار هم می‌گذارد. آگهی‌های خرید و اجاره را جست‌وجو کنید، با مشاوران و دفاتر معتبر آشنا شوید و آخرین اخبار بازار مسکن را دنبال کنید.</p>
      <p className="leading-8 text-gray-11">برای آگهی جدید یا پرسش، از <Link href="/contact-us" className="text-primary underline underline-offset-4">صفحه تماس</Link> با ما در ارتباط باشید.</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {[{ href: "/buy", label: "خرید ملک" }, { href: "/rent", label: "اجاره ملک" }, { href: "/news", label: "اخبار املاک" }].map((l) => (
          <Link key={l.href} href={l.href} className="flex h-12 items-center justify-center rounded-lg border border-gray-4 bg-white text-sm text-gray-12 hover:border-primary hover:text-primary">{l.label}</Link>
        ))}
      </div>
    </main>
  );
}
