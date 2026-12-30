"use client";

// Visit request for one listing: a day in the next week and a time slot. Days are built after mount so server HTML and the browser agree.
import { useSyncExternalStore, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Field } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { VISIT_SLOTS, type VisitSlot } from "@/lib/user/alert-constants";
import { visitRequestSchema } from "@/lib/user/alert-schemas";
import { createVisitRequest } from "@/lib/user/visit-actions";
import { visitDayWindow } from "@/lib/user/visit-dates";
import { notifyError, notifySuccess } from "@/lib/toast";

type FormValues = { date: string; slot: VisitSlot; note?: string };
const formSchema = visitRequestSchema.omit({ listingId: true });

const noopSubscribe = () => () => {};

// Persian label for a Tehran day key, for example "شنبه ۵ دی".
const dayLabel = (key: string) =>
  new Intl.DateTimeFormat("fa-IR", { timeZone: "Asia/Tehran", weekday: "long", day: "numeric", month: "long" }).format(new Date(`${key}T12:00:00+03:30`));

export default function VisitRequestForm({ listingId }: { listingId: number }) {
  const [pending, start] = useTransition();
  const { control, register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { date: "", slot: "morning", note: "" },
  });

  // Empty on the server; the day list fills in on the client without a setState-in-effect.
  const daysKey = useSyncExternalStore(noopSubscribe, () => visitDayWindow().join(","), () => "");
  const days = daysKey ? daysKey.split(",") : null;

  const onSubmit = handleSubmit((values) =>
    start(async () => {
      const res = await createVisitRequest({ listingId, ...values });
      if (!res.ok) {
        notifyError(res.error);
        return;
      }
      notifySuccess("درخواست بازدید ثبت شد؛ نتیجه را در «درخواست‌های بازدید» می‌بینید");
      reset({ date: "", slot: "morning", note: "" });
    }),
  );

  return (
    <form onSubmit={onSubmit} aria-label="درخواست بازدید" className="flex flex-col gap-4 rounded-xl border bg-white p-5 shadow-border">
      <h2 className="flex items-center gap-2 text-lg font-bold text-gray-12">
        <CalendarClock className="size-5 text-primary" aria-hidden />
        درخواست بازدید
      </h2>
      <p className="text-sm text-gray-8">روز و بازه‌ی دلخواه را انتخاب کنید. مالک آگهی درخواست را تأیید یا رد می‌کند.</p>

      {days === null ? (
        <Skeleton className="h-11 w-full rounded-lg" />
      ) : (
        <Field data-invalid={!!errors.date}>
          <Label htmlFor="visit-date">روز بازدید</Label>
          <Controller
            control={control}
            name="date"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange} disabled={pending}>
                <SelectTrigger id="visit-date" aria-invalid={!!errors.date} className="h-11 w-full rounded-lg bg-white">
                  <SelectValue placeholder="انتخاب روز" />
                </SelectTrigger>
                <SelectContent>
                  {days.map((key) => (
                    <SelectItem key={key} value={key}>{dayLabel(key)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.date && <p className="text-xs text-destructive" role="alert">{errors.date.message}</p>}
        </Field>
      )}

      <Controller
        control={control}
        name="slot"
        render={({ field }) => (
          <RadioGroup value={field.value} onValueChange={field.onChange} disabled={pending} aria-label="بازه زمانی" className="gap-2">
            {(Object.keys(VISIT_SLOTS) as VisitSlot[]).map((slot) => (
              <Label key={slot} htmlFor={`slot-${slot}`} className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 font-normal has-[[data-state=checked]]:border-primary">
                <RadioGroupItem value={slot} id={`slot-${slot}`} />
                {VISIT_SLOTS[slot]}
              </Label>
            ))}
          </RadioGroup>
        )}
      />

      <Field>
        <Label htmlFor="visit-note">یادداشت (اختیاری)</Label>
        <Textarea id="visit-note" rows={3} maxLength={300} disabled={pending} className="rounded-lg bg-white" {...register("note")} />
      </Field>

      <Button type="submit" disabled={pending || days === null} className="h-11 rounded-lg">
        ثبت درخواست بازدید
      </Button>
    </form>
  );
}
