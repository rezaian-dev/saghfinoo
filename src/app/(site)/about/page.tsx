import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Breadcrumb from "@/components/features/shared/breadcrumb";

export const metadata: Metadata = { title: "درباره ما | سقفینو", description: "درباره سقفینو: پلتفرم خرید، فروش و اجاره ملک با آگهی‌های به‌روز، دفاتر املاک و مشاوران معتبر.", alternates: { canonical: "/about" } };

// About page: what Saghfinoo offers and where to go next.
// ISR: content pages are regenerated at most every 5 minutes, and immediately after admin edits (on-demand).
export const revalidate = 300;

export default function AboutPage() {
  return (
    <main className="container flex max-w-3xl flex-col gap-6 pb-16 pt-23.25">
      <Breadcrumb items={[{ label: "داستان سقفینو" }]} />
      <h1 className="text-2xl font-bold text-gray-12 md:text-[32px]">درباره سقفینو</h1>
      <div className="relative aspect-21/9 overflow-hidden rounded-2xl bg-gray-2">
        <Image src="/images/generated/lobby-building.jpg" alt="لابی یک ساختمان مسکونی مدرن با کف مرمری و نورپردازی گرم" fill sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
      </div>
      <p className="leading-8 text-gray-11">سقفینو یک پلتفرم املاک است که خریداران، مستأجران، مالکان و مشاوران را کنار هم می‌گذارد. آگهی‌های خرید و اجاره را جست‌وجو کنید، با مشاوران و دفاتر معتبر آشنا شوید و آخرین اخبار بازار مسکن را دنبال کنید.</p>
      <p className="leading-8 text-gray-11">برای آگهی جدید یا پرسش، از <Link href="/contact-us" className="text-primary underline underline-offset-4">صفحه تماس</Link> با ما در ارتباط باشید.</p>
      <section aria-labelledby="about-features" className="flex flex-col gap-4">
        <h2 id="about-features" className="text-xl font-bold text-gray-12">امکانات و فضاهایی که می‌توانید پیدا کنید</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {[
            { src: "/images/generated/feature-gym-room.jpg", label: "باشگاه ورزشی", href: "/buy" },
            { src: "/images/generated/feature-swimming-pool-indoor.jpg", label: "استخر داخلی", href: "/buy" },
            { src: "/images/generated/feature-rooftop-sunset-lounge.jpg", label: "بام با منظره", href: "/buy" },
            { src: "/images/generated/feature-glass-elevator-lobby.jpg", label: "لابی مدرن", href: "/rent" },
            { src: "/images/generated/feature-ev-charging.jpg", label: "شارژ خودروی برقی", href: "/rent" },
            { src: "/images/generated/feature-kids-playground.jpg", label: "فضای بازی کودکان", href: "/buy" },
          ].map((f) => (
            <Link key={f.src} href={f.href} className="group relative aspect-4/3 overflow-hidden rounded-xl bg-gray-2">
              <Image src={f.src} alt={f.label} fill sizes="(min-width: 768px) 240px, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent p-3 text-sm font-bold text-white">{f.label}</span>
            </Link>
          ))}
        </div>
      </section>
      <div className="grid gap-3 sm:grid-cols-3">
        {[{ href: "/buy", label: "خرید ملک" }, { href: "/rent", label: "اجاره ملک" }, { href: "/news", label: "اخبار املاک" }].map((l) => (
          <Link key={l.href} href={l.href} className="flex h-12 items-center justify-center rounded-lg border border-gray-4 bg-white text-sm text-gray-12 hover:border-primary hover:text-primary">{l.label}</Link>
        ))}
      </div>
    </main>
  );
}
