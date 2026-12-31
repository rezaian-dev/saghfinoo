"use client";

// Sticky bar shown while listings are picked for comparison.
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { clearCompare, useCompareIds } from "@/lib/compare/store";
import { toPersianDigits } from "@/lib/format";

export default function CompareBar() {
  const ids = useCompareIds();
  if (ids.length === 0) return null;
  return (
    <section aria-label="مقایسه آگهی‌ها" className="fixed inset-x-0 bottom-[calc(4.0625rem+env(safe-area-inset-bottom))] z-40 border-t bg-white/95 backdrop-blur md:bottom-0">
      <div className="container flex items-center justify-between gap-3 py-3">
        <p className="text-sm text-gray-12">{toPersianDigits(ids.length)} آگهی برای مقایسه</p>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={clearCompare} className="text-gray-8">پاک کردن</Button>
          <Button asChild size="sm">
            <Link href={`/compare?ids=${ids.join(",")}`}>مقایسه</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
