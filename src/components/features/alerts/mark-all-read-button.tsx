"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { markAllNotificationsRead } from "@/lib/user/alert-actions";
import { notifyError } from "@/lib/toast";

export default function MarkAllReadButton({ disabled }: { disabled: boolean }) {
  const [pending, start] = useTransition();
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={disabled || pending}
      onClick={() =>
        start(async () => {
          const res = await markAllNotificationsRead();
          if (!res.ok) notifyError(res.error);
        })
      }
    >
      همه را خوانده شده علامت بزن
    </Button>
  );
}
