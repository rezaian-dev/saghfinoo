import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ListingsView from "@/components/features/listing/listings-view";
import { getSiteContent } from "@/lib/db/site-content";
import { listingsMetadata, parseListingQuery } from "@/lib/seo/listing-metadata";
import { decodeParam } from "@/lib/listing/labels";

type Props = { params: Promise<{ city: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const city = decodeParam((await params).city);
  const cities = await getSiteContent("cities");
  if (!cities.some((c) => c.slug === city)) return { title: "صفحه یافت نشد | سقفینو", robots: { index: false } };
  return listingsMetadata({ base: "/buy", citySlug: city, filters: parseListingQuery(await searchParams) });
}

// Buy listings for one city (e.g. /buy/tehran).
export default async function BuyCityPage({ params, searchParams }: Props) {
  const city = decodeParam((await params).city);
  const cities = await getSiteContent("cities");
  if (!cities.some((c) => c.slug === city)) notFound();
  const filters = parseListingQuery(await searchParams);
  return <ListingsView basePath="/buy" transactionType="buy" heading="املاک فروشی" city={city} filters={filters} />;
}
