"use client";

// Owner accepts or declines a pending visit; the buyer can withdraw one.
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { cancelVisit, respondToVisit } from "@/lib/user/visit-actions";
import { notifyError } from "@/lib/toast";

export default function VisitDecisionButtons({ id, side }: { id: string; side: "incoming" | "outgoing" }) {
  const [pending, start] = useTransition();
  const run = (action: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      const res = await action();
      if (!res.ok) notifyError(res.error ?? "عملیات انجام نشد");
    });

  if (side === "outgoing") {
    return (
      <Button variant="ghost" size="sm" disabled={pending} className="text-gray-8" onClick={() => run(() => cancelVisit(id))}>
        لغو درخواست
      </Button>
    );
  }
  return (
    <div className="flex gap-2">
      <Button size="sm" disabled={pending} onClick={() => run(() => respondToVisit(id, "accepted"))}>تأیید</Button>
      <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => respondToVisit(id, "declined"))}>رد</Button>
    </div>
  );
}
