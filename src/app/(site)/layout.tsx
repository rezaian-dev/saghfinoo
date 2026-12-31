import type { ReactNode } from "react";
import Header from "@/components/layout/header/header";
import Footer from "@/components/layout/footer/footer";
import CompareBar from "@/components/features/listing/compare-bar";
import MobileNav from "@/components/layout/mobile-nav/mobile-nav";
import { getSiteContent } from "@/lib/db/site-content";

// Shared shell for inner pages. The header uses the same offsets as the home hero, so the logo sits at the same position on every page.
export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [desktopMenu, mobileMenu] = await Promise.all([getSiteContent("menu_desktop"), getSiteContent("menu_mobile")]);
  return (
    <>
      <div className="container mt-4 pt-2 md:mt-0 md:pt-10">
        <Header desktopMenu={desktopMenu} mobileMenu={mobileMenu} />
      </div>
      <main className="pb-24 md:pb-16">{children}</main>
      <Footer />
      <CompareBar />
      <MobileNav />
    </>
  );
}
