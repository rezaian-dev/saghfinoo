import Link from "next/link";
import { requireAdmin } from "@/lib/admin/guard";

const NAV = [
  { href: "/admin", label: "داشبورد" },
  { href: "/admin/listings", label: "آگهی‌ها" },
  { href: "/admin/agents", label: "مشاوران" },
  { href: "/admin/realestate-cards", label: "دفاتر املاک" },
  { href: "/admin/news", label: "اخبار" },
];

// Admin shell: only users with role "admin" get past this layout.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-screen bg-gray-1">
      <header className="border-b border-gray-4 bg-white">
        <div className="container flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between">
          <p className="font-bold text-gray-12">پنل مدیریت سقفینو</p>
          <nav aria-label="بخش‌های مدیریت" className="-mx-1 flex gap-1 overflow-x-auto">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="shrink-0 rounded-md px-3 py-2 text-sm text-gray-12 hover:bg-gray-3">
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="container py-6">{children}</main>
    </div>
  );
}
