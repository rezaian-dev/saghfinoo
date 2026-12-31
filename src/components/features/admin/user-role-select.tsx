"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import SelectField from "@/components/features/shared/select-field";
import { setUserRole } from "@/lib/admin/people";

type Role = "user" | "admin";
const OPTIONS = [
  { value: "user", label: "کاربر" },
  { value: "admin", label: "مدیر" },
];

// Role picker for one account. The change is saved immediately; on failure the previous value comes back.
export default function UserRoleSelect({ id, role, self }: { id: string; role: Role; self: boolean }) {
  const [value, setValue] = useState<Role>(role);
  const [pending, start] = useTransition();
  const change = (next: string) => {
    const previous = value;
    const role = next as Role;
    setValue(role);
    start(async () => {
      const res = await setUserRole({ id, role });
      if (res.ok) toast.success("نقش کاربر به‌روز شد");
      else {
        setValue(previous);
        toast.error(res.error);
      }
    });
  };
  if (self) return <span className="text-xs text-gray-8">حساب شما</span>;
  return <SelectField aria-label="نقش کاربر" value={value} onValueChange={change} options={OPTIONS} disabled={pending} className="h-9 w-32" />;
}
