import type { ReactNode } from "react";
import Header from "@/components/layout/header/header";
import SiteFooter from "@/components/layout/footer/site-footer";

// Shared shell for inner pages. The header uses the same offsets as the home hero, so the logo sits at the same position on every page.
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="container mt-[58px] pt-7 md:mt-0 md:pt-10">
        <Header />
      </div>
      <main className="pb-16">{children}</main>
      <SiteFooter />
    </>
  );
}
