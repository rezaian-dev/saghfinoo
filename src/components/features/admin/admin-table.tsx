import Link from "next/link";
import { toPersianDigits } from "@/lib/format";
import type { CatalogDoc } from "@/lib/db/models";
import DeleteRowButton from "@/components/features/admin/delete-row-button";

// Readable label for a row: the first text field that exists.
const labelOf = (doc: CatalogDoc) => {
  const key = ["name", "title", "address", "headline"].find((k) => typeof doc[k] === "string");
  return key ? String(doc[key]) : `#${doc.id}`;
};

// Responsive table: scrolls horizontally on small screens.
export default function AdminTable({ rows, base, table, page, pages }: { rows: CatalogDoc[]; base: string; table: string; page: number; pages: number }) {
  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-gray-4 bg-white">
        <table className="w-full min-w-[520px] text-right text-sm">
          <thead className="bg-gray-2 text-gray-9">
            <tr>
              <th className="px-4 py-3 font-medium">شناسه</th>
              <th className="px-4 py-3 font-medium">عنوان</th>
              <th className="px-4 py-3 font-medium">شهر</th>
              <th className="px-4 py-3 font-medium">نمونه</th>
              <th className="px-4 py-3 font-medium">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row._id ?? row.id)} className="border-t border-gray-4 text-gray-12">
                <td className="px-4 py-3">{toPersianDigits(row.id)}</td>
                <td className="px-4 py-3">{labelOf(row)}</td>
                <td className="px-4 py-3">{typeof row.city === "string" ? row.city : "—"}</td>
                <td className="px-4 py-3">{row.isSample ? "بله" : "خیر"}</td>
                <td className="px-4 py-3"><DeleteRowButton table={table} id={row.id} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <nav aria-label="صفحه‌بندی" className="flex items-center justify-center gap-3 text-sm">
        {page > 1 && <Link href={`${base}?page=${page - 1}`} className="rounded-md border border-gray-4 px-3 py-1">قبلی</Link>}
        <span className="text-gray-9">صفحه {toPersianDigits(page)} از {toPersianDigits(pages)}</span>
        {page < pages && <Link href={`${base}?page=${page + 1}`} className="rounded-md border border-gray-4 px-3 py-1">بعدی</Link>}
      </nav>
    </div>
  );
}
