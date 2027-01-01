"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, LazyMotion, MotionConfig, domMax, type Variants } from "motion/react";
import * as m from "motion/react-m";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import PhoneStep from "@/components/features/auth/phone-step";
import LoginStep from "@/components/features/auth/login-step";
import RegisterStep from "@/components/features/auth/register-step";
import { cn } from "@/lib/utils";
import { notifyError } from "@/lib/toast";

type Mode = "login" | "register";
type Step = { name: "phone" } | { name: "login" | "register"; phone: string };

// Card: rises out of depth with a 3D tilt and fades in.
const cardIn: Variants = {
  hidden: { opacity: 0, y: 56, rotateX: -16, scale: 0.96 },
  show: { opacity: 1, y: 0, rotateX: 0, scale: 1, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

// Steps turn in 3D and cross-fade (direction follows the flow).
const stepTurn: Variants = {
  enter: { opacity: 0, rotateY: -22, x: 40 },
  center: { opacity: 1, rotateY: 0, x: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, rotateY: 22, x: -40, transition: { duration: 0.25 } },
};

const TITLES: Record<Mode, { heading: string; lead: string; points: string[] }> = {
  login: {
    heading: "خوش آمدید؛ وارد حساب‌تان شوید",
    lead: "ورود",
    points: ["آگهی‌های ذخیره‌شده و هشدار جست‌وجو در یک جا", "پیام‌رسانی مستقیم با مالک و مشاور", "پیگیری درخواست‌های بازدید و تیکت‌ها"],
  },
  register: {
    heading: "حساب بسازید و خانه‌ی بعدی را پیدا کنید",
    lead: "ثبت‌نام",
    points: ["ثبت رایگان آگهی و مدیریت آن‌ها", "اعلان تازه‌ترین آگهی‌های مطابق جست‌وجوی شما", "پشتیبانی سریع از طریق تیکت"],
  },
};

// Sign-in and sign-up share one animated card. Each step is its own screen: the phone check decides the next one.
export default function AuthPage({ mode, next }: { mode: Mode; next: string }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>({ name: "phone" });
  const copy = TITLES[mode];

  const onPhone = (phone: string, exists: boolean) => {
    if (mode === "register" && exists) {
      notifyError("این شماره حساب دارد. لطفاً وارد شوید.");
      router.push(`/login?next=${encodeURIComponent(next)}`);
      return;
    }
    setStep({ name: exists ? "login" : "register", phone });
  };

  const finish = () => {
    router.replace(next);
    router.refresh(); // reload server data for the signed-in view
  };

  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <main className="relative isolate min-h-[calc(100dvh-4rem)] overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 bg-linear-to-b from-primary/10 to-transparent" />
          <div className="container flex flex-col items-center gap-8 py-12 md:flex-row md:items-start md:justify-center md:gap-16 md:py-20">
            <m.aside
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="hidden max-w-sm flex-col gap-5 pt-6 md:flex"
            >
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                <Sparkles className="size-3.5" aria-hidden /> به سقفینو خوش آمدید
              </span>
              <h2 className="text-3xl font-extrabold leading-tight text-gray-12">{copy.heading}</h2>
              <ul className="flex flex-col gap-3 text-sm text-gray-11">
                {copy.points.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                    {point}
                  </li>
                ))}
              </ul>
            </m.aside>

            <div className="w-full max-w-md">
              <nav aria-label="ورود یا ثبت‌نام" className="mb-4 grid grid-cols-2 gap-1 rounded-2xl bg-gray-2 p-1">
                {(["login", "register"] as const).map((tab) => (
                  <Link
                    key={tab}
                    href={`/${tab}?next=${encodeURIComponent(next)}`}
                    aria-current={tab === mode ? "page" : undefined}
                    className={cn(
                      "relative rounded-xl py-2.5 text-center text-sm font-bold transition-colors duration-300",
                      tab === mode ? "text-primary" : "text-gray-8 hover:text-gray-12",
                    )}
                  >
                    {tab === mode && (
                      <m.span layoutId="auth-tab" className="absolute inset-0 rounded-xl bg-white shadow-md" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                    )}
                    <span className="relative">{tab === "login" ? "ورود" : "ثبت‌نام"}</span>
                  </Link>
                ))}
              </nav>

              <m.div
                variants={cardIn}
                initial="hidden"
                animate="show"
                style={{ transformPerspective: 1400 }}
                className="overflow-hidden rounded-3xl bg-white pb-6 shadow-2xl ring-1 ring-gray-4"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <m.div key={step.name} variants={stepTurn} initial="enter" animate="center" exit="exit" style={{ transformPerspective: 1400 }}>
                    {step.name === "phone" && <PhoneStep onNext={onPhone} />}
                    {step.name === "login" && <LoginStep phone={step.phone} onBack={() => setStep({ name: "phone" })} onDone={finish} />}
                    {step.name === "register" && <RegisterStep phone={step.phone} onBack={() => setStep({ name: "phone" })} onDone={finish} />}
                  </m.div>
                </AnimatePresence>
              </m.div>

              <Link href="/" className="mt-6 inline-flex items-center gap-2 text-sm text-gray-8 transition-colors hover:text-primary">
                <ArrowRight className="size-4" aria-hidden /> بازگشت به صفحه‌ی اصلی
              </Link>
            </div>
          </div>
        </main>
      </MotionConfig>
    </LazyMotion>
  );
}
