import Footer from "@/components/layout/footer/footer";

// Footer block shared by every page: navigation footer plus the copyright line.
export default function SiteFooter() {
  return (
    <div className="bg-gray-2">
      <Footer />
      <p className="footer-copyright-shared">حقوق این سایت متعلق به سقفینو است</p>
    </div>
  );
}
