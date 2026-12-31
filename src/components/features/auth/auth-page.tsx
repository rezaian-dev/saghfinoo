"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import PhoneStep from "@/components/features/auth/phone-step";
import LoginStep from "@/components/features/auth/login-step";
import RegisterStep from "@/components/features/auth/register-step";

type Step = { name: "phone" } | { name: "login" | "register"; phone: string };

// Sign-in and sign-up as a full page: one card, three steps, then back to where the user came from.
export default function AuthPage({ next }: { next: string }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>({ name: "phone" });

  const finish = () => {
    router.replace(next);
    router.refresh(); // reload server data for the signed-in view
  };

  return (
    <main className="relative isolate min-h-[calc(100dvh-4rem)] overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 bg-linear-to-b from-primary/10 to-transparent" />
      <div className="container flex flex-col items-center gap-8 py-12 md:flex-row md:items-start md:justify-center md:gap-16 md:py-20">
        <aside className="animate-in fade-in-0 slide-in-from-right-4 duration-500 hidden max-w-sm flex-col gap-5 pt-6 md:flex"
        >
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
            <Sparkles className="size-3.5" aria-hidden /> به سقفینو خوش آمدید
          </span>
          <h2 className="text-3xl font-extrabold leading-tight text-gray-12">خانه‌ی بعدی‌تان را با اطمینان پیدا کنید</h2>
          <ul className="flex flex-col gap-3 text-sm text-gray-11">
            <li className="flex items-start gap-3"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />آگهی‌های ذخیره‌شده و هشدار جست‌وجو در یک جا</li>
            <li className="flex items-start gap-3"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />پیام‌رسانی مستقیم با مالک و مشاور</li>
            <li className="flex items-start gap-3"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />درخواست بازدید و مدیریت آگهی‌های خودتان</li>
          </ul>
        </aside>

        <div className="w-full max-w-md">
          <div className="animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-6 duration-500 overflow-hidden rounded-3xl bg-white pb-6 shadow-2xl ring-1 ring-gray-4">
              <div key={step.name} className="animate-in fade-in-0 slide-in-from-left-4 duration-200">
                {step.name === "phone" && <PhoneStep onNext={(phone, exists) => setStep({ name: exists ? "login" : "register", phone })} />}
                {step.name === "login" && <LoginStep phone={step.phone} onBack={() => setStep({ name: "phone" })} onDone={finish} />}
                {step.name === "register" && <RegisterStep phone={step.phone} onBack={() => setStep({ name: "phone" })} onDone={finish} />}
              </div>
          </div>
          <Link href="/" className="mt-6 inline-flex items-center gap-2 text-sm text-gray-8 transition-colors hover:text-primary">
            <ArrowRight className="size-4" aria-hidden /> بازگشت به صفحه‌ی اصلی
          </Link>
        </div>
      </div>
    </main>
  );
}
