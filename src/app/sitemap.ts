import type { MetadataRoute } from "next";
import { connectDB } from "@/lib/db/mongo";
import { Listing, NewsArticle, PUBLIC_LISTING } from "@/lib/db/models";
import { PUBLISHED_NEWS } from "@/lib/db/news";
import { getSiteContent } from "@/lib/db/site-content";
import { listingPath, newsPath } from "@/lib/seo/paths";
import { absoluteUrl } from "@/lib/seo/site";

// Sitemap: static pages, city pages that have listings, published news and listing details. Built per request.
// ISR: the sitemap is regenerated hourly (and on admin edits, via the public layout revalidation).
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connectDB();
  const [cities, listings, articles] = await Promise.all([
    getSiteContent("cities"),
    Listing.find(PUBLIC_LISTING, { _id: 0, id: 1, city: 1, propertyType: 1, transactionType: 1, updatedAt: 1 }).lean(),
    NewsArticle.find(PUBLISHED_NEWS, { _id: 0, id: 1, slug: 1, updatedAt: 1, publishedAt: 1 }).lean(),
  ]);
  const cityWithListings = new Set(listings.map((l) => (l as { city?: string }).city).filter(Boolean));
  const named = cities.filter((c) => cityWithListings.has(c.slug));
  const staticPages = ["/", "/news", "/realestates", "/realators", "/about", "/contact-us", "/map"];
  const now = new Date();

  return [
    ...staticPages.map((path) => ({ url: absoluteUrl(path), lastModified: now, changeFrequency: "daily" as const, priority: path === "/" ? 1 : 0.7 })),
    ...named.flatMap((c) =>
      (["/buy", "/rent"] as const).map((base) => ({ url: absoluteUrl(`${base}/${encodeURIComponent(c.slug)}`), lastModified: now, changeFrequency: "daily" as const, priority: 0.8 })),
    ),
    ...listings.map((l) => {
      const item = l as { id: number; propertyType?: string; transactionType?: "buy" | "rent"; updatedAt?: Date };
      return { url: absoluteUrl(listingPath(item)), lastModified: item.updatedAt ?? now, changeFrequency: "weekly" as const, priority: 0.6 };
    }),
    ...articles.map((a) => {
      const item = a as { id: number; slug?: string; updatedAt?: Date; publishedAt?: Date };
      return { url: absoluteUrl(newsPath(item)), lastModified: item.updatedAt ?? item.publishedAt ?? now, changeFrequency: "monthly" as const, priority: 0.6 };
    }),
  ];
}
