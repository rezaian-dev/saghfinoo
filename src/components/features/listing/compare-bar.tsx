"use client";

// Sticky bar shown while listings are picked for comparison.
import Link from "next/link";
import { useMounted } from "@/hooks/use-mounted";
import { useCompareStore } from "@/lib/compare/store";
import { toPersianDigits } from "@/lib/format";

export default function CompareBar() {
  const mounted = useMounted();
  const ids = useCompareStore((s) => s.ids);
  const clear = useCompareStore((s) => s.clear);
  if (!mounted || ids.length === 0) return null;
  return (
    <div role="region" aria-label="مقایسه آگهی‌ها" className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-4 bg-white/95 shadow-border backdrop-blur">
      <div className="container flex items-center justify-between gap-3 py-3">
        <p className="text-sm text-gray-12">{toPersianDigits(ids.length)} آگهی برای مقایسه</p>
        <div className="flex items-center gap-2">
          <button type="button" onClick={clear} className="h-9 rounded-lg px-3 text-xs text-gray-8">پاک کردن</button>
          <Link href={`/compare?ids=${ids.join(",")}`} className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs text-white">مقایسه</Link>
        </div>
      </div>
    </div>
  );
}
