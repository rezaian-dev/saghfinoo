"use client";

// Sort control for the listing results. Changing it updates the URL and resets to page 1.
import { usePathname, useRouter } from "next/navigation";
import { SORT_OPTIONS, type SortKey } from "@/lib/listing/filters";

export default function ListingSort({ value, query }: { value: SortKey; query: string }) {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <label className="flex h-9 items-center gap-2 rounded-lg border border-gray-4 bg-white px-3 text-sm text-gray-12">
      <span className="text-gray-8">مرتب‌سازی</span>
      <select
        value={value}
        onChange={(e) => {
          const p = new URLSearchParams(query);
          if (e.target.value === "newest") p.delete("sort");
          else p.set("sort", e.target.value);
          p.delete("page");
          const qs = p.toString();
          router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
        }}
        className="bg-transparent font-bold focus-visible:outline-none"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}
