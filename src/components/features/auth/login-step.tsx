"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound } from "lucide-react";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PasswordInput from "@/components/features/auth/password-input";
import { useAuthFlow } from "@/hooks/use-auth-flow";
import { notifyError, notifySuccess } from "@/lib/toast";
import { loginSchema, recoveryResetSchema, type LoginValues } from "@/lib/validation/auth-schemas";

type ResetValues = { answer: string; newPassword: string };

// Step 2 for existing accounts: password sign-in, with password recovery through the security answer.
export default function LoginStep({ phone, onBack, onDone }: { phone: string; onBack: () => void; onDone: () => void }) {
  const router = useRouter();
  const { signIn, getQuestion, resetPassword } = useAuthFlow();
  const [question, setQuestion] = useState<string | null>(null);

  const login = useForm<LoginValues>({ resolver: zodResolver(loginSchema), mode: "onChange", defaultValues: { password: "" } });
  const reset = useForm<ResetValues>({
    resolver: zodResolver(recoveryResetSchema.omit({ phone: true })),
    mode: "onChange",
    defaultValues: { answer: "", newPassword: "" },
  });

  const openRecovery = async () => {
    const q = await getQuestion(phone);
    if (!q) return notifyError("حسابی با این شماره پیدا نشد");
    setQuestion(q);
  };

  const onLogin = login.handleSubmit(async ({ password }) => {
    const res = await signIn(phone, password);
    if (!res.ok) return notifyError(res.error);
    notifySuccess("ورود با موفقیت انجام شد", onDone);
    router.refresh(); // reload server data for the signed-in view
  });

  const onReset = reset.handleSubmit(async ({ answer, newPassword }) => {
    const res = await resetPassword(phone, answer, newPassword);
    if (!res.ok) return notifyError(res.error);
    notifySuccess("رمز عبور تغییر کرد؛ با رمز جدید وارد شوید");
    reset.reset();
    setQuestion(null);
  });

  if (question) {
    return (
      <>
        <DialogHeader className="text-center sm:text-center">
          <DialogTitle className="text-xl">بازیابی رمز عبور</DialogTitle>
          <DialogDescription>{question}</DialogDescription>
        </DialogHeader>
        <form onSubmit={onReset} className="flex flex-col gap-4">
          <div className="relative">
            <KeyRound className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-gray-8" />
            <Input placeholder="پاسخ سؤال امنیتی" aria-label="پاسخ سؤال امنیتی" className="h-12 rounded-lg ps-10 text-sm" {...reset.register("answer")} />
          </div>
          <PasswordInput placeholder="رمز عبور جدید (حداقل ۸ حرف انگلیسی و عدد)" aria-label="رمز عبور جدید" {...reset.register("newPassword")} />
          <p className="min-h-5 text-xs text-destructive" role="alert">{reset.formState.errors.answer?.message ?? reset.formState.errors.newPassword?.message}</p>
          <Button type="submit" disabled={reset.formState.isSubmitting} className="h-12 w-full rounded-lg text-sm">
            تغییر رمز عبور
          </Button>
          <Button type="button" variant="link" onClick={() => setQuestion(null)}>بازگشت به ورود</Button>
        </form>
      </>
    );
  }

  return (
    <>
      <DialogHeader className="text-center sm:text-center">
        <DialogTitle className="text-xl">ورود با رمز عبور</DialogTitle>
        <DialogDescription>
          رمز عبور حساب {phone} را وارد کنید
        </DialogDescription>
        <Button type="button" variant="link" className="mx-auto h-auto p-0" onClick={onBack}>ویرایش شماره موبایل</Button>
      </DialogHeader>
      <form onSubmit={onLogin} className="flex flex-col gap-4">
        <PasswordInput placeholder="رمز عبور" aria-label="رمز عبور" aria-invalid={!!login.formState.errors.password} {...login.register("password")} />
        <p className="min-h-5 text-xs text-destructive" role="alert">{login.formState.errors.password?.message}</p>
        <Button type="button" variant="link" className="h-auto justify-start p-0 text-sm" onClick={openRecovery}>فراموشی رمز</Button>
        <Button type="submit" disabled={login.formState.isSubmitting} className="h-12 w-full rounded-lg text-sm">
          ورود
        </Button>
      </form>
    </>
  );
}
