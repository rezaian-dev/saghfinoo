import type { Metadata } from "next";
import ComingSoonPage from "@/components/layout/coming-soon-page/coming-soon-page";

export const metadata: Metadata = { title: "آگهی‌های من | سقفینو" };

export default function Page() {
  return <ComingSoonPage title="آگهی‌های من" />;
}
