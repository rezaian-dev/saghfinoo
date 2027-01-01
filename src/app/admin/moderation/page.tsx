import type { Metadata } from "next";
import { Search } from "lucide-react";
import AdminPager from "@/components/features/admin/admin-pager";
import ModerationToggle from "@/components/features/admin/moderation-toggle";
import SelectField from "@/components/features/shared/select-field";
import { pageNumber, searchPattern } from "@/lib/admin/search";
import { connectDB } from "@/lib/db/mongo";
import { Listing } from "@/lib/db/models";
import { toPersianDigits } from "@/lib/format";

export const metadata: Metadata = { title: "بازبینی آگهی‌ها | پنل مدیریت سقفینو" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;
type SearchParams = Promise<{ q?: string; status?: string; page?: string }>;

// Listings with search and a visibility filter; hidden listings are removed from public pages.
export default async function AdminModerationPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const status = sp.status === "hidden" || sp.status === "approved" ? sp.status : "";
  const page = pageNumber(sp.page);

  await connectDB();
  const filter: Record<string, unknown> = {};
  const pattern = searchPattern(q);
  if (pattern) filter.$or = [{ address: pattern }, { city: pattern }, { labelCity: pattern }];
  if (status === "hidden") filter.moderation = "hidden";
  if (status === "approved") filter.moderation = { $ne: "hidden" };

  const [items, total, hiddenCount] = await Promise.all([
    Listing.find(filter, { _id: 0, id: 1, address: 1, labelCity: 1, transactionType: 1, propertyType: 1, moderation: 1 }).sort({ id: 1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
    Listing.countDocuments(filter),
    Listing.countDocuments({ moderation: "hidden" }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-12">بازبینی آگهی‌ها</h1>
        <p className="mt-1 text-sm text-gray-8">{toPersianDigits(hiddenCount)} آگهی پنهان · {toPersianDigits(total)} آگهی در این فهرست</p>
      </div>

      <form role="search" className="grid gap-3 rounded-xl border border-gray-4 bg-white p-3 shadow-border sm:grid-cols-[1fr_200px_auto] md:p-4">
        <label className="flex h-11 items-center gap-2 rounded-lg border border-gray-5 px-3 focus-within:border-primary">
          <Search className="size-4 shrink-0 text-gray-8" aria-hidden />
          <span className="sr-only">جستجوی آگهی</span>
          <input name="q" defaultValue={q} placeholder="نشانی یا شهر" className="w-full min-w-0 bg-transparent text-sm text-gray-12 outline-none placeholder:text-gray-7" />
        </label>
        <SelectField name="status" defaultValue={status} aria-label="وضعیت نمایش" options={[{ value: "", label: "همه آگهی‌ها" }, { value: "approved", label: "نمایش‌داده‌شده" }, { value: "hidden", label: "پنهان‌شده" }]} />
        <button type="submit" className="h-11 rounded-lg bg-primary px-5 text-sm font-medium text-white">اعمال</button>
      </form>

      {items.length === 0 ? (
        <p className="rounded-xl border border-gray-4 bg-white p-8 text-center text-sm text-gray-8">آگهی‌ای با این مشخصات وجود ندارد.</p>
      ) : (
        <ul className="grid gap-3">
          {items.map((item) => {
            const row = item as unknown as { id: number; address?: string; labelCity?: string; transactionType?: string; moderation?: string };
            const hidden = row.moderation === "hidden";
            return (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-4 bg-white p-4 shadow-border">
                <div className="min-w-0">
                  <p className="truncate font-medium text-gray-12">{row.address || `آگهی ${toPersianDigits(row.id)}`}</p>
                  <p className="mt-1 text-xs text-gray-8">
                    {toPersianDigits(row.id)} · {row.labelCity || "—"} · {row.transactionType === "rent" ? "اجاره" : "خرید"}
                    {hidden ? <span className="ms-2 rounded-full bg-gray-2 px-2 py-0.5 text-gray-11">پنهان</span> : null}
                  </p>
                </div>
                <ModerationToggle id={row.id} hidden={hidden} />
              </li>
            );
          })}
        </ul>
      )}

      <AdminPager basePath="/admin/moderation" params={{ q, status }} page={page} pages={pages} />
    </section>
  );
}
