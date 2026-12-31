import Link from "next/link";
import { ChevronLeft, Home } from "lucide-react";
import { cn } from "@/lib/utils";

export type Crumb = { label: string; href?: string };

// Breadcrumb trail used on every inner page. The home icon comes first, the last item is the current page
// (not a link, marked with aria-current), and the chevrons point in the reading direction (RTL: left).
export default function Breadcrumb({ items, className }: { items: Crumb[]; className?: string }) {
  const trail: Crumb[] = [{ label: "صفحه اصلی", href: "/" }, ...items];
  return (
    <nav aria-label="مسیر صفحه" className={cn("min-w-0", className)}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm">
        {trail.map((item, i) => {
          const isLast = i === trail.length - 1;
          return (
            <li key={`${i}-${item.label}`} className="flex min-w-0 items-center gap-1.5">
              {i > 0 && <ChevronLeft className="size-3.5 shrink-0 text-gray-7" aria-hidden />}
              {i === 0 ? (
                <Link
                  href="/"
                  aria-label="صفحه اصلی"
                  className="flex size-7 shrink-0 items-center justify-center rounded-full border border-gray-4 bg-white text-gray-11 shadow-border transition-colors hover:border-primary hover:text-primary"
                >
                  <Home className="size-3.5" aria-hidden />
                </Link>
              ) : isLast || !item.href ? (
                <span aria-current={isLast ? "page" : undefined} className={cn("truncate", isLast ? "font-medium text-gray-12" : "text-gray-8")}>
                  {item.label}
                </span>
              ) : (
                <Link href={item.href} className="truncate text-gray-8 transition-colors hover:text-primary">
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
