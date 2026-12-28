import React, { useEffect, useMemo } from "react";
import Header from "../../layouts/Header/Header";
import Footer from "../../layouts/Footer/Footer";
import useModal from "../../hooks/useModal";
import RealtyIntro from "../../components/MiscellaneousComponents/RealtyIntro/RealtyIntro";
import PropertyRatingCard from "../../components/RealEstateComponents/Property/PropertyRatingCard/PropertyRatingCard";
import RealEstateAgents from "../../components/SpecializedComponents/RealEstateAgents/RealEstateAgents";
import RealestateListing from "../../components/RealEstateComponents/Listing/RealestateListing/RealestateListing";
import UserReviews from "../../components/UserComponents/Reviews/UserReviews/UserReviews";
import PremierRealtorsModal from "../../components/CoreComponents/Modals/PremierRealtorsModal/PremierRealtorsModal";
import FilterModal from "../../components/CoreComponents/Modals/FilterModal/FilterModal";
import ShareModal from "../../components/CoreComponents/Modals/ShareModal/ShareModal";
import { useLocation, useParams } from "react-router-dom";

import ReportAdModal from "../../components/CoreComponents/Modals/ReportAdModal/ReportAdModal";
import { ToastContainer } from "react-toastify";
import { useCatalog } from "../../api/catalog";

export default function Realestate() {
  const dataCardRealestates = useCatalog<any>("realestate-cards?limit=100");
  const dataBase = useCatalog<any>("listings?limit=100");
  const agents = useCatalog<any>("agents?limit=100");
  // 🧭 Routing and State Management
  const location = useLocation();
  const { id } = useParams();

  // 🔍 Agency page data is derived from the catalog during render (no effect), so the first paint is final.
  const { realestateData, propertyListings, realtorList, reviewsList } = useMemo(() => {
    const targetAgency = dataCardRealestates.find((item) => item.id === +id);
    return {
      realestateData: targetAgency || {},
      propertyListings: dataBase.filter((item) => item.advisor.office === targetAgency?.title),
      realtorList: agents.filter((item) => item.agency === targetAgency?.title),
      reviewsList: targetAgency?.reviews || [],
    };
  }, [id, dataCardRealestates, dataBase, agents]);

  // 🪟 Modal Management
  const { modalState, setModalState, handleModalClick } = useModal();

  // 🌐 Social Media Configuration
  const socialMediaLinks = [
    {
      id: 1,
      link: "t.me/amlaktoosi",
      url: "https://t.me/amlaktoosi",
      image: "../../images/socialMedia/telegram.png",
      alt: "Telegram",
    },
    {
      id: 2,
      link: "Toosi_Amlak",
      url: "https://www.linkedin.com/in/Toosi_Amlak",
      image: "../../images/socialMedia/linkdin.png",
      alt: "LinkedIn",
    },
    {
      id: 3,
      link: "Toosi_Amlak",
      url: "https://www.instagram.com/Toosi_Amlak",
      image: "../../images/socialMedia/instagram.png",
      alt: "Instagram",
    },
    {
      id: 4,
      link: "Toosi_Amlak.com",
      url: "https://www.Toosi_Amlak.com",
      image: "../../images/socialMedia/site.png",
      alt: "Website",
    },
  ];
  


  // 🖱️ Modal Event Listeners
  useEffect(() => {
    document.addEventListener("click", handleModalClick);
    return () => document.removeEventListener("click", handleModalClick);
  }, [handleModalClick]);


  // 🖱️ Modal Event Listeners
  useEffect(() => {
    document.addEventListener("click", handleModalClick);
    return () => document.removeEventListener("click", handleModalClick);
  }, [handleModalClick]);

  return (
    <>
      {/* 🏢 Page Header with Social Links */}
      <header className="realestate__header">
        <div className="container">
          <Header />
        </div>

        {/* 📱 Social Media Links */}
        <div className="realestate__social-box">
          {socialMediaLinks.map(({ id, link, image, alt,url }) => (
            <span key={id} className="realestate__social-item">
              <a className="realestate__social-link" target="_blank" href={url}>
                {link}
                <img
                  className="realestate__social-icon"
                  src={image}
                  loading="lazy"
                  alt={alt}
                />
              </a>
            </span>
          ))}
        </div>

        {/* 🏷️ Agency Logo */}
        <div className="realestate__logo-circle">
          <img
            className="realestate__logo"
            src={realestateData.image}
            loading="lazy"
            alt={`${realestateData.title}Logo`}
          />
        </div>
      </header>

      {/* 🏡 Main Content Sections */}
      <main>
        {/* 👤 Agency Profile Section */}
        <section className="realestate__profile">
          <div className="container">
            <div className="realestate__grid grid">
              <RealtyIntro realestateData={realestateData} />
              <PropertyRatingCard
                realestateData={realestateData}
                handleModalClick={handleModalClick}
              />
            </div>
          </div>
        </section>

        {/* 👥 Realtors List Section */}
        <section className="section-spacing">
          <div className="container">
            <RealEstateAgents relatorList={realtorList} />
          </div>
        </section>

        {/* 🏘️ Property Listings Section */}
        <section className="section-spacing">
          <div className="container">
            <RealestateListing dataList={propertyListings} />
          </div>
        </section>

        {/* ⭐ User Reviews Section */}
        <section className="section-spacing">
          <div className="container">
            <UserReviews listReviews={reviewsList} />
          </div>
        </section>
      </main>

      {/* 🏁 Page Footer */}
      <footer className="realestate__footer">
        <div className="container">
          <Footer />
        </div>
        <p className="footer-copyright-shared">
          حقوق این سایت متعلق به سقفینو است
        </p>
      </footer>

      {/* 🪟 Modal Windows */}
      <PremierRealtorsModal
        isOpenModal={modalState.premier}
        realestateData={realestateData}
      />
      <FilterModal isOpenModal={modalState.filter} />
      <ShareModal isOpenModal={modalState.share} />
      <ReportAdModal
        isOpenModal={modalState.reportAd}
        setIsOpenModal={setModalState}
      />

      {/* 💬 Notification System */}
      <ToastContainer />
    </>
  );
}
