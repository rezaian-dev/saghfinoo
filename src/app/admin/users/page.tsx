import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/guard";
import { pageNumber, searchPattern } from "@/lib/admin/search";
import { connectDB } from "@/lib/db/mongo";
import mongoose from "mongoose";
import { toPersianDigits, formatPersianDate } from "@/lib/format";
import AdminPager from "@/components/features/admin/admin-pager";
import UserRoleSelect from "@/components/features/admin/user-role-select";
import SelectField from "@/components/features/shared/select-field";
import { Search } from "lucide-react";

export const metadata: Metadata = { title: "کاربران | پنل مدیریت سقفینو" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;
type SearchParams = Promise<{ q?: string; role?: string; page?: string }>;

// Accounts with search by name, email or username, a role filter, and role changes in place.
export default async function AdminUsersPage({ searchParams }: { searchParams: SearchParams }) {
  const me = await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const role = sp.role === "admin" || sp.role === "user" ? sp.role : "";
  const page = pageNumber(sp.page);

  await connectDB();
  const filter: Record<string, unknown> = {};
  const pattern = searchPattern(q);
  if (pattern) filter.$or = [{ name: pattern }, { email: pattern }, { username: pattern }];
  if (role === "admin") filter.role = "admin";
  if (role === "user") filter.role = { $ne: "admin" };

  const users = mongoose.connection.db!.collection("users");
  const [items, total] = await Promise.all([
    users
      .find(filter, { projection: { name: 1, email: 1, username: 1, role: 1, createdAt: 1 } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .toArray(),
    users.countDocuments(filter),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-12">کاربران</h1>
        <p className="mt-1 text-sm text-gray-8">{toPersianDigits(total)} حساب · نقش‌ها را از همین صفحه تغییر دهید</p>
      </div>

      <form role="search" className="grid gap-3 rounded-xl border border-gray-4 bg-white p-3 shadow-border sm:grid-cols-[1fr_200px_auto] md:p-4">
        <label className="flex h-11 items-center gap-2 rounded-lg border border-gray-5 px-3 focus-within:border-primary">
          <Search className="size-4 shrink-0 text-gray-8" aria-hidden />
          <span className="sr-only">جستجوی کاربر</span>
          <input name="q" defaultValue={q} placeholder="نام، ایمیل یا نام کاربری" className="w-full min-w-0 bg-transparent text-sm text-gray-12 outline-none placeholder:text-gray-7" />
        </label>
        <SelectField name="role" defaultValue={role} aria-label="فیلتر نقش" options={[{ value: "", label: "همه نقش‌ها" }, { value: "user", label: "کاربران" }, { value: "admin", label: "مدیران" }]} />
        <button type="submit" className="h-11 rounded-lg bg-primary px-5 text-sm font-medium text-white">اعمال</button>
      </form>

      {items.length === 0 ? (
        <p className="rounded-xl border border-gray-4 bg-white p-8 text-center text-sm text-gray-8">کاربری با این مشخصات پیدا نشد.</p>
      ) : (
        <ul className="divide-y divide-gray-4 overflow-hidden rounded-xl border border-gray-4 bg-white shadow-border">
          {items.map((u) => {
            const id = String(u._id);
            return (
              <li key={id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate font-bold text-gray-12">{String(u.name ?? "بدون نام")}</p>
                  <p className="truncate text-xs text-gray-8" dir="ltr">{String(u.email ?? u.username ?? "")}</p>
                  {u.createdAt && <p className="text-xs text-gray-7">عضویت: {formatPersianDate(u.createdAt as Date)}</p>}
                </div>
                <UserRoleSelect id={id} role={u.role === "admin" ? "admin" : "user"} self={id === me.id} />
              </li>
            );
          })}
        </ul>
      )}

      <AdminPager basePath="/admin/users" params={{ q, role }} page={page} pages={pages} />
    </section>
  );
}
