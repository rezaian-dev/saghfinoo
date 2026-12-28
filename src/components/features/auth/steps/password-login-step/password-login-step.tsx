"use client";

import { memo, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import FormField from "@/components/ui/form-field/form-field";
import { useAuthFlow } from "@/hooks/use-auth-flow";
import { loginSchema, recoveryResetSchema, type LoginValues } from "@/lib/validation/auth-schemas";
import type { LoginStepProps } from "../../auth-types";

type ResetValues = { answer: string; newPassword: string };

// Password login for existing accounts, with the recovery (security answer) flow.
const PasswordLoginStep = memo(function PasswordLoginStep({ phone, onBack, onToastSuccess, onToastError }: LoginStepProps) {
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
      <div className="modal__content">
        <h4 className="modal__title">بازیابی رمز عبور</h4>
        <div className="modal__subtitle">
          <span className="text-style">{question}</span>
        </div>
        <form onSubmit={onReset} className="w-full">
          <FormField icon={KeyRound} placeholder="پاسخ سؤال امنیتی" error={reset.formState.errors.answer} registerProps={reset.register("answer")} />
          <div className="mt-4">
            <FormField icon={KeyRound} placeholder="رمز عبور جدید (حداقل ۸ حرف انگلیسی و عدد)" type={showPassword ? "text" : "password"} error={reset.formState.errors.newPassword} registerProps={reset.register("newPassword")} rightIcon={{ component: showPassword ? EyeOff : Eye, onClick: () => setShowPassword((p) => !p) }} />
          </div>
          <button type="submit" disabled={reset.formState.isSubmitting} className={clsx("modal__form-submit", reset.formState.isValid && "modal__form-submit--active")}>
            تغییر رمز عبور
          </button>
        </form>
        <button className="modal__verification-subtitle__edit mt-4" onClick={() => setRecovery(false)}>بازگشت به ورود</button>
      </div>
    );
  }

  return (
    <div className="modal__content">
      <h4 className="modal__verification-title">ورود با رمز عبور</h4>
      <div className="modal__verification-subtitle">
        <span className="text-style">رمز عبور حساب {phone} را وارد کنید</span>
        <button onClick={onBack} className="modal__verification-subtitle__edit">ویرایش شماره موبایل</button>
      </div>
      <form onSubmit={onLogin} className="w-full">
        <FormField icon={KeyRound} placeholder="رمز عبور" type={showPassword ? "text" : "password"} error={login.formState.errors.password} registerProps={login.register("password")} rightIcon={{ component: showPassword ? EyeOff : Eye, onClick: () => setShowPassword((p) => !p) }} />
        <div className="mt-4 text-left">
          <button type="button" className="modal__verification-subtitle__edit" onClick={openRecovery}>فراموشی رمز</button>
        </div>
        <button type="submit" disabled={login.formState.isSubmitting} className={clsx("modal__form-submit", login.formState.isValid && "modal__form-submit--active")}>
          ورود
        </button>
      </form>
    </div>
  );
});

export default PasswordLoginStep;
