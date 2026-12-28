import { memo } from "react";
import Link from "next/link";
import ServicesSectionItems from "../services-section-items/services-section-items";
import { desktopFooterSections } from "@/data/real-estate-data-footer";

// Footer block with the logo, description and link columns.
const ServicesSection = memo(() => (
  <div className="services-section">
    <div className="services-section__left">
      <div>
        <Link href="/">
          <img src="/images/logos/Logo-footer.png" loading="lazy" alt="logoFooter" />
        </Link>
      </div>
      <div className="services-section__description">
        <span className="services-section__subtitle">تجربه لذت خانه‌دار شدن سریع و آسان</span>
        <p className="services-section__text">
          سقفینو پلی است تا به سرعت در بین هزاران آگهی ثبت‌شده جست‌وجو کنید. ملک مورد نظر را پیدا کنید و برای
          انجام معامله‌ای مطمئن، با مشاورین املاک معتمد و متخصص شهرتان در ارتباط باشید.
        </p>
      </div>
    </div>

    <div className="services-section__right">
      {desktopFooterSections.map((item) => (
        <ServicesSectionItems key={item.id} {...item} />
      ))}
    </div>
  </div>
));

ServicesSection.displayName = "ServicesSection";

export default ServicesSection;
