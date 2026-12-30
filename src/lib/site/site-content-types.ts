// Site content stored in MongoDB (collection `site_content`). Client-safe: no server imports.

// Icon keys; rendered by <SiteIcon /> (see site-icon.tsx).
export const SITE_ICON_KEYS = [
  "CirclePlus", "ReceiptText", "archiveMinus", "House", "KeyRound", "Users", "Receipt", "LogOut", "Phone", "FaInstagram", "telegram", "MapPin",
] as const;
export type SiteIconKey = (typeof SITE_ICON_KEYS)[number];

export type City = { id: number; name: string; slug: string; province?: string };

export type MenuItem = {
  id: number;
  name?: string;
  label?: string;
  path: string;
  icon?: SiteIconKey;
  type?: "logout";
};

export type ContactOption = { id: number; text: string; icon: SiteIconKey; link: string };

export type FooterItem = { id: number; content: string; link?: string; icon?: SiteIconKey };
export type FooterGroup = { id: number; title: string; items: FooterItem[] };

export type RelatedLink = { id: number; label: string; path: string };

// Document key -> item type. Each key is one document in `site_content`.
export type SiteContentMap = {
  cities: City[];
  contact_options: ContactOption[];
  menu_desktop: MenuItem[];
  menu_mobile: MenuItem[];
  footer_categories: FooterGroup[];
  footer_categories_mobile: FooterGroup[];
  footer_sections_desktop: FooterGroup[];
  footer_sections_mobile: FooterGroup[];
  buy_related_links: RelatedLink[];
};
export type SiteContentKey = keyof SiteContentMap;
