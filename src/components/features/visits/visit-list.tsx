// Visit requests for one side (incoming or outgoing). Server component; buttons are client islands.
import { Badge } from "@/components/ui/badge";
import VisitDecisionButtons from "@/components/features/visits/visit-decision-buttons";
import type { VisitItem } from "@/lib/user/alert-queries";
import { VISIT_SLOTS, type VisitSlot } from "@/lib/user/alert-constants";

const STATUS: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "در انتظار", variant: "secondary" },
  accepted: { label: "تأیید شده", variant: "default" },
  declined: { label: "رد شده", variant: "destructive" },
  cancelled: { label: "لغو شده", variant: "outline" },
};

// Persian date from a Tehran day key, for example "۱۴۰۵/۱۰/۰۵" style is avoided; the weekday and day are clearer.
const dayText = (key: string) =>
  new Intl.DateTimeFormat("fa-IR", { timeZone: "Asia/Tehran", weekday: "long", day: "numeric", month: "long" }).format(new Date(`${key}T12:00:00+03:30`));

export default function VisitList({ items, side, emptyText }: { items: VisitItem[]; side: "incoming" | "outgoing"; emptyText: string }) {
  if (items.length === 0) return <p className="text-sm text-gray-8">{emptyText}</p>;
  return (
    <ul className="flex flex-col gap-3">
      {items.map((v) => {
        const status = STATUS[v.status] ?? STATUS.pending;
        return (
          <li key={v.id} className="flex flex-col gap-3 rounded-xl border bg-white p-4 shadow-border sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-sm font-bold text-gray-12">{v.listingTitle}</span>
              <span className="text-xs text-gray-8">
                {dayText(v.date)} · {VISIT_SLOTS[v.slot as VisitSlot]}
              </span>
              {v.note && <span className="text-xs text-gray-11">{v.note}</span>}
            </div>
            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <Badge variant={status.variant}>{status.label}</Badge>
              {v.status === "pending" && <VisitDecisionButtons id={v.id} side={side} />}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
