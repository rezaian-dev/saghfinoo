"use client";

// Sort control for the listing results. Changing it updates the URL and resets to page 1.
import { usePathname, useRouter } from "next/navigation";
import SelectField from "@/components/features/shared/select-field";
import { SORT_OPTIONS, type SortKey } from "@/lib/listing/filters";

export default function ListingSort({ value, query }: { value: SortKey; query: string }) {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <div className="flex items-center gap-2">
      <span id="sort-label" className="text-sm text-gray-8">مرتب‌سازی</span>
      <div className="w-44">
        <SelectField
          aria-label="مرتب‌سازی آگهی‌ها"
          value={value}
          options={SORT_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          onValueChange={(next) => {
            const p = new URLSearchParams(query);
            if (next === "newest") p.delete("sort");
            else p.set("sort", next);
            p.delete("page");
            const qs = p.toString();
            router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
          }}
        />
      </div>
    </div>
  );
}
