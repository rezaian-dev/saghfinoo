"use client";

// Filter dialog for the buy and rent pages. The draft is local; "نمایش نتایج" writes the filters to the URL.
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { BATHROOM_OPTIONS, filtersToQuery, hasActiveFilters, type BathroomType, type CountFilter, type ListingFilters } from "@/lib/listing/filters";
import { PROPERTY_LABELS } from "@/lib/listing/labels";

const MILLION = 1_000_000;
// Property types with unique labels (apartment and farm share one label).
const UNIQUE_TYPES = Object.entries(PROPERTY_LABELS).filter(([, v], i, arr) => arr.findIndex(([, x]) => x === v) === i);

const COUNT_OPTIONS: { value: CountFilter | undefined; label: string }[] = [
  { value: undefined, label: "هر تعداد" },
  { value: 0, label: "ندارد" },
  { value: 1, label: "۱+" },
  { value: 2, label: "۲+" },
  { value: 3, label: "۳+" },
  { value: 4, label: "۴+" },
  { value: 5, label: "۵+" },
];

// Health services start at one: "ندارد" is not a valid choice for them.
const BATHROOM_COUNT_OPTIONS = [{ value: undefined, label: "هر تعداد" }, ...COUNT_OPTIONS.slice(2)];

function Segmented<T extends string | number>({
  label, value, options, onChange,
}: {
  label: string;
  value: T | undefined;
  options: { value: T | undefined; label: string }[];
  onChange: (v: T | undefined) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-bold text-gray-12">{label}</legend>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={String(o.value)}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.value)}
              className={`h-9 min-w-12 rounded-lg border px-3 text-sm transition-colors ${
                active ? "border-primary bg-primary/5 font-bold text-primary" : "border-gray-4 bg-white text-gray-12 hover:bg-gray-2"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

// Millions of toman in the form, toman in the URL.
const toMillion = (v: number | undefined) => (v === undefined ? "" : String(Math.round(v / MILLION)));
const fromMillion = (s: string) => (s.trim() === "" || !Number.isFinite(Number(s)) ? undefined : Math.max(0, Math.round(Number(s) * MILLION)));

export default function ListingFilters({ transactionType, initial }: { transactionType: "buy" | "rent"; initial: ListingFilters }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ListingFilters>(initial);
  const active = hasActiveFilters(initial);
  const priceLabel = transactionType === "rent" ? "اجاره ماهانه" : "قیمت کل";

  const set = <K extends keyof ListingFilters>(key: K, value: ListingFilters[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const apply = (next: Partial<ListingFilters>) => {
    const qs = filtersToQuery({ ...next, sort: initial.sort, page: 1 });
    router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    setOpen(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (v) setDraft(initial);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" className="h-11 gap-2 rounded-lg bg-white px-4 text-sm font-normal">
          <SlidersHorizontal className="size-4" aria-hidden />
          فیلترها
          {active && <span className="size-2 rounded-full bg-primary" aria-label="فیلتر فعال است" />}
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-xl">
        <DialogHeader className="border-b border-gray-4 px-6 py-5">
          <DialogTitle className="text-lg">فیلترها</DialogTitle>
          <DialogDescription className="sr-only">فیلترهای جست‌وجو را انتخاب کنید و نمایش نتایج را بزنید.</DialogDescription>
        </DialogHeader>

        <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
          <div className="space-y-2">
            <label htmlFor="filter-type" className="text-sm font-bold text-gray-12">نوع ملک</label>
            <select
              id="filter-type"
              value={draft.propertyType ?? ""}
              onChange={(e) => set("propertyType", e.target.value || undefined)}
              className="h-11 w-full rounded-lg border border-gray-4 bg-white px-3 text-sm text-gray-12 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <option value="">همه‌ی انواع</option>
              {UNIQUE_TYPES.map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-2">
              <span className="text-sm font-bold text-gray-12">{priceLabel}</span>
              <Input inputMode="numeric" dir="ltr" placeholder="از" value={toMillion(draft.minPrice)} onChange={(e) => set("minPrice", fromMillion(e.target.value))} className="h-11 rounded-lg text-start" />
              <span className="block text-xs text-gray-8">میلیون تومان</span>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-bold text-gray-12">&nbsp;</span>
              <Input inputMode="numeric" dir="ltr" placeholder="تا" value={toMillion(draft.maxPrice)} onChange={(e) => set("maxPrice", fromMillion(e.target.value))} className="h-11 rounded-lg text-start" />
              <span className="block text-xs text-gray-8">میلیون تومان</span>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-2">
              <span className="text-sm font-bold text-gray-12">متراژ</span>
              <Input inputMode="numeric" dir="ltr" placeholder="از" value={draft.minSize ?? ""} onChange={(e) => set("minSize", e.target.value ? Math.max(0, Math.round(Number(e.target.value))) : undefined)} className="h-11 rounded-lg text-start" />
              <span className="block text-xs text-gray-8">متر مربع</span>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-bold text-gray-12">&nbsp;</span>
              <Input inputMode="numeric" dir="ltr" placeholder="تا" value={draft.maxSize ?? ""} onChange={(e) => set("maxSize", e.target.value ? Math.max(0, Math.round(Number(e.target.value))) : undefined)} className="h-11 rounded-lg text-start" />
              <span className="block text-xs text-gray-8">متر مربع</span>
            </label>
          </div>

          <Segmented<number> label="اتاق خواب" value={draft.bedrooms} options={COUNT_OPTIONS} onChange={(v) => set("bedrooms", v as CountFilter | undefined)} />
          <Segmented<number> label="پارکینگ" value={draft.parking} options={COUNT_OPTIONS} onChange={(v) => set("parking", v as CountFilter | undefined)} />
          <Segmented<number> label="انباری" value={draft.storage} options={COUNT_OPTIONS} onChange={(v) => set("storage", v as CountFilter | undefined)} />
          <Segmented<number> label="سرویس بهداشتی" value={draft.bathrooms} options={BATHROOM_COUNT_OPTIONS} onChange={(v) => set("bathrooms", v as Exclude<CountFilter, 0> | undefined)} />
          <Segmented<number> label="آسانسور" value={draft.elevator} options={COUNT_OPTIONS} onChange={(v) => set("elevator", v as CountFilter | undefined)} />
          <Segmented<BathroomType> label="نوع سرویس بهداشتی" value={draft.bathroomType} options={[{ value: undefined, label: "مهم نیست" }, ...BATHROOM_OPTIONS]} onChange={(v) => set("bathroomType", v)} />

          <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-12">
            <input type="checkbox" checked={Boolean(draft.immediate)} onChange={(e) => set("immediate", e.target.checked || undefined)} className="size-4 accent-primary" />
            فقط آگهی‌های آماده‌ی تحویل
          </label>
        </div>

        <DialogFooter className="flex-row gap-2 border-t border-gray-4 bg-white px-6 py-4 sm:justify-between">
          <Button
            type="button"
            variant="outline"
            className="h-11 flex-1 rounded-lg sm:flex-none"
            onClick={() => apply({ sort: initial.sort, page: 1 })}
          >
            حذف فیلترها
          </Button>
          <Button type="button" className="h-11 flex-1 rounded-lg bg-primary text-white sm:flex-none sm:px-10" onClick={() => apply(draft)}>
            نمایش نتایج
          </Button>
        </DialogFooter>
        <DialogClose className="sr-only">بستن</DialogClose>
      </DialogContent>
    </Dialog>
  );
}
