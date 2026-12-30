"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Smartphone } from "lucide-react";
import AuthHeader from "@/components/features/auth/auth-header";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuthFlow } from "@/hooks/use-auth-flow";
import { phoneNumberSchema, type PhoneNumberValues } from "@/lib/validation/auth-schemas";

// Step 1: mobile number and terms. Known numbers go to password login, new ones to sign-up.
export default function PhoneStep({ onNext }: { onNext: (phone: string, exists: boolean) => void }) {
  const [accepted, setAccepted] = useState(false);
  const { lookupPhone } = useAuthFlow();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PhoneNumberValues>({ resolver: zodResolver(phoneNumberSchema), mode: "onChange", defaultValues: { mobileNumber: "" } });

  const onSubmit = handleSubmit(async ({ mobileNumber }) => {
    onNext(mobileNumber, await lookupPhone(mobileNumber));
  });

  return (
    <>
      <AuthHeader icon={Smartphone} title="ورود یا ثبت‌نام" step={1}>
        به سقفینو خوش آمدید. شماره موبایل خود را وارد کنید.
      </AuthHeader>

      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4 px-6">
        <Field data-invalid={!!errors.mobileNumber}>
          <Input
            id="mobile-number"
            type="tel"
            inputMode="numeric"
            placeholder="09xxxxxxxxx"
            aria-label="شماره موبایل"
            aria-invalid={!!errors.mobileNumber}
            className="h-12 rounded-lg text-sm"
            {...register("mobileNumber")}
          />
          <p className="min-h-5 text-xs text-destructive" role="alert">{errors.mobileNumber?.message}</p>
        </Field>

        <Field orientation="horizontal" className="items-center">
          <Checkbox id="accept-terms" checked={accepted} onCheckedChange={(v) => setAccepted(v === true)} />
          <FieldLabel htmlFor="accept-terms" className="font-normal text-gray-11">
            موافق <a href="/terms" target="_blank" rel="noopener" className="text-primary">قوانین سقفینو</a> هستم.
          </FieldLabel>
        </Field>

        <Button type="submit" disabled={!accepted} className="h-12 w-full rounded-lg text-sm">
          ورود یا ثبت نام در سقفینو
        </Button>
      </form>
    </>
  );
}
