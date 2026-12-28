import { memo } from "react";
import Link from "next/link";

type HousingNewsBoxProps = {
  caption: string;
  img: string;
  alt: string;
  link: string;
};

// News teaser: a linked image with a headline.
const HousingNewsBox = memo(({ caption, img, alt, link }: HousingNewsBoxProps) => (
  <div className="housing-news-box">
    <Link href={link}>
      <div>
        <img className="housing-news-box__image" src={img} loading="lazy" alt={alt} />
      </div>
      <h5 className="housing-news-box__caption">{caption}</h5>
    </Link>
  </div>
));

HousingNewsBox.displayName = "HousingNewsBox";

export default HousingNewsBox;
