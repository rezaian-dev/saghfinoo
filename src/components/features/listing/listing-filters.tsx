"use client";

// Filter dialog for the buy and rent pages. The draft stays local until "نمایش نتایج" writes the filters to the URL.
// The footer shows the live number of matching listings from /api/listings/count.
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Building2, Car, Check, Ruler, RotateCcw, SlidersHorizontal, Warehouse, Zap } from "lucide-react";
import SelectField from "@/components/features/shared/select-field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { BATHROOM_OPTIONS, filtersToQuery, hasActiveFilters, type BathroomType, type CountFilter, type ListingFilters } from "@/lib/listing/filters";
import { PROPERTY_LABELS } from "@/lib/listing/labels";
import { toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/utils";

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

// Millions of toman in the form, toman in the URL.
const toMillion = (v: number | undefined) => (v === undefined ? "" : String(Math.round(v / MILLION)));
const fromMillion = (s: string) => (s.trim() === "" || !Number.isFinite(Number(s)) ? undefined : Math.max(0, Math.round(Number(s) * MILLION)));
const toCount = (s: string) => (s.trim() === "" || !Number.isFinite(Number(s)) ? undefined : Math.max(0, Math.round(Number(s))));

function Section({ icon: Icon, title, children }: { icon: React.ComponentType<{ className?: string }>; title: string; children: React.ReactNode }) {
  return (
    <section
      className="space-y-4 rounded-2xl border border-gray-4 bg-white p-4 sm:p-5"
    >
      <h3 className="flex items-center gap-2 text-sm font-extrabold text-gray-12">
        <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="size-4" aria-hidden /></span>
        {title}
      </h3>
      {children}
    </section>
  );
}

// Chip group: one choice at a time, keyboard accessible (radio semantics).
function Chips<T extends string | number>({ label, value, options, onChange }: { label: string; value: T | undefined; options: { value: T | undefined; label: string }[]; onChange: (v: T | undefined) => void }) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-bold text-gray-8">{label}</legend>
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
              className={cn(
                "inline-flex h-9 min-w-12 items-center justify-center gap-1 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-all duration-200 ease-out focus-visible:outline-2 focus-visible:outline-primary active:scale-95",
                active
                  ? "border-primary bg-linear-to-b from-primary to-primary/85 text-white shadow-md shadow-primary/25"
                  : "border-gray-4 bg-white text-gray-12 hover:-translate-y-px hover:border-primary/40 hover:text-primary hover:shadow-sm",
              )}
            >
              {active && o.value !== undefined && <Check className="size-3.5" aria-hidden />}
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function RangeFields({ label, unit, from, to, onFrom, onTo }: { label: string; unit: string; from: string; to: string; onFrom: (s: string) => void; onTo: (s: string) => void }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-bold text-gray-8">{label} <span className="font-normal">({unit})</span></p>
      <div className="grid grid-cols-2 gap-3">
        <Input inputMode="numeric" dir="ltr" placeholder="حداقل" aria-label={`${label} از`} value={from} onChange={(e) => onFrom(e.target.value.replace(/[^\d]/g, ""))} className="h-11 rounded-xl text-start" />
        <Input inputMode="numeric" dir="ltr" placeholder="حداکثر" aria-label={`${label} تا`} value={to} onChange={(e) => onTo(e.target.value.replace(/[^\d]/g, ""))} className="h-11 rounded-xl text-start" />
      </div>
    </div>
  );
}

