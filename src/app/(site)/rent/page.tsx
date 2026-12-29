import type { Metadata } from "next";
import ListingsView from "@/components/features/listing/listings-view";

export const metadata: Metadata = { title: "اجاره ملک | سقفینو" };

// Rent page: rental listings, same layout and filters as the buy page.
export default function RentPage({ searchParams }: { searchParams: Promise<{ city?: string; propertyType?: string; page?: string }> }) {
  return <ListingsView basePath="/rent" transactionType="rent" heading="املاک اجاره‌ای" searchParams={searchParams} />;
}
