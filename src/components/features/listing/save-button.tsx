"use client";

import { useEffect, useState, useTransition } from "react";
import { Bookmark } from "lucide-react";
import { toast } from "react-toastify";
import { isListingSaved, toggleSavedListing } from "@/lib/user/saved-listings";

// Save or unsave a listing; guests get a sign-in hint from the action's error.
// The saved state is read after mount, so the listing page itself can be statically generated.
export default function SaveButton({ listingId }: { listingId: number }) {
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
  return (
    <button type="button" onClick={onClick} disabled={pending || saved === null} aria-pressed={saved === true} className="inline-flex h-11 items-center gap-2 rounded-lg border border-gray-5 bg-white px-4 text-sm text-gray-12 transition-colors hover:border-primary hover:text-primary disabled:opacity-60">
      <Bookmark className={`size-4 ${saved ? "fill-primary text-primary" : ""}`} aria-hidden />
      {saved ? "ذخیره شده" : "ذخیره آگهی"}
    </button>
  );
}
