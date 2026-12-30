"use client";

import type { Ref } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type SelectOption = { value: string; label: string; disabled?: boolean };

// Radix Select cannot use an empty string as an item value, so "" (the "all" choice) maps to a sentinel.
const EMPTY = "__empty__";
const toInternal = (v: string | undefined) => (v === undefined ? undefined : v === "" ? EMPTY : v);
const fromInternal = (v: string) => (v === EMPTY ? "" : v);

// shadcn Select with a form-friendly API: controlled (value + onValueChange), uncontrolled (defaultValue),
// a hidden field for GET forms (name) and react-hook-form (pass field.value and field.onChange).
export default function SelectField({
  id,
  name,
  value,
  defaultValue,
  onValueChange,
  options,
  placeholder = "انتخاب کنید",
  invalid,
  disabled,
  className,
  triggerRef,
  "aria-label": ariaLabel,
}: {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
  triggerRef?: Ref<HTMLButtonElement>;
  "aria-label"?: string;
}) {
  return (
    <Select
      name={name}
      value={toInternal(value)}
      defaultValue={toInternal(defaultValue)}
      onValueChange={(v) => onValueChange?.(fromInternal(v))}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        ref={triggerRef}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        className={cn("h-11 w-full rounded-lg border-gray-5 bg-white px-3 text-sm text-gray-12 shadow-none data-[placeholder]:text-gray-8", invalid && "border-shade-1", className)}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent position="popper" className="max-h-72 rounded-xl border-gray-4 p-1 shadow-lg">
        {options.map((o) => (
          <SelectItem key={o.value || EMPTY} value={o.value === "" ? EMPTY : o.value} disabled={o.disabled} className="rounded-lg py-2 text-sm">
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
