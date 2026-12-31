"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { sendContactMessage } from "@/lib/contact/actions";
import { contactSchema } from "@/lib/contact/schema";

type Values = { name: string; phone: string; message: string };
type Office = { id: number; name: string };
const inputClass = "h-11 w-full rounded-lg border border-gray-5 bg-white px-3 text-sm text-gray-12 outline-none focus:border-primary aria-invalid:border-shade-1";

// Contact form with the same rules as the server action.
export default function ContactForm({ office }: { office?: Office }) {
  const [done, setDone] = useState(false);
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(contactSchema) });
  const onSubmit = handleSubmit(async (values) => {
    const res = await sendContactMessage(office ? { ...values, officeId: office.id, officeName: office.name } : values);
    if (!res.ok) {
      setError("root", { message: res.error });
      return;
    }
    toast.success("پیام شما ثبت شد");
    reset();
    setDone(true);
  });

  if (done) return <p role="status" className="rounded-xl border border-gray-4 bg-white p-6 text-gray-12">پیام شما ثبت شد. به‌زودی با شما تماس می‌گیریم.</p>;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 rounded-2xl border border-gray-4 bg-white p-5 shadow-border sm:p-6">
      {office && <p className="text-sm text-gray-8">پیام شما مستقیماً برای <span className="font-bold text-gray-12">{office.name}</span> ارسال می‌شود.</p>}
      <label className="grid gap-1.5 text-sm text-gray-12">نام و نام خانوادگی
        <input className={inputClass} aria-invalid={Boolean(errors.name)} {...register("name")} />
        {errors.name && <span className="text-xs text-shade-1">{errors.name.message}</span>}
      </label>
      <label className="grid gap-1.5 text-sm text-gray-12">شماره موبایل
        <input inputMode="numeric" className={inputClass} placeholder="09121234567" aria-invalid={Boolean(errors.phone)} {...register("phone")} />
        {errors.phone && <span className="text-xs text-shade-1">{errors.phone.message}</span>}
      </label>
      <label className="grid gap-1.5 text-sm text-gray-12">پیام
        <textarea rows={5} className="w-full rounded-lg border border-gray-5 bg-white px-3 py-2 text-sm text-gray-12 outline-none focus:border-primary aria-invalid:border-shade-1" aria-invalid={Boolean(errors.message)} {...register("message")} />
        {errors.message && <span className="text-xs text-shade-1">{errors.message.message}</span>}
      </label>
      {errors.root?.message && <p role="alert" className="rounded-lg bg-tint-1 px-4 py-3 text-sm text-shade-1">{errors.root.message}</p>}
      <button type="submit" disabled={isSubmitting} className="h-11 rounded-lg bg-primary text-sm font-medium text-white disabled:opacity-60">
        {isSubmitting ? "در حال ارسال..." : "ارسال پیام"}
      </button>
    </form>
  );
}
