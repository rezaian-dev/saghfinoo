import { memo, type ReactNode } from "react";
import clsx from "clsx";
import Link from "next/link";

type ServiceItem = { id: number | string; icon?: ReactNode; content: string; link: string };

type ServicesSectionItemsProps = {
  title: string;
  items: ServiceItem[];
  mobile?: boolean;
};

// One column of footer links. The account column ends with the trust badge.
const ServicesSectionItems = memo(({ title, items, mobile }: ServicesSectionItemsProps) => {
  const hasIcons = items.some(({ icon }) => icon);

  return (
    <div>
      <span className="services-section__title">{title}</span>

      <ul
        className={clsx("services-section__list", {
          "text-[10px]": mobile,
          "text-xs": !mobile,
          "space-y-1": hasIcons,
          "space-y-[2px]": !hasIcons,
        })}
      >
        {items.map(({ id, icon, content, link }) => (
          <li key={id} className="services-section__list-item">
            {icon}
            <Link href={link} aria-label={content}>
              {content}
            </Link>{" "}
          </li>
        ))}

        {title === "حساب کاربری" && (
          <li className="!mt-[93px]">
            <img src="/images/logos/Logo-trust.webp" loading="lazy" alt="trust-logo" />
          </li>
        )}
      </ul>
    </div>
  );
});

ServicesSectionItems.displayName = "ServicesSectionItems";

export default ServicesSectionItems;