export default function ListingFilters({ transactionType, city, initial }: { transactionType: "buy" | "rent"; city: string; initial: ListingFilters }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ListingFilters>(initial);
  const [count, setCount] = useState<number | null>(null);
  const active = hasActiveFilters(initial);
  const priceLabel = transactionType === "rent" ? "اجاره ماهانه" : "قیمت کل";
  const activeCount = [draft.propertyType, draft.bedrooms, draft.parking, draft.storage, draft.elevator, draft.bathrooms, draft.bathroomType, draft.minPrice, draft.maxPrice, draft.minSize, draft.maxSize, draft.immediate].filter((v) => v !== undefined && v !== "" && v !== false).length;

  const set = <K extends keyof ListingFilters>(key: K, value: ListingFilters[K]) => setDraft((d) => ({ ...d, [key]: value }));

  // Live count while the dialog is open: debounced, and stale requests are aborted.
  useEffect(() => {
    if (!open) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      const qs = filtersToQuery({ ...draft, sort: "newest", page: 1 });
      const params = new URLSearchParams(qs);
      params.set("transactionType", transactionType);
      params.set("city", city);
      fetch(`/api/listings/count?${params.toString()}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d: { total: number }) => setCount(d.total))
        .catch(() => {});
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [draft, open, transactionType, city]);

  const apply = (next: Partial<ListingFilters>) => {
    const qs = filtersToQuery({ ...next, sort: initial.sort, page: 1 });
    router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    setOpen(false);
  };

  const footerLabel = count === null ? "در حال محاسبه…" : count === 0 ? "نتیجه‌ای نیست" : `نمایش ${toPersianDigits(count)} آگهی`;

  return (
    <Dialog open={open} modal={false} onOpenChange={(v) => { setOpen(v); if (v) { setDraft(initial); setCount(null); } }}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-11 gap-2 rounded-xl border-gray-5 bg-white px-4 text-sm font-bold shadow-sm">
          <SlidersHorizontal className="size-4" aria-hidden />
          فیلترها
          {active && <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] text-white" aria-label="فیلتر فعال است">{toPersianDigits(activeCount || 1)}</span>}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-sm:inset-x-0 max-sm:start-0 max-sm:end-0 max-sm:top-auto max-sm:bottom-0 max-sm:h-[88dvh] max-sm:max-h-[88dvh] max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rtl:translate-x-0 max-sm:rounded-t-3xl max-sm:rounded-b-none flex flex-col gap-0 overflow-hidden border-0 bg-gray-2 p-0 shadow-2xl sm:h-auto sm:max-h-[92vh] sm:max-w-2xl sm:rounded-3xl">
        <div aria-hidden className="mx-auto mt-2 h-1.5 w-12 shrink-0 rounded-full bg-gray-5 sm:hidden" />
        <div aria-hidden className="h-1 w-full bg-linear-to-l from-primary via-primary/70 to-primary/20" />
        <DialogHeader className="flex-row items-start justify-between gap-4 border-b border-gray-4 bg-white px-6 py-5">
          <div className="space-y-1">
            <DialogTitle className="text-lg font-extrabold">فیلترهای جست‌وجو</DialogTitle>
            <DialogDescription className="text-xs text-gray-8">{activeCount ? `${toPersianDigits(activeCount)} فیلتر انتخاب شده` : "هیچ فیلتری انتخاب نشده است"}</DialogDescription>
          </div>
          <Button type="button" variant="ghost" size="sm" className="gap-1.5 text-gray-8" onClick={() => setDraft({ sort: initial.sort, page: 1 })} disabled={!activeCount}>
            <RotateCcw className="size-3.5" aria-hidden /> پاک کردن
          </Button>
        </DialogHeader>

        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          <Section icon={Building2} title="نوع ملک و قیمت">
            <div className="space-y-2">
              <p className="text-xs font-bold text-gray-8">نوع ملک</p>
              <SelectField aria-label="نوع ملک" value={draft.propertyType ?? ""} onValueChange={(v) => set("propertyType", v || undefined)} options={[{ value: "", label: "همه‌ی انواع" }, ...UNIQUE_TYPES.map(([k, v]) => ({ value: k, label: v }))]} />
            </div>
            <RangeFields label={priceLabel} unit="میلیون تومان" from={toMillion(draft.minPrice)} to={toMillion(draft.maxPrice)} onFrom={(s) => set("minPrice", fromMillion(s))} onTo={(s) => set("maxPrice", fromMillion(s))} />
            <RangeFields label="متراژ" unit="متر مربع" from={draft.minSize?.toString() ?? ""} to={draft.maxSize?.toString() ?? ""} onFrom={(s) => set("minSize", toCount(s))} onTo={(s) => set("maxSize", toCount(s))} />
          </Section>

          <Section icon={Ruler} title="ساختار واحد">
            <Chips<number> label="اتاق خواب" value={draft.bedrooms} options={COUNT_OPTIONS} onChange={(v) => set("bedrooms", v as CountFilter | undefined)} />
            <Chips<number> label="سرویس بهداشتی" value={draft.bathrooms} options={BATHROOM_COUNT_OPTIONS} onChange={(v) => set("bathrooms", v as Exclude<CountFilter, 0> | undefined)} />
            <Chips<BathroomType> label="نوع سرویس بهداشتی" value={draft.bathroomType} options={[{ value: undefined, label: "مهم نیست" }, ...BATHROOM_OPTIONS]} onChange={(v) => set("bathroomType", v)} />
          </Section>

          <Section icon={Car} title="پارکینگ، انباری و آسانسور">
            <Chips<number> label="پارکینگ" value={draft.parking} options={COUNT_OPTIONS} onChange={(v) => set("parking", v as CountFilter | undefined)} />
            <Chips<number> label="انباری" value={draft.storage} options={COUNT_OPTIONS} onChange={(v) => set("storage", v as CountFilter | undefined)} />
            <Chips<number> label="آسانسور" value={draft.elevator} options={COUNT_OPTIONS} onChange={(v) => set("elevator", v as CountFilter | undefined)} />
          </Section>

          <Section icon={Zap} title="وضعیت تحویل">
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-gray-4 px-4 py-3 text-sm text-gray-12 has-checked:border-primary has-checked:bg-primary/5">
              <span className="flex items-center gap-2"><Warehouse className="size-4 text-gray-8" aria-hidden />فقط آگهی‌های آماده‌ی تحویل</span>
              <input type="checkbox" checked={Boolean(draft.immediate)} onChange={(e) => set("immediate", e.target.checked || undefined)} className="size-4 accent-primary" />
            </label>
          </Section>
        </div>

        <DialogFooter className="flex-row items-center gap-3 border-t border-gray-4 bg-white px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:justify-between sm:px-6">
          <Button type="button" variant="outline" className="h-11 rounded-xl" onClick={() => apply({ sort: initial.sort, page: 1 })}>
            <RotateCcw className="size-4" aria-hidden /> حذف فیلترها
          </Button>
          <Button type="button" className="h-11 flex-1 rounded-xl bg-primary px-6 font-bold text-white hover:bg-primary/90 sm:flex-none sm:min-w-56" onClick={() => apply(draft)} disabled={count === 0}>
            {footerLabel}
          </Button>
        </DialogFooter>
        <DialogClose className="sr-only">بستن</DialogClose>
      </DialogContent>
    </Dialog>
  );
}
