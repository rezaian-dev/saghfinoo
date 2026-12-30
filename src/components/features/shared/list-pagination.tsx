import Link from "next/link";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/utils";

// Numbered pagination shared by listings and advisors. Keeps the current query string and uses client navigation.
// Shows first, last and a window around the current page, with ellipses in between.
function pageItems(page: number, pages: number): (number | "gap")[] {
  const set = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages));
  const sorted = [...set].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("gap");
    out.push(p);
  });
  return out;
}

export default function ListPagination({ basePath, page, pages, query = "" }: { basePath: string; page: number; pages: number; query?: string }) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const params = new URLSearchParams(query);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return `${basePath}${qs ? `?${qs}` : ""}`;
  };
  const nav = "flex size-10 items-center justify-center rounded-lg";
  const arrow = (dir: "prev" | "next") => {
    const target = dir === "prev" ? page - 1 : page + 1;
    const disabled = dir === "prev" ? page <= 1 : page >= pages;
    const Icon = dir === "prev" ? ChevronRight : ChevronLeft;
    const label = dir === "prev" ? "صفحه قبل" : "صفحه بعد";
    if (disabled) {
      return <span aria-disabled className={cn(buttonVariants({ variant: "outline", size: "icon" }), nav, "pointer-events-none opacity-40")}><Icon className="size-4" aria-hidden /><span className="sr-only">{label}</span></span>;
    }
    return (
      <Link href={href(target)} rel={dir === "prev" ? "prev" : "next"} aria-label={label} className={cn(buttonVariants({ variant: "outline", size: "icon" }), nav, "transition-colors hover:border-primary hover:text-primary")}>
        <Icon className="size-4" aria-hidden />
      </Link>
    );
  };

  return (
    <nav aria-label="صفحه‌بندی" className="flex flex-col items-center gap-3">
      <ul className="flex items-center gap-1.5">
        <li>{arrow("prev")}</li>
        {pageItems(page, pages).map((item, i) =>
          item === "gap" ? (
            <li key={`gap-${i}`} aria-hidden className="flex size-10 items-center justify-center text-gray-8"><MoreHorizontal className="size-4" /></li>
          ) : (
            <li key={item}>
              <Link
                href={href(item)}
                aria-current={item === page ? "page" : undefined}
                className={cn(
                  buttonVariants({ variant: item === page ? "default" : "ghost", size: "icon" }),
                  nav,
                  "text-sm font-bold tabular-nums",
                  item !== page && "text-gray-12 hover:bg-gray-2",
                )}
              >
                {toPersianDigits(item)}
              </Link>
            </li>
          ),
        )}
        <li>{arrow("next")}</li>
      </ul>
      <p className="text-xs text-gray-8">صفحه {toPersianDigits(page)} از {toPersianDigits(pages)}</p>
    </nav>
  );
}
