import type { ReactNode } from "react";
import Header from "@/components/layout/header/header";
import Footer from "@/components/layout/footer/footer";

// Shared shell for inner pages: header, page content, footer.
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="container pt-6">
        <Header />
      </div>
      <main>{children}</main>
      <div className="mt-16 bg-gray-2">
        <Footer />
        <p className="footer-copyright-shared">حقوق این سایت متعلق به سقفینو است</p>
      </div>
    </>
  );
}
