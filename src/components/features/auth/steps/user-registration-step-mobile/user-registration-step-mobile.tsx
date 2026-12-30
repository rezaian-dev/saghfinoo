"use client";

import { memo } from "react";
import type { RegistrationStepProps } from "../../auth-types";
import clsx from "clsx";
import Image from "next/image";
import FormFieldMobile from "@/components/ui/form-field-mobile/form-field-mobile";
import { useUserRegistration } from "@/hooks/use-user-registration";

// Mobile sign-up step: name, password, and the recovery question with its answer.
const UserRegistrationStepMobile = memo(function UserRegistrationStepMobile({ phone, onBack, onToastSuccess, onToastError }: RegistrationStepProps) {
  const { isSubmitting, errors, register, handleSubmit, onSubmit, fields, questions } = useUserRegistration(phone, onToastSuccess, onToastError);

  return (
    <div className="user-registration-mobile">
      <div className="user-registration-mobile__logo">
        <Image src="/images/logos/logo.png" width={131} height={63} alt="سقفینو" className="mx-auto h-auto w-20" />
      </div>

      <h4 className="user-registration-mobile__title">ثبت نام</h4>

      <div className="user-registration-mobile__subtitle">
        <span className="block">با این موبایل حساب کاربری وجود ندارد</span>
        <span className="block">برای ثبت‌نام اطلاعات زیر را تکمیل نمایید</span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {fields.map(({ name, placeholder, icon, type, rightIcon }) => (
          <FormFieldMobile key={name} icon={icon} placeholder={placeholder} type={type} error={errors[name]} registerProps={register(name)} disabled={isSubmitting} rightIcon={rightIcon} />
        ))}
        <select className="w-full rounded border p-3" {...register("securityQuestion")} disabled={isSubmitting}>
          {questions.map((q) => (
            <option key={q} value={q}>{q}</option>
          ))}
        </select>
        <button type="button" onClick={onBack} className="text-sm text-primary">تغییر شماره موبایل ({phone})</button>

        <button type="submit" disabled={isSubmitting} className={clsx("w-full rounded py-3 text-white", isSubmitting ? "bg-gray-7" : "bg-primary")}>
          ثبت اطلاعات
        </button>
      </form>
    </div>
  );
});

export default UserRegistrationStepMobile;
