"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, KeyRound, User, type LucideIcon } from "lucide-react";
import { useAuthFlow } from "@/hooks/use-auth-flow";
import { signUpSchema, type SignUpValues } from "@/lib/validation/auth-schemas";
import { SECURITY_QUESTIONS } from "@/lib/auth/security-questions";

type ToastFn = (message: string) => void;

type FieldConfig = {
  name: "name" | "password" | "securityAnswer";
  placeholder: string;
  icon: LucideIcon;
  type?: string;
  rightIcon?: { component: LucideIcon; onClick: (event?: React.MouseEvent) => void };
};

// Sign-up logic: validation, account creation (Better Auth) and the security question fields.
export const useUserRegistration = (phone: string, onToastSuccess: ToastFn, onToastError: ToastFn) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const { signUp } = useAuthFlow();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpValues>({
    mode: "onChange",
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", phone, password: "", securityQuestion: SECURITY_QUESTIONS[0], securityAnswer: "" },
  });

  const togglePasswordVisibility = (event?: React.MouseEvent) => {
    event?.stopPropagation();
    event?.preventDefault();
    setShowPassword((prev) => !prev);
  };

  const onSubmit = async (data: SignUpValues) => {
    setIsSubmitting(true);
    const res = await signUp(data);
    setIsSubmitting(false);
    if (!res.ok) return onToastError(res.error);
    onToastSuccess("ثبت نام با موفقیت انجام شد");
    router.refresh(); // reload server data for the signed-in view
  };

  const fields: FieldConfig[] = [
    { name: "name", placeholder: "نام و نام خانوادگی", icon: User },
    {
      name: "password",
      placeholder: "رمز عبور (حداقل ۸ حرف انگلیسی و عدد)",
      icon: KeyRound,
      type: showPassword ? "text" : "password",
      rightIcon: { component: showPassword ? EyeOff : Eye, onClick: togglePasswordVisibility },
    },
    { name: "securityAnswer", placeholder: "پاسخ سؤال امنیتی", icon: KeyRound },
  ];

  return { isSubmitting, errors, register, handleSubmit, onSubmit, fields, questions: SECURITY_QUESTIONS };
};
