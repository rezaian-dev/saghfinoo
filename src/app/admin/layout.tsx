import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Home, LayoutGrid, Newspaper, Users, Building } from "lucide-react";
import { requireAdmin } from "@/lib/admin/guard";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const NAV = [
  { href: "/admin", label: "داشبورد", icon: LayoutGrid },
  { href: "/admin/listings", label: "آگهی‌ها", icon: Home },
  { href: "/admin/agents", label: "مشاوران", icon: Users },
  { href: "/admin/realestate-cards", label: "دفاتر املاک", icon: Building },
  { href: "/admin/news", label: "اخبار", icon: Newspaper },
];

// Admin shell: sidebar on desktop, scrollable tab bar on small screens. Only admins get past this layout.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <div className="min-h-screen bg-gray-1 md:flex">
      <aside className="border-b border-gray-4 bg-white md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-l">
        <div className="flex items-center gap-3 px-5 py-5">
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-white">
            <Building2 className="size-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="font-bold text-gray-12">پنل مدیریت</p>
            <p className="truncate text-xs text-gray-8">{user.name}</p>
          </div>
        </div>
        <nav aria-label="بخش‌های مدیریت" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible md:pb-0">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-12 transition-colors hover:bg-tint-1 hover:text-primary"
            >
              <item.icon className="size-4" aria-hidden />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden px-5 py-6 text-xs text-gray-8 md:block">
          <Link href="/" className="hover:text-primary">بازگشت به سایت</Link>
        </div>
      </aside>
      <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
    </div>
  );
}
