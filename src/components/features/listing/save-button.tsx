"use client";

import { useEffect, useState, useTransition } from "react";
import { Bookmark } from "lucide-react";
import { toast } from "sonner";
import { isListingSaved, toggleSavedListing } from "@/lib/user/saved-listings";
import { cn } from "@/lib/utils";

// Save or unsave a listing; guests get a sign-in hint from the action's error.
// The saved state is read after mount, so the listing page itself can be statically generated.
export default function SaveButton({ listingId, iconOnly = false, className }: { listingId: number; iconOnly?: boolean; className?: string }) {
  const [saved, setSaved] = useState<boolean | null>(null);
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    let alive = true;
    isListingSaved(listingId).then((value) => alive && setSaved(value));
    return () => {
      alive = false;
    };
  }, [listingId]);
  const onClick = () =>
    startTransition(async () => {
      const res = await toggleSavedListing(listingId);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setSaved(res.saved);
      toast.success(res.saved ? "آگهی ذخیره شد" : "از فهرست ذخیره‌ها حذف شد");
    });
  if (iconOnly) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={pending || saved === null}
        aria-pressed={saved === true}
        aria-label={saved ? "حذف از ذخیره‌ها" : "ذخیره آگهی"}
        className={cn(
          "grid size-9 place-items-center rounded-full bg-white/95 text-gray-11 shadow-md backdrop-blur transition-all duration-200 hover:scale-105 hover:text-primary active:scale-95 disabled:opacity-60",
          saved && "text-primary",
          className,
        )}
      >
        <Bookmark className={cn("size-4 transition-transform duration-200", saved && "fill-current")} aria-hidden />
      </button>
    );
  }
  return (
    <button type="button" onClick={onClick} disabled={pending || saved === null} aria-pressed={saved === true} className={cn("inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-gray-5 bg-white px-4 text-sm text-gray-12 transition-colors hover:border-primary hover:text-primary disabled:opacity-60", className)}>
      <Bookmark className={`size-4 ${saved ? "fill-primary text-primary" : ""}`} aria-hidden />
      {saved ? "ذخیره شده" : "ذخیره آگهی"}
    </button>
  );
}
