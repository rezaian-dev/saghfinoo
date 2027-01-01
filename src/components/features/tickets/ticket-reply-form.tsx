"use client";

import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { replyToTicket } from "@/lib/user/ticket-actions";

type State = { error?: string };

// Reply box for the user side of a ticket. Hidden when the ticket is closed.
export default function TicketReplyForm({ ticketId }: { ticketId: string }) {
  const router = useRouter();
  const [state, action, pending] = useActionState<State, FormData>(async (_prev, fd) => {
    const res = await replyToTicket({ ticketId, body: String(fd.get("body") ?? "") });
    if (!res.ok) return { error: res.error };
    router.refresh();
    return {};
  }, {});

  return (
    <form action={action} className="grid gap-3">
      <label className="grid gap-1.5 text-sm text-gray-11">
        پاسخ شما
        <Textarea name="body" required rows={3} maxLength={2000} className="resize-none rounded-xl" />
      </label>
      {state.error ? <p role="alert" className="text-sm text-destructive">{state.error}</p> : null}
      <Button type="submit" disabled={pending} className="h-11 justify-self-start rounded-xl px-6">
        {pending ? "در حال ارسال…" : "ارسال پاسخ"}
      </Button>
    </form>
  );
}
