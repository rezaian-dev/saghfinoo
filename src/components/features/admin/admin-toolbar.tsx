import Link from "next/link";
import { Search, X } from "lucide-react";
import type { Resource } from "@/lib/admin/resources";

// Search and city filter as a plain GET form (works without JavaScript). Sort is kept in hidden fields.
export default function AdminToolbar({ resource, q, city, sort, dir, cities }: { resource: Resource; q: string; city: string; sort: string; dir: string; cities: { slug: string; name: string; province?: string }[] }) {
  const reset = `/admin/${resource.table}`;
  return (
    <form role="search" className="grid gap-3 rounded-xl border border-gray-4 bg-white p-3 shadow-border sm:grid-cols-[1fr_auto] md:grid-cols-[1fr_200px_auto] md:p-4">
      <input type="hidden" name="sort" value={sort} />
      <input type="hidden" name="dir" value={dir} />
      <label className="flex h-11 items-center gap-2 rounded-lg border border-gray-5 px-3 focus-within:border-primary">
        <Search className="size-4 shrink-0 text-gray-8" aria-hidden />
        <span className="sr-only">جستجو</span>
        <input name="q" defaultValue={q} placeholder={`جستجو در ${resource.title}`} className="w-full min-w-0 bg-transparent text-sm text-gray-12 outline-none placeholder:text-gray-7" />
      </label>
      {resource.hasCity && (
        <select name="city" defaultValue={city} aria-label="فیلتر شهر" className="h-11 rounded-lg border border-gray-5 bg-white px-3 text-sm text-gray-12 outline-none focus:border-primary">
          <option value="">همه شهرها</option>
          {cities.map((c) => (
            <option key={c.slug} value={c.slug}>{c.province ? `${c.name} - ${c.province}` : c.name}</option>
          ))}
        </select>
      )}
      <div className="flex gap-2">
        <button type="submit" className="h-11 flex-1 rounded-lg bg-primary px-5 text-sm font-medium text-white md:flex-none">اعمال</button>
        {(q || city) && (
          <Link href={reset} aria-label="پاک کردن فیلترها" className="inline-flex h-11 items-center gap-1 rounded-lg border border-gray-5 px-3 text-sm text-gray-12">
            <X className="size-4" aria-hidden /> پاک کردن
          </Link>
        )}
      </div>
    </form>
  );
}
