"use client";

// Bottom tab bar for small screens: a floating glass bar with one sliding indicator.
// The indicator moves with CSS transitions only; reduced-motion users get an instant jump (see globals.css).
// Hidden from md and up, where the header menu takes over.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Home, KeyRound, MapPin, UserRound, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS: { href: string; label: string; icon: LucideIcon; match: (p: string) => boolean }[] = [
  { href: "/", label: "خانه", icon: Home, match: (p) => p === "/" },
  { href: "/buy", label: "خرید", icon: Building2, match: (p) => p.startsWith("/buy") },
  { href: "/rent", label: "اجاره", icon: KeyRound, match: (p) => p.startsWith("/rent") },
  { href: "/map", label: "نقشه", icon: MapPin, match: (p) => p.startsWith("/map") },
  { href: "/profile", label: "حساب", icon: UserRound, match: (p) => p.startsWith("/profile") || p.startsWith("/login") },
];

export default function MobileNav() {
  const pathname = usePathname();
  const activeIndex = ITEMS.findIndex((item) => item.match(pathname));
  return (
    <nav
      aria-label="ناوبری اصلی"
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-40 rounded-2xl border border-white/60 bg-white/85 shadow-[0_12px_40px_-12px_rgb(0_0_0/0.25)] ring-1 ring-black/5 backdrop-blur-xl md:hidden"
    >
      <ul className="relative grid grid-cols-5">
        {activeIndex >= 0 && (
          <li
            aria-hidden
            className="pointer-events-none absolute inset-y-1.5 w-1/5 rounded-xl bg-tint-1 transition-[inset-inline-start] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ insetInlineStart: `${activeIndex * 20}%` }}
          />
        )}
        {ITEMS.map(({ href, label, icon: Icon }, index) => {
          const active = index === activeIndex;
          return (
            <li key={href} className="relative">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group flex h-16 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-bold outline-none transition-colors duration-300",
                  "focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                  "active:scale-95",
                  active ? "text-primary" : "text-gray-8 hover:text-gray-12",
                )}
              >
                <Icon
                  className={cn("size-5 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]", active ? "-translate-y-0.5 scale-110" : "group-hover:-translate-y-0.5")}
                  aria-hidden
                  strokeWidth={active ? 2.4 : 2}
                />
                <span className={cn("transition-all duration-300", active ? "opacity-100" : "opacity-80")}>{label}</span>
                <span aria-hidden className={cn("mt-0.5 h-1 w-1 rounded-full bg-primary transition-all duration-300", active ? "scale-100 opacity-100" : "scale-0 opacity-0")} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
