"use client";

import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import PhoneStep from "@/components/features/auth/phone-step";
import LoginStep from "@/components/features/auth/login-step";
import RegisterStep from "@/components/features/auth/register-step";

type Step = { name: "phone" } | { name: "login" | "register"; phone: string };

// Login and sign-up in one dialog. Centred on desktop; a bottom sheet on small screens (CSS only, no JS switch).
export default function AuthModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [step, setStep] = useState<Step>({ name: "phone" });

  // Start again from the phone step every time the dialog closes.
  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
    if (!next) setStep({ name: "phone" });
  };
  const close = () => handleOpenChange(false);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 overflow-hidden border-0 p-0 shadow-2xl max-md:inset-x-0 max-md:top-auto max-md:bottom-0 max-md:w-full max-md:max-w-none max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-b-none max-md:rounded-t-3xl sm:max-w-[420px] sm:rounded-3xl">
        <div className="pb-6">
        {step.name === "phone" && <PhoneStep onNext={(phone, exists) => setStep({ name: exists ? "login" : "register", phone })} />}
        {step.name === "login" && <LoginStep phone={step.phone} onBack={() => setStep({ name: "phone" })} onDone={close} />}
        {step.name === "register" && <RegisterStep phone={step.phone} onBack={() => setStep({ name: "phone" })} onDone={close} />}
        </div>
      </DialogContent>
    </Dialog>
  );
}
