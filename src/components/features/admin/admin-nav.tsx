"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BarChart3, Building, Home, LayoutGrid, LifeBuoy, Mail, Menu, Newspaper, ShieldCheck, UserRound, Users } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const ADMIN_NAV = [
  { href: "/admin", label: "داشبورد", icon: LayoutGrid },
  { href: "/admin/listings", label: "آگهی‌ها", icon: Home },
  { href: "/admin/agents", label: "مشاوران", icon: Users },
  { href: "/admin/realestate-cards", label: "دفاتر املاک", icon: Building },
  { href: "/admin/news", label: "اخبار", icon: Newspaper },
  { href: "/admin/moderation", label: "بازبینی آگهی‌ها", icon: ShieldCheck },
  { href: "/admin/users", label: "کاربران", icon: UserRound },
  { href: "/admin/messages", label: "پیام‌های تماس", icon: Mail },
  { href: "/admin/tickets", label: "تیکت‌ها", icon: LifeBuoy },
  { href: "/admin/reports", label: "گزارش‌ها", icon: BarChart3 },
] as const;

const isActive = (pathname: string, href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <ul className="space-y-1">
      {ADMIN_NAV.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${active ? "bg-tint-1 font-medium text-primary" : "text-gray-12 hover:bg-gray-2 hover:text-primary"}`}
            >
              <item.icon className="size-4 shrink-0" aria-hidden />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// Desktop sidebar links.
export function SidebarNav() {
  return <NavLinks />;
}

// Mobile: menu button that opens the same links in a sheet.
export function MobileNav({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button type="button" aria-label="باز کردن منو" className="flex size-10 items-center justify-center rounded-lg border border-gray-5 text-gray-12">
          <Menu className="size-5" aria-hidden />
        </button>
      </SheetTrigger>
      <SheetContent side="right" dir="rtl" className="w-[85%] max-w-xs p-0">
        <SheetHeader className="border-b border-gray-4 p-5 text-start">
          <SheetTitle>پنل مدیریت سقفینو</SheetTitle>
          <SheetDescription>{name}</SheetDescription>
        </SheetHeader>
        <nav aria-label="بخش‌های مدیریت" className="p-3">
          <NavLinks onNavigate={() => setOpen(false)} />
        </nav>
      </SheetContent>
    </Sheet>
  );
}
