import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { getSiteContent } from "@/lib/db/site-content";
import { SiteIcon } from "@/lib/site/site-icon";
import type { FooterGroup as StoredFooterGroup } from "@/lib/site/site-content-types";

type FooterItem = { id: number | string; content: string; link?: string; icon?: ReactNode };
type FooterGroup = { id: number | string; title: string; items: FooterItem[] };

// Link column: items with a link are navigable; others render as plain text.
function FooterColumn({ title, items, className }: FooterGroup & { className?: string }) {
  return (
    <div className={className}>
      <h4 className="mb-3 text-sm font-bold text-gray-12">{title}</h4>
      <ul className="flex flex-col gap-2 text-xs text-gray-8">
        {items.map(({ id, content, link, icon }) => (
          <li key={id} className="flex items-center gap-2">
            {icon}
            {link ? (
              <Link href={link} className="transition-colors hover:text-primary">
                {content}
              </Link>
            ) : (
              <span>{content}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Brand block: logo and the company description.
function BrandBlock() {
  return (
    <div className="flex flex-col gap-4">
      <Link href="/" className="w-fit">
        <Image src="/images/logos/logo-footer.png" alt="سقفینو" width={150} height={71} className="h-auto w-37.5" />
      </Link>
      <div className="flex flex-col gap-2 text-sm text-gray-11">
        <span className="font-bold text-gray-12">تجربه لذت خانه‌دار شدن سریع و آسان</span>
        <p className="leading-6">
          سقفینو پلی است تا به سرعت در بین هزاران آگهی ثبت‌شده جست‌وجو کنید. ملک مورد نظر را پیدا کنید و برای انجام معامله‌ای مطمئن، با مشاورین املاک معتمد و متخصص شهرتان در ارتباط باشید.
        </p>
      </div>
    </div>
  );
}

// Turns stored icon keys in footer items into icons (16px in the footer).
const withIcons = (groups: StoredFooterGroup[]): FooterGroup[] =>
  groups.map((g) => ({
    ...g,
    items: g.items.map((i) => ({ ...i, icon: i.icon ? <SiteIcon name={i.icon} size={16} /> : undefined })),
  }));

// Site footer: one structure, two column counts (desktop 4 columns, mobile 2). Content comes from MongoDB.
export default async function Footer() {
  const [contactOptions, categories, mobileCategories, desktopSections, mobileSections] = await Promise.all([
    getSiteContent("contact_options"),
    getSiteContent("footer_categories"),
    getSiteContent("footer_categories_mobile"),
    getSiteContent("footer_sections_desktop"),
    getSiteContent("footer_sections_mobile"),
  ]);
  const footerCategories = withIcons(categories);
  const mobileFooterCategories = withIcons(mobileCategories);
  const desktopFooterSections = withIcons(desktopSections);
  const mobileFooterSections = withIcons(mobileSections);

  return (
    <div className="bg-gray-2 pb-16 md:pb-0">
    <footer className="mx-auto w-full max-w-306 px-4 pb-10 pt-12 md:px-8 xl:px-0">
      <h3 className="mb-10 text-center text-2xl font-bold text-gray-12 md:text-[32px]">
        سقفینو؛ سقفی ایده‌آل برای زندگی
      </h3>

      {/* 🖥️ Desktop */}
      <div className="hidden flex-col gap-10 md:flex">
        <div className="grid grid-cols-4 gap-8">
          {footerCategories.map((group) => (
            <FooterColumn key={group.id} {...group} />
          ))}
          <FooterColumn
            id="contact"
            title="با ما در ارتباط باشید"
            items={contactOptions.map((o) => ({ id: o.id, content: o.text, link: o.link, icon: <SiteIcon name={o.icon} /> }))}
          />
        </div>

        <Separator />

        <div className="grid grid-cols-4 gap-8">
          <BrandBlock />
          {desktopFooterSections.map((group) => (
            <FooterColumn key={group.id} {...group} />
          ))}
        </div>
      </div>

      {/* 📱 Mobile */}
      <div className="flex flex-col gap-8 md:hidden">
        <div className="grid grid-cols-2 gap-6">
          {mobileFooterCategories.map((group) => (
            <FooterColumn key={group.id} {...group} />
          ))}
          {mobileFooterSections.map((group) => (
            <FooterColumn key={group.id} {...group} />
          ))}
        </div>
        <Separator />
        <BrandBlock />
      </div>

      {/* 🌆 City graphic */}
      <div className="relative mx-auto mt-12 h-30 w-full max-w-306 md:mt-16 md:h-45">
        <Image src="/images/footer-graphic-city.png" alt="" fill sizes="100vw" className="object-contain" />
      </div>
    </footer>
      <p className="hidden bg-gray-3 py-4 text-center text-xs text-gray-8 md:block">حقوق این سایت متعلق به سقفینو است</p>
    </div>
  );
}
