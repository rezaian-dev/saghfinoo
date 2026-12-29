import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toPersianDigits } from "@/lib/format";

// Page navigation for the buy listings; keeps the current filters in the query string.
export default function BuyPagination({ basePath = "/buy", page, pages, query }: { basePath?: string; page: number; pages: number; query: string }) {
  const href = (p: number) => `${basePath}?${query}${query ? "&" : ""}page=${p}`;
  const btn = "flex size-8 items-center justify-center rounded border border-gray-4 text-gray-12";
  return (
    <nav aria-label="صفحه‌بندی" className="flex items-center justify-center gap-2">
      {page > 1 ? <Link href={href(page - 1)} className={btn} aria-label="صفحه قبل"><ChevronRight className="size-4" /></Link> : <span className={`${btn} opacity-40`}><ChevronRight className="size-4" /></span>}
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <Link key={p} href={href(p)} aria-current={p === page ? "page" : undefined} className={`${btn} ${p === page ? "border-primary text-primary" : ""}`}>
          {toPersianDigits(p)}
        </Link>
      ))}
      {page < pages ? <Link href={href(page + 1)} className={btn} aria-label="صفحه بعد"><ChevronLeft className="size-4" /></Link> : <span className={`${btn} opacity-40`}><ChevronLeft className="size-4" /></span>}
    </nav>
  );
}
