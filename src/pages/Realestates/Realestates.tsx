import React, { useEffect, useState } from "react";
import Header from "../../layouts/Header/Header";
import ListingHeader from "../../components/RealEstateComponents/Listing/ListingHeader/ListingHeader";
import RealestatesListing from "../../components/RealEstateComponents/Listing/RealestatesListing/RealestatesListing";
import Footer from "../../layouts/Footer/Footer";
import { useSearchParams } from "react-router-dom";

import { ToastContainer } from "react-toastify";
import { useCatalog } from "../../api/catalog";

export default function Realestates() {
  const dataCardRealestates = useCatalog<any>("realestate-cards?limit=100");
  // 🧭 Derive the list synchronously so the first paint never shows an empty grid.
  const [searchParams] = useSearchParams();
  const cities = searchParams.get("city");
  const listRealestates = cities
    ? dataCardRealestates.filter((item) => cities.includes(item.city))
    : dataCardRealestates;

  return (
    <>
      {/* 🏡 Header Section */}
      <header className="md:pt-10">
        <div className="container">
          <Header />
        </div>
      </header>
      {/* 🏢 Main Content */}
      <main>
        <section className="realestates__city-listing-search">
          <div className="container">
            <ListingHeader title={"املاک و مستغلات"} />{" "}
            {/* 🏘️ Property listings header */}
          </div>
        </section>
        <section className="realestates__listing">
          <div className="container">
            <RealestatesListing listRealestates={listRealestates} />{" "}
            {/* 🏠 Property cards */}
          </div>
        </section>
      </main>
      {/* ©️ Footer Section */}
      <footer className="realestates__footer">
        <div className="container">
          <Footer />
        </div>
        <p className="footer-copyright-shared">
          حقوق این سایت متعلق به سقفینو است
        </p>
      </footer>
      <ToastContainer /> {/* 💬 Notification system */}
    </>
  );
}
