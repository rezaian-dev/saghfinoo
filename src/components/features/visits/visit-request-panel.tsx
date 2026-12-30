"use client";

// Visit request entry point. The form code (react-hook-form, zod) loads only after the user opens it.
import { lazy, Suspense, useState } from "react";
import { CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const VisitRequestForm = lazy(() => import("@/components/features/visits/visit-request-form"));

export default function VisitRequestPanel({ listingId }: { listingId: number }) {
  const [open, setOpen] = useState(false);
  if (open) {
    return (
      <Suspense fallback={<Skeleton className="h-80 rounded-xl" />}>
        <VisitRequestForm listingId={listingId} />
      </Suspense>
    );
  }
  return (
    <section aria-labelledby="visit-title" className="flex flex-col gap-3 rounded-xl border bg-white p-5 shadow-border">
      <h2 id="visit-title" className="flex items-center gap-2 text-lg font-bold text-gray-12">
        <CalendarClock className="size-5 text-primary" aria-hidden />
        درخواست بازدید
      </h2>
      <p className="text-sm text-gray-8">روز و بازه‌ی دلخواه را انتخاب کنید. مالک آگهی درخواست را تأیید یا رد می‌کند.</p>
      <Button type="button" variant="outline" className="h-11 rounded-lg" onClick={() => setOpen(true)}>
        انتخاب روز و بازه
      </Button>
    </section>
  );
}
