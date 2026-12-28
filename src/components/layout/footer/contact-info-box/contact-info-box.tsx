import { memo } from "react";
import clsx from "clsx";
import { contactOptions } from "@/data/real-estate-data";

// Contact box listing phone, Instagram and Telegram with their icons.
const ContactInfoBox = memo(() => (
  <div className="contact-info-box">
    <span className="contact-info-box__title">با ما در ارتباط باشید</span>

    <ul className="space-y-1">
      {contactOptions.map(({ id, icon, text, link }) => (
        <li key={id} className="contact-info-box__list-item">
          <a
            href={link}
            {...(text === "تلفن" ? {} : { target: "_blank" })}
            className={clsx("contact-info-box__link", id === 1 && "contact-info-box__link--phone")}
          >
            {icon}
            {text}
          </a>
        </li>
      ))}
    </ul>
  </div>
));

ContactInfoBox.displayName = "ContactInfoBox";

export default ContactInfoBox;
