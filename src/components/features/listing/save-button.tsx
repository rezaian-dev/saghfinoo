"use client";

import { useState, useTransition } from "react";
import { Bookmark } from "lucide-react";
import { toast } from "react-toastify";
import { toggleSavedListing } from "@/lib/user/saved-listings";

// Save or unsave a listing; guests get a sign-in hint from the action's error.
export default function SaveButton({ listingId, initialSaved }: { listingId: number; initialSaved: boolean }) {
  const [saved, setSaved] = useState(initialSaved);
  const [pending, startTransition] = useTransition();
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
    <button type="button" onClick={onClick} disabled={pending} aria-pressed={saved} className="inline-flex h-11 items-center gap-2 rounded-lg border border-gray-5 bg-white px-4 text-sm text-gray-12 transition-colors hover:border-primary hover:text-primary disabled:opacity-60">
      <Bookmark className={`size-4 ${saved ? "fill-primary text-primary" : ""}`} aria-hidden />
      {saved ? "ذخیره شده" : "ذخیره آگهی"}
    </button>
  );
}
