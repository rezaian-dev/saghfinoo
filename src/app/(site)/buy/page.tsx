import type { Metadata } from "next";
import ListingsView from "@/components/features/listing/listings-view";

export const metadata: Metadata = { title: "خرید ملک | سقفینو" };

// Buy page: sale listings.
export default function BuyPage({ searchParams }: { searchParams: Promise<{ city?: string; propertyType?: string; page?: string }> }) {
  return <ListingsView basePath="/buy" transactionType="buy" heading="املاک فروشی" searchParams={searchParams} />;
}
