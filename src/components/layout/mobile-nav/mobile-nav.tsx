"use client";

// Bottom tab bar for small screens: the main destinations stay one thumb-reach away.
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
  return (
    <nav aria-label="ناوبری اصلی" className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-4 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
      <ul className="grid grid-cols-5">
        {ITEMS.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors",
                  active ? "text-primary" : "text-gray-8 hover:text-gray-12",
                )}
              >
                <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", active && "bg-primary/10")}>
                  <Icon className="size-5" aria-hidden strokeWidth={active ? 2.4 : 2} />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
