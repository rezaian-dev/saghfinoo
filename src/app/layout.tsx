import type { Metadata } from "next";
import type { ReactNode } from "react";
import Providers from "./providers";
import "@/styles/globals.css";
import "@/styles/final.css";

export const metadata: Metadata = {
  title: "Saghfinoo",
  icons: { icon: "/favicon/saghfino-favicon.ico" },
};

// Root layout: Persian RTL document shell, shared by every route.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
