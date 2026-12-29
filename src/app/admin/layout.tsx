import type { Metadata } from "next";
import Link from "next/link";
import { Building2 } from "lucide-react";
import AdminToaster from "@/components/features/admin/admin-toaster";
import { MobileNav, SidebarNav } from "@/components/features/admin/admin-nav";
import { requireAdmin } from "@/lib/admin/guard";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Admin shell: fixed sidebar from md up; on small screens a header with a menu sheet. Only admins get past this layout.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const name = user.name ?? "مدیر";
  return (
    <div className="min-h-screen bg-gray-1 md:flex">
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-gray-4 bg-white/95 px-4 py-3 backdrop-blur md:hidden">
        <Link href="/admin" className="flex min-w-0 items-center gap-2">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-white"><Building2 className="size-4" aria-hidden /></span>
          <span className="truncate text-sm font-bold text-gray-12">پنل مدیریت</span>
        </Link>
        <MobileNav name={name} />
      </header>

      <aside className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:border-l md:border-gray-4 md:bg-white">
        <div className="flex items-center gap-3 px-5 py-5">
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-white"><Building2 className="size-5" aria-hidden /></span>
          <div className="min-w-0">
            <p className="font-bold text-gray-12">پنل مدیریت</p>
            <p className="truncate text-xs text-gray-8">{name}</p>
          </div>
        </div>
        <nav aria-label="بخش‌های مدیریت" className="flex-1 px-3">
          <SidebarNav />
        </nav>
        <div className="border-t border-gray-4 px-5 py-4 text-xs">
          <Link href="/" className="text-gray-8 hover:text-primary">بازگشت به سایت</Link>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 md:px-8 md:py-8">{children}</main>
      <AdminToaster />
    </div>
  );
}
