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
  return listingsMetadata({ base: "/rent", citySlug: city, filters: parseListingQuery(await searchParams) });
}

// Rent listings for one city (e.g. /rent/tehran).
export default async function RentCityPage({ params, searchParams }: Props) {
  const city = decodeParam((await params).city);
  const cities = await getSiteContent("cities");
  if (!cities.some((c) => c.slug === city)) notFound();
  const filters = parseListingQuery(await searchParams);
  return <ListingsView basePath="/rent" transactionType="rent" heading="املاک اجاره‌ای" city={city} filters={filters} />;
}
