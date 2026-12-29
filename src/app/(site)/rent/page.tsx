import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import ListingsView from "@/components/features/listing/listings-view";
import { DEFAULT_CITY } from "@/lib/seo/site";
import { cityPath } from "@/lib/seo/paths";
import { listingsMetadata, parseListingQuery } from "@/lib/seo/listing-metadata";

type SearchParams = Promise<{ city?: string; propertyType?: string; page?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const q = parseListingQuery(await searchParams);
  return listingsMetadata({ base: "/rent", citySlug: DEFAULT_CITY, ...q });
}

// Rent page: Tehran by default. Old ?city= links redirect to the city path.
export default async function RentPage({ searchParams }: { searchParams: SearchParams }) {
  const raw = await searchParams;
  if (raw.city) {
    const qs = new URLSearchParams();
    if (raw.propertyType) qs.set("propertyType", raw.propertyType);
    if (raw.page) qs.set("page", raw.page);
    const tail = qs.toString();
    permanentRedirect(`${cityPath("/rent", raw.city)}${tail ? `?${tail}` : ""}`);
  }
  const q = parseListingQuery(raw);
  return <ListingsView basePath="/rent" transactionType="rent" heading="املاک اجاره‌ای" city={DEFAULT_CITY} {...q} />;
}
