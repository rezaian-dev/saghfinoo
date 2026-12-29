import Link from "next/link";
import { Pencil } from "lucide-react";
import DeleteRowButton from "@/components/features/admin/delete-row-button";
import { toPersianDigits } from "@/lib/format";
import type { Resource } from "@/lib/admin/resources";
import type { CatalogDoc } from "@/lib/db/models";

// Responsive table: horizontal scroll on small screens; edit and delete per row.
export default function AdminTable({ resource, rows, page, pages, baseQuery }: { resource: Resource; rows: CatalogDoc[]; page: number; pages: number; baseQuery: string }) {
  const base = `/admin/${resource.table}`;
  const pageHref = (p: number) => `${base}?${baseQuery}${baseQuery ? "&" : ""}page=${p}`;
  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-gray-4 bg-white shadow-border">
        <table className="w-full min-w-[560px] text-right text-sm">
          <thead className="bg-gray-2 text-gray-9">
            <tr>
              <th className="px-4 py-3 font-medium">شناسه</th>
              <th className="px-4 py-3 font-medium">{resource.singular}</th>
              <th className="px-4 py-3 font-medium">شهر</th>
              <th className="px-4 py-3 font-medium">نمونه</th>
              <th className="px-4 py-3 font-medium">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-gray-8">موردی پیدا نشد.</td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={String(row._id ?? row.id)} className="border-t border-gray-4 text-gray-12 hover:bg-gray-2">
                <td className="px-4 py-3 text-gray-9">{toPersianDigits(row.id)}</td>
                <td className="max-w-[320px] truncate px-4 py-3 font-medium">{String(row[resource.titleKey] ?? `#${row.id}`)}</td>
                <td className="px-4 py-3">{typeof row.city === "string" ? row.city : "—"}</td>
                <td className="px-4 py-3">
                  <span className={row.isSample ? "rounded-md bg-tint-1 px-2 py-1 text-xs text-primary" : "text-gray-8"}>{row.isSample ? "نمونه" : "—"}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Link href={`${base}/${row.id}`} className="inline-flex items-center gap-1 rounded-md border border-gray-5 px-2 py-1 text-xs text-gray-12 hover:border-primary hover:text-primary">
                      <Pencil className="size-3.5" aria-hidden /> ویرایش
                    </Link>
                    <DeleteRowButton table={resource.table} id={row.id} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <nav aria-label="صفحه‌بندی" className="flex items-center justify-center gap-3 text-sm">
        {page > 1 && <Link href={pageHref(page - 1)} className="rounded-md border border-gray-5 px-3 py-1.5">قبلی</Link>}
        <span className="text-gray-9">صفحه {toPersianDigits(page)} از {toPersianDigits(pages)}</span>
        {page < pages && <Link href={pageHref(page + 1)} className="rounded-md border border-gray-5 px-3 py-1.5">بعدی</Link>}
      </nav>
    </div>
  );
}
