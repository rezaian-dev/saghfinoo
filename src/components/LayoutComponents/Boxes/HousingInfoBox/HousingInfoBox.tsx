"use client";

import { memo, useContext } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FilterContext } from "@/context/FilterContext";
import useToast from "@/hooks/useToast";

type HousingInfoBoxProps = {
  title: string;
  caption: string;
  img: string;
  alt: string;
  btnContent: string;
  link: string;
};

const REGISTER_LINK = "/register/1";

// Info card with an image, text and an action button.
// The register button requires a logged-in user.
const HousingInfoBox = memo(({ title, caption, img, alt, btnContent, link }: HousingInfoBoxProps) => {
  const router = useRouter();
  const { user } = useContext(FilterContext);
  const { handleToastError } = useToast();

  const handleClick = () => {
    if (user) router.push(link);
    else handleToastError("لطفاً ابتدا وارد حساب کاریری خود شوید!");
  };

  return (
    <div className="housing-info-box">
      <div>
        <img className="image-full" loading="lazy" src={img} alt={alt} width={280} height={145} />
      </div>

      <div className="housing-info-box__content">
        <h5 className="housing-info-box__title">{title}</h5>
        <p className="housing-info-box__caption">{caption}</p>
      </div>

      {link === REGISTER_LINK ? (
        <button onClick={handleClick} className="housing-info-box__button">
          {btnContent}
        </button>
      ) : (
        <Link href={link} className="housing-info-box__button">
          {btnContent}
        </Link>
      )}
    </div>
  );
});

HousingInfoBox.displayName = "HousingInfoBox";

export default HousingInfoBox;
