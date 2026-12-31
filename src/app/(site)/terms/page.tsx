import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/seo/site";
import Breadcrumb from "@/components/features/shared/breadcrumb";

export const metadata: Metadata = {
  title: `قوانین و مقررات | ${SITE_NAME}`,
  description: "قوانین استفاده از سقفینو برای ثبت آگهی، تماس با مشاوران و استفاده از خدمات سایت.",
  alternates: { canonical: "/terms" },
};

const SECTIONS = [
  { title: "۱. ثبت آگهی", body: "آگهی‌دهنده مسئول صحت اطلاعات ملک، قیمت و مدارک است. سقفینو پیش از انتشار، آگهی‌های نامعتبر یا تکراری را می‌تواند رد یا حذف کند." },
  { title: "۲. نمایش موقعیت ملک", body: "نشانی دقیق ملک در سقفینو منتشر نمی‌شود. روی نقشه، موقعیت تقریبی محله نمایش داده می‌شود و نشانی کامل تنها پس از هماهنگی با مشاور در اختیار متقاضی قرار می‌گیرد." },
  { title: "۳. ارتباط با مشاوران", body: "اطلاعات تماس مشاوران برای ارتباط مستقیم در دسترس است. سقفینو در معاملات میان طرفین، ضامن یا طرف قرارداد نیست." },
  { title: "۴. حریم خصوصی", body: "شماره تلفن و اطلاعات حساب کاربری فقط برای ارائه‌ی خدمات سایت و اطلاع‌رسانی درباره‌ی آگهی‌های مرتبط استفاده می‌شود." },
  { title: "۵. اصلاح قوانین", body: "این متن ممکن است در آینده به‌روزرسانی شود. تاریخ آخرین تغییر در همین صفحه نمایش داده می‌شود." },
];

export default function TermsPage() {
  return (
    <main className="container flex max-w-3xl flex-col gap-8 pb-16 pt-23.25">
      <Breadcrumb items={[{ label: "قوانین سقفینو" }]} />
      <header className="space-y-2">
        <h1 className="text-2xl font-extrabold text-gray-12 md:text-3xl">قوانین و مقررات سقفینو</h1>
        <p className="text-sm text-gray-8">استفاده از سقفینو به معنی پذیرش این قوانین است.</p>
      </header>
      {SECTIONS.map((s) => (
        <section key={s.title} className="space-y-2 rounded-xl border border-gray-4 bg-white p-5 shadow-border">
          <h2 className="font-bold text-gray-12">{s.title}</h2>
          <p className="text-sm leading-7 text-gray-11">{s.body}</p>
        </section>
      ))}
    </main>
  );
}
