"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import SelectField from "@/components/features/shared/select-field";
import { setTicketStatus } from "@/lib/user/ticket-actions";
import { TICKET_STATUS_LABELS, TICKET_STATUSES, type TicketStatus } from "@/lib/user/alert-constants";

// Staff changes a ticket's status; the server validates the value and checks the admin role.
export default function TicketStatusSelect({ ticketId, status }: { ticketId: string; status: TicketStatus }) {
  const [pending, start] = useTransition();
  return (
    <SelectField
      aria-label="وضعیت تیکت"
      defaultValue={status}
      disabled={pending}
      options={TICKET_STATUSES.map((s) => ({ value: s, label: TICKET_STATUS_LABELS[s] }))}
      onValueChange={(value) =>
        start(async () => {
          const res = await setTicketStatus({ ticketId, status: value });
          if (res.ok) toast.success("وضعیت تیکت به‌روز شد.");
          else toast.error(res.error);
        })
      }
    />
  );
}
