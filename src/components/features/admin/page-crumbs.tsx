import type { Table } from "@/lib/admin/resources";
import Breadcrumb from "@/components/features/shared/breadcrumb";

// Breadcrumb trail for the form pages (list / current page).
export default function PageCrumbs({ table, title, current }: { table: Table; title: string; current: string }) {
  return (
    <Breadcrumb items={[{ label: title, href: `/admin/${table}` }, { label: current }]} />
  );
}
