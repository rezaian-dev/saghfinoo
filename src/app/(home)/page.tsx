import type { Metadata } from "next";
import HomeView from "@/components/features/home/home-view/home-view";
import JsonLd from "@/components/seo/json-ld";
import { absoluteUrl, SITE_NAME } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: { absolute: "سقفینو | خرید، فروش و اجاره ملک در ایران" },
  description: "سقفینو؛ جست‌وجوی آگهی خرید، فروش و اجاره آپارتمان، ویلا، دفتر و مغازه در شهرهای ایران، به همراه دفاتر املاک، مشاوران و آخرین اخبار بازار مسکن.",
  alternates: { canonical: "/" },
};

const structured = [
  { "@context": "https://schema.org", "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/"), logo: absoluteUrl("/images/logos/logo.png") },
  { "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: absoluteUrl("/"), inLanguage: "fa-IR" },
];

// Home route: the landing page for visitors.
// ISR: content pages are regenerated at most every 5 minutes, and immediately after admin edits (on-demand).
export const revalidate = 300;

export default function HomePage() {
  return (
    <>
      {structured.map((data, i) => <JsonLd key={i} data={data} />)}
      <HomeView />
    </>
  );
}
