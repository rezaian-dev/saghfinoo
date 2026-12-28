"use client";

import { memo } from "react";
import clsx from "clsx";
import type { LucideIcon } from "lucide-react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";


type FormFieldMobileProps = {
  icon: LucideIcon;
  placeholder?: string;
  type?: string;
  error?: FieldError;
  registerProps: UseFormRegisterReturn;
  disabled?: boolean;
  rightIcon?: { component: LucideIcon; onClick?: () => void };
};

// Mobile form field with icon, error state and optional right icon.
const FormFieldMobile = memo(({ icon: Icon, placeholder, type = "text", error, registerProps, disabled, rightIcon }: FormFieldMobileProps) => (
  <div className="w-full">
    <div
      className={clsx(
        "form-field-mobile__input-wrapper",
        error ? "border-primary" : "form-field-mobile__input-wrapper--focus",
      )}
    >
      <div className="form-field-mobile__input-content">
        <Icon size="16" color="#505050" />
        <input
          placeholder={placeholder}
          type={type}
          disabled={disabled}
          {...registerProps}
          className="form-field-mobile__input"
        />
      </div>

      {rightIcon && (
        <div className="cursor-pointer" onClick={disabled ? undefined : rightIcon.onClick}>
          <rightIcon.component size="16" color="#505050" />
        </div>
      )}
    </div>

    <div className="h-5">
      <span className={clsx("form-field-mobile__error-text", error ? "opacity-100" : "opacity-0")}>
        {error?.message}
      </span>
    </div>
  </div>
));

FormFieldMobile.displayName = "FormFieldMobile";

export default FormFieldMobile;
