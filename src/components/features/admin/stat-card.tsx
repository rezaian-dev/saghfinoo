import type { LucideIcon } from "lucide-react";
import { toPersianDigits } from "@/lib/format";

// Dashboard metric: icon, label and a large number, styled like the site cards.
export default function StatCard({ label, value, icon: Icon }: { label: string; value: number; icon: LucideIcon }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-gray-4 bg-white p-5 shadow-border">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-tint-1 text-primary">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-gray-8">{label}</p>
        <p className="mt-1 text-2xl font-bold text-gray-12">{toPersianDigits(value)}</p>
      </div>
    </div>
  );
}
