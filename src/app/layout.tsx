import type { Metadata } from "next";
import type { ReactNode } from "react";
import Providers from "./providers";
import { shabnam } from "./fonts";
import "@/styles/globals.css";
import { SITE_NAME, SITE_URL } from "@/lib/seo/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} | خرید، فروش و اجاره ملک`, template: "%s" },
  description: "سقفینو؛ جست‌وجوی آگهی خرید، فروش و اجاره آپارتمان، ویلا، دفتر و مغازه در شهرهای ایران، به همراه دفاتر املاک، مشاوران و آخرین اخبار بازار مسکن.",
  applicationName: SITE_NAME,
  icons: { icon: "/favicon/saghfino-favicon.ico" },
  openGraph: { siteName: SITE_NAME, locale: "fa_IR", type: "website" },
  robots: { index: true, follow: true },
};

// Root layout: Persian RTL document shell, shared by every route.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={shabnam.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
