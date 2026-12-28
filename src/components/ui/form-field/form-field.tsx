"use client";

import { memo } from "react";
import clsx from "clsx";
import type { LucideIcon } from "lucide-react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";


type FormFieldProps = {
  icon: LucideIcon;
  placeholder?: string;
  type?: string;
  error?: FieldError;
  registerProps: UseFormRegisterReturn;
  disabled?: boolean;
  rightIcon?: { component: LucideIcon; onClick?: () => void };
};

// Standard form field with icon, error message and optional right icon.
const FormField = memo(({ icon: Icon, placeholder, type = "text", error, registerProps, disabled, rightIcon }: FormFieldProps) => (
  <div className="form-field__field-group">
    <div
      className={clsx(
        "form-field__input-wrapper",
        error ? "border-primary" : "form-field__input-wrapper--focus",
      )}
    >
      <div className="form-field__input-content">
        <Icon size="20" color="#505050" />
        <input
          placeholder={placeholder}
          className="form-field__input"
          type={type}
          disabled={disabled}
          {...registerProps}
        />
      </div>

      {rightIcon && (
        <div onClick={disabled ? undefined : rightIcon.onClick}>
          <rightIcon.component size="16" color="#505050" className="form-field__password-toggle" />
        </div>
      )}
    </div>

    <div className="h-5">
      <span className={clsx("form-field__error-text", error ? "opacity-100" : "opacity-0")}>
        {error?.message}
      </span>
    </div>
  </div>
));

FormField.displayName = "FormField";

export default FormField;
