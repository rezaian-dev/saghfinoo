import type { Metadata } from "next";
import ComingSoonPage from "@/components/layout/coming-soon-page/coming-soon-page";

export const metadata: Metadata = { title: "درباره ما | سقفینو" };

export default function Page() {
  return <ComingSoonPage title="درباره ما" />;
}
