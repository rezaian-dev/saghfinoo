import { memo } from "react";

type HousingSupportBoxProps = {
  img: string;
  alt: string;
  caption: string;
};

// Support card: an image with a caption underneath.
const HousingSupportBox = memo(({ img, alt, caption }: HousingSupportBoxProps) => (
  <div className="housing-support-box">
    <div className="min-h-20">
      <img className="image-full" src={img} loading="lazy" alt={alt} />
    </div>
    <p className="housing-support-box__caption">{caption}</p>
  </div>
));

HousingSupportBox.displayName = "HousingSupportBox";

export default HousingSupportBox;
