"use client";

import { memo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import FormFieldMobile from "@/components/ui/form-field-mobile/form-field-mobile";
import { useAuthFlow } from "@/hooks/use-auth-flow";
import { loginSchema, recoveryResetSchema, type LoginValues } from "@/lib/validation/auth-schemas";
import type { LoginStepProps } from "../../auth-types";

type ResetValues = { answer: string; newPassword: string };

// Mobile password login with the recovery (security answer) flow.
const PasswordLoginStepMobile = memo(function PasswordLoginStepMobile({ phone, onBack, onToastSuccess, onToastError }: LoginStepProps) {
  const router = useRouter();
  const { signIn, getQuestion, resetPassword } = useAuthFlow();
  const [recovery, setRecovery] = useState(false);
  const [question, setQuestion] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const login = useForm<LoginValues>({ resolver: zodResolver(loginSchema), mode: "onChange", defaultValues: { password: "" } });
  const reset = useForm<ResetValues>({
    resolver: zodResolver(recoveryResetSchema.omit({ phone: true })),
    mode: "onChange",
    defaultValues: { answer: "", newPassword: "" },
  });

  // Opens the recovery form and loads this account's security question.
  const openRecovery = async () => {
    const q = await getQuestion(phone);
    if (!q) return onToastError("حسابی با این شماره پیدا نشد");
    setQuestion(q);
    setRecovery(true);
  };

  const onLogin = login.handleSubmit(async ({ password }) => {
    const res = await signIn(phone, password);
    if (!res.ok) return onToastError(res.error);
    onToastSuccess("ورود با موفقیت انجام شد");
    router.refresh(); // reload server data for the signed-in view
  });

  const onReset = reset.handleSubmit(async ({ answer, newPassword }) => {
    const res = await resetPassword(phone, answer, newPassword);
    if (!res.ok) return onToastError(res.error);
    onToastSuccess("رمز عبور تغییر کرد؛ با رمز جدید وارد شوید");
    reset.reset();
    setRecovery(false);
  });

  if (recovery) {
    return (
      <div className="mt-8">
        <h5 className="verification-step__title">بازیابی رمز عبور</h5>
        <p className="verification-step__info-text">{question}</p>
        <form onSubmit={onReset} className="mt-6 space-y-4">
          <FormFieldMobile icon={KeyRound} placeholder="پاسخ سؤال امنیتی" error={reset.formState.errors.answer} registerProps={reset.register("answer")} />
          <FormFieldMobile icon={KeyRound} placeholder="رمز عبور جدید" type={showPassword ? "text" : "password"} error={reset.formState.errors.newPassword} registerProps={reset.register("newPassword")} rightIcon={{ component: showPassword ? EyeOff : Eye, onClick: () => setShowPassword((p) => !p) }} />
          <button type="submit" disabled={reset.formState.isSubmitting} className="w-full rounded bg-primary py-3 text-white">تغییر رمز عبور</button>
        </form>
        <button className="verification-step__edit-number mt-4" onClick={() => setRecovery(false)}>بازگشت به ورود</button>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <h5 className="verification-step__title">ورود با رمز عبور</h5>
      <div className="verification-step__info">
        <p className="verification-step__info-text">رمز عبور حساب {phone} را وارد کنید</p>
        <button onClick={onBack} className="verification-step__edit-number">ویرایش شماره موبایل</button>
      </div>
      <form onSubmit={onLogin} className="mt-6 space-y-4">
        <FormFieldMobile icon={KeyRound} placeholder="رمز عبور" type={showPassword ? "text" : "password"} error={login.formState.errors.password} registerProps={login.register("password")} rightIcon={{ component: showPassword ? EyeOff : Eye, onClick: () => setShowPassword((p) => !p) }} />
        <button type="button" className="verification-step__resend-btn" onClick={openRecovery}>فراموشی رمز</button>
        <button type="submit" disabled={login.formState.isSubmitting} className="w-full rounded bg-primary py-3 text-white">ورود</button>
      </form>
    </div>
  );
});

export default PasswordLoginStepMobile;
