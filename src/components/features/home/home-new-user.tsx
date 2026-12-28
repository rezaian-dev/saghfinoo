
import Header from "@/components/layout/header/header";
import Footer from "@/components/layout/footer/footer";
import HeaderContent from "@/components/layout/header/header-content/header-content";
import HousingPlanner from "@/components/features/home/housing-planner/housing-planner";
import HousingScout from "@/components/features/home/housing-scout/housing-scout";
import HousingSupport from "@/components/features/home/housing-support/housing-support";
import HousingNews from "@/components/features/home/housing-news/housing-news";

export default function HomeNewUser() {
  return (
    <>
      {/* 🏗️ Header section with navigation and hero content */}
      <header className="home-new-user__header">
        <div className="container">
          <Header />
          <HeaderContent />
        </div>
      </header>

      {/* 🏠 Main content sections */}
      <main className="home-new-user__main">
        {/* 🗓️ Housing planning tools */}
        <section className="home-new-user__empowerment">
          <div className="container">
            <HousingPlanner />
          </div>
        </section>

        {/* 🔍 Property discovery section */}
        <section className="section-spacing-shared">
          <div className="container">
            <HousingScout />
          </div>
        </section>

        {/* 🛟 Support resources */}
        <section className="section-spacing-shared">
          <div className="container">
            <HousingSupport />
          </div>
        </section>

        {/* 📰 Real estate news */}
        <section className="section-spacing-shared">
          <div className="container">
            <HousingNews />
          </div>
        </section>
      </main>

      {/* 🦶 Footer with copyright */}
      <footer className="home-new-user__footer">
        <div className="container">
          <Footer />
        </div>
        <p className="footer-copyright-shared">
          حقوق این سایت متعلق به سقفینو است
        </p>
      </footer>
    </>
  );
}