import Link from "next/link";
import { toPersianDigits } from "@/lib/format";

// Previous / next links that keep the other search parameters.
export default function AdminPager({ basePath, params, page, pages }: { basePath: string; params: Record<string, string | undefined>; page: number; pages: number }) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    sp.set("page", String(p));
    return `${basePath}?${sp.toString()}`;
  };
  return (
    <nav aria-label="صفحه‌بندی" className="flex items-center justify-center gap-3 text-sm">
      {page > 1 ? <Link href={href(page - 1)} className="rounded-lg border border-gray-5 bg-white px-4 py-2 text-gray-12 hover:border-primary hover:text-primary">قبلی</Link> : <span className="rounded-lg border border-gray-4 px-4 py-2 text-gray-7">قبلی</span>}
      <span className="text-gray-8">صفحه {toPersianDigits(page)} از {toPersianDigits(pages)}</span>
      {page < pages ? <Link href={href(page + 1)} className="rounded-lg border border-gray-5 bg-white px-4 py-2 text-gray-12 hover:border-primary hover:text-primary">بعدی</Link> : <span className="rounded-lg border border-gray-4 px-4 py-2 text-gray-7">بعدی</span>}
    </nav>
  );
}
