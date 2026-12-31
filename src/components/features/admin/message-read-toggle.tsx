"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { setMessageRead } from "@/lib/admin/people";

// Toggles the read state of one message; the label always describes the next action.
export default function MessageReadToggle({ id, read }: { id: string; read: boolean }) {
  const [isRead, setIsRead] = useState(read);
  const [pending, start] = useTransition();
  const toggle = () => {
    const next = !isRead;
    start(async () => {
      const res = await setMessageRead({ id, read: next });
      if (res.ok) setIsRead(next);
      else toast.error(res.error);
    });
  };
  return (
    <button type="button" onClick={toggle} disabled={pending} aria-pressed={isRead} className="inline-flex h-9 items-center rounded-lg border border-gray-5 bg-white px-3 text-xs font-medium text-gray-12 transition-colors hover:border-primary hover:text-primary disabled:opacity-60">
      {isRead ? "علامت‌گذاری به‌عنوان خوانده‌نشده" : "علامت‌گذاری به‌عنوان خوانده‌شده"}
    </button>
  );
}
