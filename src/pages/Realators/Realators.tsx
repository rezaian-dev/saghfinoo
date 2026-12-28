import React from "react";
import Header from "../../layouts/Header/Header";
import Footer from "../../layouts/Footer/Footer";
import ListingHeader from "../../components/RealEstateComponents/Listing/ListingHeader/ListingHeader";
import RealatorsListing from "../../components/RealEstateComponents/Listing/RealatorsListing/RealatorsListing";
import { useSearchParams } from "react-router-dom";

import { ToastContainer } from "react-toastify";
import { useCatalog } from "../../api/catalog";

export default function Realators() {
  const agents = useCatalog<any>("agents?limit=100");
  // 🔍 Derive agents synchronously to avoid an empty-list layout shift.
  const [searchParams] = useSearchParams();
  const cityParams = searchParams.get("city")?.split(",");
  const filteredAgents = cityParams
    ? agents.filter(agent => cityParams.includes(agent.city))
    : agents;

  return (
    <>
      {/* 🏢 Page Header with Navigation */}
      <header className="md:pt-10">
        <div className="container">
          <Header />
        </div>
      </header>

      {/* 🏡 Main Content Area */}
      <main>
        {/* 🔎 Listing Search Header */}
        <section className="realators__city-listing-search">
          <div className="container">
            <ListingHeader title={"مشاورین املاک"} />
          </div>
        </section>

        {/* 👥 Realtors Listing Section */}
        <section className="realators__listing">
          <div className="container">
            <RealatorsListing result={filteredAgents} />
          </div>
        </section>
      </main>

      {/* 🏁 Page Footer with Copyright */}
      <footer className="realators__footer">
        <div className="container">
          <Footer />
        </div>
        {/* ©️ Copyright Notice (Persian) */}
        <p className="footer-copyright-shared">
          حقوق این سایت متعلق به سقفینو است
        </p>
      </footer>

      {/* 💬 Notification System */}
      <ToastContainer />
    </>
  );
}
