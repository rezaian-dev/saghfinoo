// Metadata for buy and rent pages. Filtered and paginated variants point to the city page as canonical.
import type { Metadata } from "next";
import { getSiteContent } from "@/lib/db/site-content";
import { cityPath } from "@/lib/seo/paths";
import { toPersianDigits } from "@/lib/format";
import { hasActiveFilters, parseListingFilters, type ListingFilters } from "@/lib/listing/filters";

export async function listingsMetadata({ base, citySlug, filters }: { base: "/buy" | "/rent"; citySlug: string; filters: ListingFilters }): Promise<Metadata> {
  const { page } = filters;
  // Any filter or non-default sort makes a variant page; it is not indexed and points to the plain city page.
  const filtered = hasActiveFilters(filters) || filters.sort !== "newest";
  const cities = await getSiteContent("cities");
  const name = cities.find((c) => c.slug === citySlug)?.name ?? "ایران";
  const isBuy = base === "/buy";
  const kind = isBuy ? "خرید ملک" : "اجاره ملک";
  const pageSuffix = page > 1 ? ` - صفحه ${toPersianDigits(page)}` : "";
  const canonical = page > 1 && !filtered ? `${cityPath(base, citySlug)}?page=${page}` : cityPath(base, citySlug);
  return {
    title: `${kind} در ${name}${pageSuffix} | سقفینو`,
    description: `آگهی‌های ${isBuy ? "فروش" : "اجاره"} ملک در ${name} در سقفینو: آپارتمان، ویلا، دفتر و مغازه با قیمت و مشخصات کامل.`,
    alternates: { canonical },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

// Parses the whole listing query (filters, sort and page) from the URL.
export const parseListingQuery = (q: Record<string, string | string[] | undefined>) => parseListingFilters(q);
