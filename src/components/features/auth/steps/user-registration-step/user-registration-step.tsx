"use client";

import { CircleX } from "lucide-react";
import { memo } from "react";
import clsx from "clsx";
import type { RegistrationStepProps } from "../../auth-types";
import { useUserRegistration } from "@/hooks/use-user-registration";
import FormField from "@/components/ui/form-field/form-field";

// Desktop sign-up step: name, password, and the recovery question with its answer.
const UserRegistrationStep = memo(function UserRegistrationStep({ phone, onBack, onToastSuccess, onToastError }: RegistrationStepProps) {
  const { isSubmitting, errors, register, handleSubmit, onSubmit, fields, questions } = useUserRegistration(phone, onToastSuccess, onToastError);

  return (
    <div className="user-registration">
      <button className="user-registration__close-btn" onClick={onBack} aria-label="بازگشت">
        <CircleX size="20" color="#353535" />
      </button>

      <h4 className="user-registration__title">ثبت نام</h4>
      <div className="user-registration__description">
        <span className="block">با این موبایل حساب کاربری وجود ندارد</span>
        <span className="block">برای ثبت‌نام اطلاعات زیر را تکمیل نمایید</span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="user-registration__fields">
          {fields.map(({ name, placeholder, icon, type, rightIcon }) => (
            <FormField key={name} icon={icon} placeholder={placeholder} type={type} error={errors[name]} registerProps={register(name)} disabled={isSubmitting} rightIcon={rightIcon} />
          ))}
          <div className="form-field__field-group">
            <select className="form-field__input-wrapper form-field__input-wrapper--focus w-full p-2" {...register("securityQuestion")} disabled={isSubmitting}>
              {questions.map((q) => (
                <option key={q} value={q}>{q}</option>
              ))}
            </select>
          </div>
          <span className="block text-xs text-gray-8">موبایل: {phone}</span>
        </div>

        <div className="mt-12">
          <button type="submit" disabled={isSubmitting} className={clsx("user-registration__submit-btn", isSubmitting ? "user-registration__submit-btn--disabled" : "user-registration__submit-btn--active")}>
            ثبت اطلاعات
          </button>
        </div>
      </form>
    </div>
  );
});

export default UserRegistrationStep;
