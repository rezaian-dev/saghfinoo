"use client";

// Adds or removes a listing from the comparison list.
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { MAX_COMPARE } from "@/lib/compare/limits";
import { toggleCompare, useIsCompared } from "@/lib/compare/store";
import { cn } from "@/lib/utils";

export default function CompareToggle({ listingId, className }: { listingId: number; className?: string }) {
  const selected = useIsCompared(listingId);

  const onClick = () => {
    if (toggleCompare(listingId) === "full") toast.info(`حداکثر ${MAX_COMPARE} آگهی را می‌توانید مقایسه کنید`);
  };

  return (
    <Button type="button" variant="outline" size="sm" aria-pressed={selected} onClick={onClick} className={cn("h-10 whitespace-nowrap bg-white px-4", className)}>
      {selected ? "حذف از مقایسه" : "افزودن به مقایسه"}
    </Button>
  );
}
