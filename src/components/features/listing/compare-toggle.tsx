"use client";

// Adds or removes a listing from the comparison list. Renders the same label on server and first client render.
import { toast } from "react-toastify";
import { useMounted } from "@/hooks/use-mounted";
import { MAX_COMPARE } from "@/lib/compare/limits";
import { useCompareStore } from "@/lib/compare/store";

export default function CompareToggle({ listingId, className = "" }: { listingId: number; className?: string }) {
  const mounted = useMounted();
  const selected = useCompareStore((s) => s.ids.includes(listingId));

  const onClick = () => {
    const result = useCompareStore.getState().toggle(listingId);
    if (result === "full") toast.info(`حداکثر ${MAX_COMPARE} آگهی را می‌توانید مقایسه کنید`);
  };

  return (
    <button type="button" onClick={onClick} aria-pressed={mounted && selected}
      className={`inline-flex h-9 items-center gap-1 rounded-lg bg-white px-3 text-xs text-gray-12 shadow-border ${className}`}>
      {mounted && selected ? "حذف از مقایسه" : "افزودن به مقایسه"}
    </button>
  );
}
