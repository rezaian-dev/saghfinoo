import Link from "next/link";
import type { Table } from "@/lib/admin/resources";

// Breadcrumb trail for the form pages (list / current page).
export default function PageCrumbs({ table, title, current }: { table: Table; title: string; current: string }) {
  return (
    <nav aria-label="مسیر صفحه" className="flex flex-wrap items-center gap-2 text-sm text-gray-8">
      <Link href={`/admin/${table}`} className="hover:text-primary">{title}</Link>
      <span aria-hidden>/</span>
      <span className="text-gray-12">{current}</span>
    </nav>
  );
}
