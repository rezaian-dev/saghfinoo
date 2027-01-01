import { Badge } from "@/components/ui/badge";
import { TICKET_STATUS_LABELS, type TicketStatus } from "@/lib/user/alert-constants";
import { cn } from "@/lib/utils";

const TONE: Record<TicketStatus, string> = {
  open: "bg-tint-1 text-primary",
  answered: "bg-green-50 text-green-700",
  closed: "bg-gray-3 text-gray-11",
};

export default function TicketStatusBadge({ status }: { status: TicketStatus }) {
  return <Badge className={cn("rounded-full border-transparent font-medium", TONE[status])}>{TICKET_STATUS_LABELS[status]}</Badge>;
}
