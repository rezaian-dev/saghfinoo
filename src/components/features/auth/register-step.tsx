"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, User } from "lucide-react";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PasswordInput from "@/components/features/auth/password-input";
import { useAuthFlow } from "@/hooks/use-auth-flow";
import { SECURITY_QUESTIONS } from "@/lib/auth/security-questions";
import { notifyError, notifySuccess } from "@/lib/toast";
import { signUpSchema, type SignUpValues } from "@/lib/validation/auth-schemas";

// Step 2 for new numbers: name, password and a security question for password recovery.
export default function RegisterStep({ phone, onBack, onDone }: { phone: string; onBack: () => void; onDone: () => void }) {
  const router = useRouter();
  const { signUp } = useAuthFlow();
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpValues>({
    mode: "onChange",
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", phone, password: "", securityQuestion: SECURITY_QUESTIONS[0], securityAnswer: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    const res = await signUp(values);
    setSubmitting(false);
    if (!res.ok) return notifyError(res.error);
    notifySuccess("ثبت نام با موفقیت انجام شد", onDone);
    router.refresh(); // reload server data for the signed-in view
  });

  const firstError = errors.name?.message ?? errors.password?.message ?? errors.securityAnswer?.message;

  return (
    <>
      <DialogHeader className="text-center sm:text-center">
        <DialogTitle className="text-xl">ثبت نام</DialogTitle>
        <DialogDescription>
          با این موبایل حساب کاربری وجود ندارد
          <br />
          برای ثبت‌نام اطلاعات زیر را تکمیل نمایید
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <div className="relative">
          <User className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-gray-8" />
          <Input placeholder="نام و نام خانوادگی" aria-label="نام و نام خانوادگی" disabled={submitting} className="h-12 rounded-lg ps-10 text-sm" {...register("name")} />
        </div>
        <PasswordInput placeholder="رمز عبور (حداقل ۸ حرف انگلیسی و عدد)" aria-label="رمز عبور" disabled={submitting} {...register("password")} />

        <Controller
          control={control}
          name="securityQuestion"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange} disabled={submitting}>
              <SelectTrigger aria-label="سؤال امنیتی" className="h-12 w-full rounded-lg text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SECURITY_QUESTIONS.map((q) => (
                  <SelectItem key={q} value={q}>{q}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <div className="relative">
          <KeyRound className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-gray-8" />
          <Input placeholder="پاسخ سؤال امنیتی" aria-label="پاسخ سؤال امنیتی" disabled={submitting} className="h-12 rounded-lg ps-10 text-sm" {...register("securityAnswer")} />
        </div>

        <p className="min-h-5 text-xs text-destructive" role="alert">{firstError}</p>
        <span className="text-xs text-gray-8">موبایل: {phone}</span>

        <Button type="submit" disabled={submitting} className="h-12 w-full rounded-lg text-sm">
          ثبت اطلاعات
        </Button>
        <Button type="button" variant="link" onClick={onBack}>بازگشت</Button>
      </form>
    </>
  );
}
