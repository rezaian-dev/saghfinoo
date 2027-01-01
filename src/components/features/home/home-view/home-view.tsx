
import Header from "@/components/layout/header/header";
import { getSiteContent } from "@/lib/db/site-content";
import Footer from "@/components/layout/footer/footer";
import MobileNav from "@/components/layout/mobile-nav/mobile-nav";
import Hero from "@/components/features/home/hero/hero";
import Reveal from "@/components/ui/reveal";
import Planner from "@/components/features/home/planner/planner";
import PropertyTypes from "@/components/features/home/property-types/property-types";
import Advisors from "@/components/features/home/advisors/advisors";
import News from "@/components/features/home/news/news";
import { getHousingNews } from "@/lib/db/housing-news";

export default async function HomeView() {
  const news = await getHousingNews();
  const [desktopMenu, mobileMenu, cities] = await Promise.all([
    getSiteContent("menu_desktop"),
    getSiteContent("menu_mobile"),
    getSiteContent("cities"),
  ]);
  return (
    <>
      {/* 🏗️ Header section with navigation and hero content */}
      <header className="home-new-user__header relative isolate rounded-b-[2rem] md:rounded-none">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 rounded-b-[2rem] bg-gradient-to-b md:rounded-none from-gray-11/55 via-gray-11/25 to-gray-11/60" />
        <div className="container">
          <Header desktopMenu={desktopMenu} mobileMenu={mobileMenu} />
          <Hero cities={cities} />
        </div>
      </header>

      {/* 🏠 Main content sections */}
      <main className="home-new-user__main">
        {/* 🗓️ Housing planning tools */}
        <section className="home-new-user__empowerment">
          <div className="container">
            <Reveal><Planner /></Reveal>
          </div>
        </section>

        {/* 🔍 Property discovery section */}
        <section className="section-spacing-shared">
          <div className="container">
            <Reveal><PropertyTypes /></Reveal>
          </div>
        </section>

        {/* 🛟 Support resources */}
        <section className="section-spacing-shared">
          <div className="container">
            <Reveal><Advisors /></Reveal>
          </div>
        </section>

        {/* 📰 Real estate news */}
        <section className="section-spacing-shared">
          <div className="container">
            <Reveal><News articles={news} /></Reveal>
          </div>
        </section>
      </main>

      {/* 🦶 Footer with copyright */}
      <Footer />
      <MobileNav />
    </>
  );
}