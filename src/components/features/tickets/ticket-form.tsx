"use client";

import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createTicket } from "@/lib/user/ticket-actions";
import { TICKET_CATEGORIES } from "@/lib/user/alert-constants";
import SelectField from "@/components/features/shared/select-field";

type State = { error?: string };

// New support ticket. On success it opens the ticket thread.
export default function TicketForm() {
  const router = useRouter();
  const [state, action, pending] = useActionState<State, FormData>(async (_prev, fd) => {
    const res = await createTicket({
      subject: String(fd.get("subject") ?? ""),
      category: String(fd.get("category") ?? ""),
      body: String(fd.get("body") ?? ""),
    });
    if (!res.ok) return { error: res.error };
    toast.success("تیکت شما ثبت شد.");
    if (res.id) router.push(`/profile/tickets/${res.id}`);
    return {};
  }, {});

  return (
    <form action={action} className="grid gap-4 rounded-xl border border-gray-4 bg-white p-5 shadow-border">
      <h2 className="font-bold text-gray-12">تیکت جدید</h2>
      <label className="grid gap-1.5 text-sm text-gray-11">
        موضوع
        <Input name="subject" required maxLength={120} className="h-11 rounded-xl" />
      </label>
      <div className="grid gap-1.5 text-sm text-gray-11">
        <span>دسته‌بندی</span>
        <SelectField name="category" aria-label="دسته‌بندی" placeholder="انتخاب دسته‌بندی" options={Object.entries(TICKET_CATEGORIES).map(([value, label]) => ({ value, label }))} />
      </div>
      <label className="grid gap-1.5 text-sm text-gray-11">
        متن پیام
        <Textarea name="body" required rows={5} maxLength={2000} className="resize-none rounded-xl" />
      </label>
      {state.error ? <p role="alert" className="text-sm text-destructive">{state.error}</p> : null}
      <Button type="submit" disabled={pending} className="h-11 rounded-xl">
        {pending ? "در حال ثبت…" : "ثبت تیکت"}
      </Button>
    </form>
  );
}
