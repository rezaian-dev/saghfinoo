"use client";

import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

// Password field with a show/hide toggle.
const PasswordInput = forwardRef<HTMLInputElement, React.ComponentProps<"input">>(function PasswordInput(props, ref) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative">
      <Input ref={ref} type={visible ? "text" : "password"} className="h-12 rounded-lg pe-11 text-sm" {...props} />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="absolute end-1 top-1/2 size-9 -translate-y-1/2 text-gray-8"
        aria-label={visible ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"}
        onClick={() => setVisible((v) => !v)}
      >
        <Icon className="size-4" />
      </Button>
    </div>
  );
});

export default PasswordInput;
