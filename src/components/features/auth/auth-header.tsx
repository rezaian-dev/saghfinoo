import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

// Branded header band for every auth step: logo, step icon, title, description and a progress indicator.
export default function AuthHeader({
  icon: Icon,
  title,
  step,
  total = 2,
  children,
}: {
  icon: LucideIcon;
  title: string;
  step: number;
  total?: number;
  children?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden bg-linear-to-br from-primary via-[#a51515] to-[#6e0d0d] px-6 pb-8 pt-6 text-center text-white">
      <div className="pointer-events-none absolute -end-10 -top-10 size-40 rounded-full bg-white/10 blur-2xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-12 -start-8 size-36 rounded-full bg-black/10 blur-2xl" aria-hidden />

      <div className="relative mx-auto mb-4 flex h-9 w-fit items-center justify-center rounded-xl bg-white px-3 shadow-md">
        <Image src="/images/logos/logo.png" alt="سقفینو" width={80} height={38} className="h-auto w-16" priority />
      </div>

      <div className="relative mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
        <Icon className="size-6" aria-hidden />
      </div>

      <DialogTitle className="relative text-xl font-extrabold text-white">{title}</DialogTitle>
      <DialogDescription asChild>
        <div className="relative mt-1.5 text-sm leading-6 text-white/85">{children}</div>
      </DialogDescription>

      <div className="relative mt-4 flex justify-center gap-1.5" aria-label={`مرحله ${step} از ${total}`}>
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={cn("h-1.5 rounded-full bg-white/35 transition-all duration-300", i + 1 === step ? "w-7 bg-white" : "w-1.5")}
          />
        ))}
      </div>
    </header>
  );
}
