import { memo } from "react";
import FooterDesktop from "./footer-desktop/footer-desktop";
import FooterMobile from "./footer-mobile/footer-mobile";

 const Footer = memo((() => {
  return (
    <>
      {/* Render the desktop version of the footer */}
      <FooterDesktop />
      
      {/* Render the mobile version of the footer */}
      <FooterMobile />
    </>
  );
}));
export default Footer
