// Metadata for buy and rent pages. Filtered and paginated variants point to the city page as canonical.
import type { Metadata } from "next";
import { getSiteContent } from "@/lib/db/site-content";
import { cityPath } from "@/lib/seo/paths";
import { toPersianDigits } from "@/lib/format";

export async function listingsMetadata({ base, citySlug, propertyType, page = 1 }: { base: "/buy" | "/rent"; citySlug: string; propertyType?: string; page?: number }): Promise<Metadata> {
  const cities = await getSiteContent("cities");
  const name = cities.find((c) => c.slug === citySlug)?.name ?? "ایران";
  const isBuy = base === "/buy";
  const kind = isBuy ? "خرید ملک" : "اجاره ملک";
  const pageSuffix = page > 1 ? ` - صفحه ${toPersianDigits(page)}` : "";
  const canonical = page > 1 && !propertyType ? `${cityPath(base, citySlug)}?page=${page}` : cityPath(base, citySlug);
  return {
    title: `${kind} در ${name}${pageSuffix} | سقفینو`,
    description: `آگهی‌های ${isBuy ? "فروش" : "اجاره"} ملک در ${name} در سقفینو: آپارتمان، ویلا، دفتر و مغازه با قیمت و مشخصات کامل.`,
    alternates: { canonical },
    robots: propertyType ? { index: false, follow: true } : undefined,
  };
}

// Query values from the URL: a positive page number and an optional property type.
export const parseListingQuery = (q: { propertyType?: string; page?: string }) => ({
  propertyType: q.propertyType || undefined,
  page: Math.max(1, Number(q.page) || 1),
});
