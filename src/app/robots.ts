import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo/site";

// Crawl rules: public pages are open; admin, API, account and registration pages stay out of search.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/profile", "/login", "/register"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
