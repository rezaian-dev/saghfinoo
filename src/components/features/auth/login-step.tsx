"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, LockKeyhole } from "lucide-react";
import AuthHeader from "@/components/features/auth/auth-header";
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
    notifySuccess("ورود با موفقیت انجام شد");
    onDone();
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
        <AuthHeader icon={KeyRound} title="بازیابی رمز عبور" step={2}>{question}</AuthHeader>
        <form onSubmit={onReset} className="mt-6 flex flex-col gap-4 px-6">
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
      <AuthHeader icon={LockKeyhole} title="ورود با رمز عبور" step={2}>
        رمز عبور حساب <span dir="ltr" className="font-bold text-white">{phone}</span> را وارد کنید
      </AuthHeader>
      <div className="mt-5 flex justify-center px-6">
        <Button type="button" variant="link" className="h-auto p-0 text-sm" onClick={onBack}>ویرایش شماره موبایل</Button>
      </div>
      <form onSubmit={onLogin} className="mt-4 flex flex-col gap-4 px-6">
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
