import type { Metadata } from "next";
import MapExplorer from "@/components/features/map/map-explorer";
import { SITE_NAME } from "@/lib/seo/site";
import Breadcrumb from "@/components/features/shared/breadcrumb";

export const metadata: Metadata = {
  title: `نقشه املاک | ${SITE_NAME}`,
  description: "جست‌وجوی آگهی‌های ملک روی نقشه؛ محدوده‌ی دلخواه خود را ببینید و آگهی‌های آن را فوراً مقایسه کنید.",
  alternates: { canonical: "/map" },
};

// Map search: the page is static; listings load in the browser for the visible area.
export default function MapPage() {
  return (
    <main className="container flex flex-col gap-4 pb-10 pt-23.25">
      <Breadcrumb items={[{ label: "نقشه املاک" }]} />
      <h1 className="text-2xl font-bold text-gray-12">نقشه املاک</h1>
      <MapExplorer />
    </main>
  );
}
