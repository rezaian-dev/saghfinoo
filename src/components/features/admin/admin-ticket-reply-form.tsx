"use client";

import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { adminReplyToTicket } from "@/lib/user/ticket-actions";

type State = { error?: string };

export default function AdminTicketReplyForm({ ticketId }: { ticketId: string }) {
  const router = useRouter();
  const [state, action, pending] = useActionState<State, FormData>(async (_prev, fd) => {
    const res = await adminReplyToTicket({ ticketId, body: String(fd.get("body") ?? "") });
    if (!res.ok) return { error: res.error };
    router.refresh();
    return {};
  }, {});

  return (
    <form action={action} className="grid gap-3 rounded-xl border border-gray-4 bg-white p-5 shadow-border">
      <label className="grid gap-1.5 text-sm text-gray-11">
        پاسخ پشتیبانی
        <Textarea name="body" required rows={4} maxLength={2000} className="resize-none rounded-xl" />
      </label>
      {state.error ? <p role="alert" className="text-sm text-destructive">{state.error}</p> : null}
      <Button type="submit" disabled={pending} className="h-11 justify-self-start rounded-xl px-6">
        {pending ? "در حال ارسال…" : "ارسال پاسخ"}
      </Button>
    </form>
  );
}
