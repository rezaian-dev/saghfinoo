import type { Metadata } from "next";
import { Phone, Send } from "lucide-react";
import ContactForm from "@/components/features/contact/contact-form";
import { getSiteContent } from "@/lib/db/site-content";
import Breadcrumb from "@/components/features/shared/breadcrumb";

export const metadata: Metadata = { title: "تماس با ما | سقفینو", description: "راه‌های ارتباط با تیم سقفینو برای پرسش درباره آگهی، ثبت دفتر املاک یا مشاوره.", alternates: { canonical: "/contact-us" } };

// Contact page: channels from site content and the message form.
// ISR: content pages are regenerated at most every 5 minutes, and immediately after admin edits (on-demand).
export const revalidate = 300;

export default async function ContactPage() {
  const options = await getSiteContent("contact_options");
  const icon = (text: string) => (text.includes("تلفن") ? Phone : Send);
  return (
    <main className="container grid gap-10 pb-16 pt-23.25 lg:grid-cols-[1fr_1.2fr]">
      <Breadcrumb items={[{ label: "تماس با ما" }]} className="lg:col-span-2" />
      <section className="flex flex-col gap-6">
        <h1 className="text-2xl font-bold text-gray-12 md:text-[32px]">تماس با ما</h1>
        <p className="leading-8 text-gray-8">برای پرسش درباره آگهی، ثبت دفتر یا مشاوره، از راه‌های زیر یا فرم کنار صفحه با تیم سقفینو در ارتباط باشید.</p>
        <ul className="flex flex-col gap-3">
          {options.map((o) => {
            const Icon = icon(o.text);
            return (
              <li key={o.id}>
                <a href={o.link} target={o.link.startsWith("http") ? "_blank" : undefined} rel={o.link.startsWith("http") ? "noopener noreferrer" : undefined} className="flex items-center gap-3 rounded-xl border border-gray-4 bg-white p-4 text-gray-12 hover:border-primary hover:text-primary">
                  <Icon className="size-5" aria-hidden />
                  {o.text}
                </a>
              </li>
            );
          })}
        </ul>
      </section>
      <ContactForm />
    </main>
  );
}
