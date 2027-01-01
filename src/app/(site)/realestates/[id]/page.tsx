import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, ChevronLeft, MapPin, Star } from "lucide-react";
import { connectDB } from "@/lib/db/mongo";
import { RealestateCard } from "@/lib/db/models";
import { findListings } from "@/lib/db/listings";
import { getSiteContent } from "@/lib/db/site-content";
import ListingCard from "@/components/features/listing/listing-card";
import { imageSrc } from "@/lib/listing/labels";
import { toPersianDigits } from "@/lib/format";
import { SITE_NAME } from "@/lib/seo/site";
import Breadcrumb from "@/components/features/shared/breadcrumb";
import ContactForm from "@/components/features/contact/contact-form";

// Office profile inside the site: logo, rating, reviews and the active listings in its city.
export const revalidate = 300;

type Params = Promise<{ id: string }>;
type Review = { id: number; userName: string; rating: number; comment: string; date: string; image?: string };
type Office = {
  id: number; title: string; location: string; popularity: string; activeAd: string; comment: string;
  image: string; alt: string; tikBlue?: boolean; city: string; reviews?: Review[];
};

async function loadOffice(params: Params) {
  const { id } = await params;
  const numeric = Number(id);
  if (!Number.isInteger(numeric) || numeric <= 0) return null;
  await connectDB();
  return (await RealestateCard.findOne({ id: numeric }, { _id: 0, __v: 0, ownerId: 0 }).lean()) as unknown as Office | null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const office = await loadOffice(params);
  if (!office) return { title: `دفتر یافت نشد | ${SITE_NAME}` };
  return {
    title: `${office.title} | ${SITE_NAME}`,
    description: `${office.title} در ${office.location}: امتیاز، نظرات کاربران و آگهی‌های فعال در سقفینو.`,
    alternates: { canonical: `/realestates/${office.id}` },
  };
}

export default async function OfficePage({ params }: { params: Params }) {
  const office = await loadOffice(params);
  if (!office) notFound();

  const [{ items }, cities] = await Promise.all([findListings({ city: office.city }, 1, 6), getSiteContent("cities")]);
  const cityName = cities.find((c) => c.slug === office.city)?.name ?? office.city;
  const reviews = office.reviews ?? [];
  const average = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null;

  return (
    <main className="container flex flex-col gap-10 pb-16 pt-23.25">
      <Breadcrumb items={[{ label: "دفاتر املاک", href: "/realestates" }, { label: office.title }]} />

      <div className="relative -mt-2 h-56 overflow-hidden rounded-2xl bg-gray-2 md:h-72">
        <Image src="/images/generated/office-cover.jpg" alt="" fill priority sizes="(min-width: 1280px) 1200px, 100vw" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent" />
        <p className="absolute bottom-5 end-6 rounded-full bg-white/90 px-4 py-1.5 text-sm font-bold text-gray-12 shadow-md backdrop-blur">{cityName}</p>
      </div>

      <header className="flex flex-col gap-6 rounded-2xl border border-gray-4 bg-white p-6 shadow-border md:flex-row md:items-center md:p-8">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-gray-2">
          <Image src={imageSrc(office.image)} alt={office.alt || office.title} fill sizes="96px" className="object-contain p-2" />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <h1 className="flex flex-wrap items-center gap-2 text-2xl font-bold text-gray-12 md:text-[32px]">
            {office.title}
            {office.tikBlue && (
              <span className="inline-flex items-center gap-1 rounded-full bg-info/10 px-2 py-0.5 text-xs font-medium text-info">
                <BadgeCheck className="size-4" aria-hidden />
                دفتر تأییدشده
              </span>
            )}
          </h1>
          <p className="flex items-center gap-1 text-sm text-gray-11">
            <MapPin className="size-4 shrink-0" aria-hidden />
            {office.location}
          </p>
        </div>
        <dl className="grid w-full grid-cols-3 gap-3 md:w-auto md:min-w-96">
          <Stat label="امتیاز" value={office.popularity} />
          <Stat label="آگهی فعال" value={office.activeAd} />
          <Stat label="نظر کاربران" value={toPersianDigits(reviews.length)} />
        </dl>
      </header>

      <section aria-labelledby="reviews-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="reviews-heading" className="text-xl font-bold text-gray-12 md:text-2xl">نظرات کاربران</h2>
          {average !== null && (
            <p className="flex items-center gap-1 text-sm text-gray-11">
              <Star className="size-4 text-primary" aria-hidden />
              میانگین {toPersianDigits(average.toFixed(1))} از ۵
            </p>
          )}
        </div>
        {reviews.length > 0 ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {reviews.map((r) => (
              <li key={r.id} className="flex flex-col gap-3 rounded-xl border border-gray-4 bg-white p-5 shadow-border">
                <div className="flex items-center gap-3">
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-gray-3 ring-2 ring-white shadow-md">
                    {r.image ? (
                      <Image src={imageSrc(r.image)} alt="" fill sizes="48px" className="object-cover" />
                    ) : (
                      <span className="flex size-full items-center justify-center font-bold text-gray-12" aria-hidden>{r.userName.slice(0, 1)}</span>
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-gray-12">{r.userName}</p>
                    <p className="text-xs text-gray-8">{toPersianDigits(r.date)}</p>
                  </div>
                  <p className="flex items-center gap-1 text-sm font-bold text-primary" aria-label={`امتیاز ${toPersianDigits(r.rating)} از ۵`}>
                    <Star className="size-4 fill-current" aria-hidden />
                    {toPersianDigits(r.rating)}
                  </p>
                </div>
                <p className="text-sm leading-7 text-gray-11">{r.comment}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl bg-gray-2 p-6 text-center text-gray-8">هنوز نظری ثبت نشده است.</p>
        )}
      </section>

      <section aria-labelledby="listings-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="listings-heading" className="text-xl font-bold text-gray-12 md:text-2xl">آگهی‌های فعال در {cityName}</h2>
          <Link href={`/buy/${office.city}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            مشاهده همه آگهی‌ها <ChevronLeft className="size-4" aria-hidden />
          </Link>
        </div>
        {items.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {items.map((item) => (
              <ListingCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-gray-2 p-6 text-center text-gray-8">آگهی فعالی در این شهر ثبت نشده است.</p>
        )}
      </section>

      <section aria-labelledby="contact-office-heading" className="grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-start">
        <div className="space-y-2">
          <h2 id="contact-office-heading" className="text-xl font-bold text-gray-12 md:text-2xl">ارتباط با {office.title}</h2>
          <p className="text-sm leading-7 text-gray-8">سؤال درباره آگهی یا خدمات این دفتر را بپرسید. پیام شما به تیم دفتر منتقل می‌شود و پاسخ به شماره موبایل ثبت‌شده داده می‌شود.</p>
        </div>
        <ContactForm office={{ id: office.id, name: office.title }} />
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 rounded-xl bg-gray-2 px-3 py-4 text-center">
      <dt className="text-xs text-gray-8">{label}</dt>
      <dd className="text-sm font-bold text-gray-12">{value}</dd>
    </div>
  );
}
