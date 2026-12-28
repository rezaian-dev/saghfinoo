"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, KeyRound, Smartphone, User, type LucideIcon } from "lucide-react";
import { registrationSchema, type RegistrationValues } from "@/lib/validation/auth-schemas";
import { useAppStore } from "@/stores/app-store";

type ToastFn = (message: string) => void;

type FieldConfig = {
  name: keyof RegistrationValues;
  placeholder: string;
  icon: LucideIcon;
  type?: string;
  rightIcon?: { component: LucideIcon; onClick: (event?: React.MouseEvent) => void };
};

// Registration form logic: validation, duplicate check and saving the new user.
export const useUserRegistration = (onToastSuccess: ToastFn, onToastError: ToastFn) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const usersDataBase = useAppStore((s) => s.usersDataBase);
  const setUsersDataBase = useAppStore((s) => s.setUsersDataBase);
  const setUser = useAppStore((s) => s.setUser);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RegistrationValues>({
    mode: "onChange",
    resolver: zodResolver(registrationSchema),
    defaultValues: { firstName: "", lastName: "", mobile: "", password: "" },
  });

  // Show or hide the password without submitting the form.
  const togglePasswordVisibility = (event?: React.MouseEvent) => {
    event?.stopPropagation();
    event?.preventDefault();
    setShowPassword((prev) => !prev);
  };

  const onSubmit = (data: RegistrationValues) => {
    setIsSubmitting(true);

    if (usersDataBase.some((user) => user.mobile === data.mobile)) {
      onToastError("این شماره از قبل ثبت نام شده");
      setIsSubmitting(false);
      return;
    }

    onToastSuccess("ثبت نام با موفقیت انجام شد");

    const newUser = {
      id: crypto.randomUUID(),
      firstName: data.firstName,
      lastName: data.lastName,
      mobile: data.mobile,
      password: data.password,
    };
    setUsersDataBase([...usersDataBase, newUser]);

    // Short delay so the success toast is visible before the redirect.
    setTimeout(() => {
      setUser(newUser);
      setIsSubmitting(false);
      reset();
      router.push("/home-pro-user");
    }, 3600);
  };

  const fields: FieldConfig[] = [
    { name: "firstName", placeholder: "نام خود را وارد کنید", icon: User },
    { name: "lastName", placeholder: "نام خانوادگی خود را وارد کنید", icon: User },
    { name: "mobile", placeholder: "شماره موبایل خود را وارد کنید", icon: Smartphone },
    {
      name: "password",
      placeholder: "رمز عبور خود را وارد کنید",
      icon: KeyRound,
      type: showPassword ? "text" : "password",
      rightIcon: {
        component: showPassword ? EyeOff : Eye,
        onClick: togglePasswordVisibility,
      },
    },
  ];

  return { showPassword, isSubmitting, errors, register, handleSubmit, togglePasswordVisibility, onSubmit, fields };
};
