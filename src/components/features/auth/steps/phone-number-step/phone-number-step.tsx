"use client";

import { memo, useState } from "react";
import clsx from "clsx";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { phoneNumberSchema, type PhoneNumberValues } from "@/lib/validation/auth-schemas";
import type { PhoneStepProps } from "../../auth-types";
import { useAuthFlow } from "@/hooks/use-auth-flow";

const PhoneNumberStep = memo(function PhoneNumberStep({
  setShowVerificationStep,
  setUserPhoneNumber,
  setUserRegister,
}: PhoneStepProps) {
  // 📝 Setup form with validation schema (zod + react-hook-form)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PhoneNumberValues>({
    resolver: zodResolver(phoneNumberSchema),
    mode: "onChange",
    defaultValues: {
      mobileNumber: "",
    },
  });

  // ✅ Checkbox state for terms agreement
  const [isAccept, setIsAccept] = useState(false);

  const { lookupPhone } = useAuthFlow();

  // Existing account: password login. New number: sign-up.
  const onSubmit = async (data: PhoneNumberValues) => {
    const exists = await lookupPhone(data.mobileNumber);
    setUserPhoneNumber(data.mobileNumber);
    setUserRegister(!exists);
    setShowVerificationStep(exists);
  };

  return (
    <div className="modal__content">
      <h4 className="modal__title">ورود</h4>

      {/* 👋 Welcome message */}
      <div className="modal__subtitle">
        <span className="text-style">به سقفینو خوش آمدید</span>
        <span className="text-style">
          لطفا برای ورود شماره موبایل خود را وارد کنید
        </span>
      </div>

      {/* 📱 Form starts */}
      <form onSubmit={handleSubmit(onSubmit)} className="w-full">
        {/* 📤 Mobile number input */}
        <div
          className={clsx(
            "modal__form-input",
            errors.mobileNumber ? "border-primary" : "modal__form-input--focus"
          )}
        >
          <input
            className="modal__form-input__field"
            type="tel"
            {...register("mobileNumber")}
            placeholder="09xxxxxxxxx"
          />
          {/* ⚠️ Validation error */}
          {errors.mobileNumber && (
            <span className="modal__form-input__error">
              {errors.mobileNumber.message}
            </span>
          )}
        </div>

        {/* 📄 Terms agreement */}
        <label className="modal__form-terms">
          <input
            type="checkbox"
            checked={isAccept}
            onChange={() => setIsAccept((prev) => !prev)}
            className="hidden"
          />
          <Image
            width={16}
            height={16}
            unoptimized
            className="modal__form-terms__checkbox"
            src={isAccept ? "/svgs/icons/checked.svg" : "/svgs/icons/tick-square.svg"}
           
            alt="tickSquare"
          />
          <span className="modal__form-terms__text">
            موافق{" "}
            <a href="#" className="text-primary">
              قوانین سقفینو
            </a>{" "}
            هستم.
          </span>
        </label>

        {/* 🚪 Submit button */}
        <button
          type="submit"
          disabled={!isAccept}
          className={clsx(
            "modal__form-submit",
            isAccept && "modal__form-submit--active"
          )}
        >
          ورود یا ثبت نام در سقفینو
        </button>
      </form>
    </div>
  );
});

export default PhoneNumberStep;
