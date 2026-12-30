import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import ListingsView from "@/components/features/listing/listings-view";
import { DEFAULT_CITY } from "@/lib/seo/site";
import { cityPath } from "@/lib/seo/paths";
import { listingsMetadata, parseListingQuery } from "@/lib/seo/listing-metadata";
import { filtersToQuery } from "@/lib/listing/filters";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const filters = parseListingQuery(await searchParams);
  return listingsMetadata({ base: "/rent", citySlug: DEFAULT_CITY, filters });
}

// Rent page: Tehran by default. Old ?city= links redirect to the city path.
export default async function RentPage({ searchParams }: { searchParams: SearchParams }) {
  const raw = await searchParams;
  const filters = parseListingQuery(raw);
  if (raw.city) {
    const tail = filtersToQuery(filters, { withPage: true });
    permanentRedirect(`${cityPath("/rent", String(raw.city))}${tail ? `?${tail}` : ""}`);
  }
  return <ListingsView basePath="/rent" transactionType="rent" heading="املاک اجاره‌ای" city={DEFAULT_CITY} filters={filters} />;
}
