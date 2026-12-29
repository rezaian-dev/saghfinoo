import Link from "next/link";
import { ChevronDown, ChevronUp, Pencil } from "lucide-react";
import DeleteRowButton from "@/components/features/admin/delete-row-button";
import { toPersianDigits } from "@/lib/format";
import type { Resource } from "@/lib/admin/resources";
import type { CatalogDoc } from "@/lib/db/models";

type Props = { resource: Resource; rows: CatalogDoc[]; page: number; pages: number; query: URLSearchParams; sort: string; dir: "asc" | "desc" };

const text = (value: unknown) => (value === undefined || value === null || value === "" ? "—" : String(value));

// Sort links keep the other filters in the URL; clicking the active column flips the direction.
function sortHref(query: URLSearchParams, key: string, active: string, dir: "asc" | "desc") {
  const next = new URLSearchParams(query);
  next.set("sort", key);
  next.set("dir", key === active && dir === "asc" ? "desc" : "asc");
  next.delete("page");
  return `?${next.toString()}`;
}

// Desktop: sortable table. Small screens: one card per row, so nothing scrolls sideways.
export default function AdminTable({ resource, rows, page, pages, query, sort, dir }: Props) {
  const base = `/admin/${resource.table}`;
  const pageHref = (p: number) => {
    const next = new URLSearchParams(query);
    next.set("page", String(p));
    return `${base}?${next.toString()}`;
  };
  const header = (label: string, key: string) => (
    <Link href={sortHref(query, key, sort, dir)} className="inline-flex items-center gap-1 hover:text-primary">
      {label}
      {sort === key && (dir === "asc" ? <ChevronUp className="size-3.5" aria-hidden /> : <ChevronDown className="size-3.5" aria-hidden />)}
    </Link>
  );
  const label = (row: CatalogDoc) => text(row[resource.titleKey]);

  return (
    <div className="space-y-4">
      {/* Desktop and tablet */}
      <div className="hidden overflow-hidden rounded-xl border border-gray-4 bg-white shadow-border md:block">
        <table className="w-full text-right text-sm">
          <thead className="bg-gray-2 text-gray-9">
            <tr>
              <th scope="col" className="w-20 px-4 py-3 font-medium">{header("شناسه", "id")}</th>
              <th scope="col" className="px-4 py-3 font-medium">{header(resource.singular, "main")}</th>
              <th scope="col" className="px-4 py-3 font-medium">{header(resource.secondaryLabel, "secondary")}</th>
              <th scope="col" className="px-4 py-3 font-medium">وضعیت</th>
              <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">عملیات</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-14 text-center text-gray-8">موردی پیدا نشد.</td></tr>
            )}
            {rows.map((row) => (
              <tr key={String(row._id ?? row.id)} className="border-t border-gray-4 text-gray-12 transition-colors hover:bg-gray-2">
                <td className="px-4 py-3 text-gray-9">{toPersianDigits(row.id)}</td>
                <td className="max-w-[360px] px-4 py-3 font-medium"><span className="line-clamp-1">{label(row)}</span></td>
                <td className="px-4 py-3 text-gray-9">{text(row[resource.secondaryKey])}</td>
                <td className="px-4 py-3">
                  <span className={row.isSample ? "rounded-md bg-gray-3 px-2 py-1 text-xs text-gray-9" : "rounded-md bg-tint-1 px-2 py-1 text-xs text-primary"}>
                    {row.isSample ? "نمونه" : "افزوده‌شده"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Link href={`${base}/${row.id}`} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-gray-5 px-3 text-xs text-gray-12 hover:border-primary hover:text-primary">
                      <Pencil className="size-3.5" aria-hidden /> ویرایش
                    </Link>
                    <DeleteRowButton table={resource.table} id={row.id} label={label(row)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile */}
      <ul className="space-y-3 md:hidden">
        {rows.length === 0 && <li className="rounded-xl border border-gray-4 bg-white p-8 text-center text-gray-8">موردی پیدا نشد.</li>}
        {rows.map((row) => (
          <li key={String(row._id ?? row.id)} className="space-y-3 rounded-xl border border-gray-4 bg-white p-4 shadow-border">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="line-clamp-2 font-medium text-gray-12">{label(row)}</p>
                <p className="mt-1 truncate text-xs text-gray-8">{text(row[resource.secondaryKey])} · شناسه {toPersianDigits(row.id)}</p>
              </div>
              <span className={row.isSample ? "shrink-0 rounded-md bg-gray-3 px-2 py-1 text-[11px] text-gray-9" : "shrink-0 rounded-md bg-tint-1 px-2 py-1 text-[11px] text-primary"}>
                {row.isSample ? "نمونه" : "افزوده‌شده"}
              </span>
            </div>
            <div className="flex gap-2">
              <Link href={`${base}/${row.id}`} className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-md border border-gray-5 text-sm text-gray-12">
                <Pencil className="size-3.5" aria-hidden /> ویرایش
              </Link>
              <DeleteRowButton table={resource.table} id={row.id} label={label(row)} />
            </div>
          </li>
        ))}
      </ul>

      {pages > 1 && (
        <nav aria-label="صفحه‌بندی" className="flex flex-wrap items-center justify-center gap-3 text-sm">
          {page > 1 && <Link href={pageHref(page - 1)} className="rounded-md border border-gray-5 px-4 py-2 text-gray-12">قبلی</Link>}
          <span className="px-2 text-gray-9">صفحه {toPersianDigits(page)} از {toPersianDigits(pages)}</span>
          {page < pages && <Link href={pageHref(page + 1)} className="rounded-md border border-gray-5 px-4 py-2 text-gray-12">بعدی</Link>}
        </nav>
      )}
    </div>
  );
}
