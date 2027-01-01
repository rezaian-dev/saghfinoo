"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { setListingModeration } from "@/lib/admin/moderation";

// Shows or hides one listing on the public site; the label describes the next action.
export default function ModerationToggle({ id, hidden }: { id: number; hidden: boolean }) {
  const [isHidden, setIsHidden] = useState(hidden);
  const [pending, start] = useTransition();
  const toggle = () => {
    const next = !isHidden;
    start(async () => {
      const res = await setListingModeration({ id, status: next ? "hidden" : "approved" });
      if (res.ok) {
        setIsHidden(next);
        toast.success(next ? "آگهی از سایت پنهان شد." : "آگهی دوباره نمایش داده می‌شود.");
      } else {
        toast.error(res.error);
      }
    });
  };
  return (
    <button type="button" onClick={toggle} disabled={pending} className="inline-flex h-9 items-center rounded-lg border border-gray-5 bg-white px-3 text-xs font-medium text-gray-12 transition-colors hover:border-primary hover:text-primary disabled:opacity-60">
      {isHidden ? "نمایش در سایت" : "پنهان کردن از سایت"}
    </button>
  );
}
