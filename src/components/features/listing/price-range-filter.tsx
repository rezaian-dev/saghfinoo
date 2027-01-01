"use client";

import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/utils";

const MILLION = 1_000_000;
const SCALE = 100; // slider steps

// Log scale: prices span from a few million to hundreds of billions, so equal slider distances are equal ratios.
const RANGE = {
  buy: { maxMillion: 400_000, presets: [
    { label: "تا ۵۰۰ میلیون", min: undefined, max: 500 },
    { label: "۵۰۰ میلیون تا ۲ میلیارد", min: 500, max: 2_000 },
    { label: "۲ تا ۱۰ میلیارد", min: 2_000, max: 10_000 },
    { label: "بیش از ۱۰ میلیارد", min: 10_000, max: undefined },
  ] },
  rent: { maxMillion: 300, presets: [
    { label: "تا ۱۵ میلیون", min: undefined, max: 15 },
    { label: "۱۵ تا ۳۰ میلیون", min: 15, max: 30 },
    { label: "۳۰ تا ۵۰ میلیون", min: 30, max: 50 },
    { label: "بیش از ۵۰ میلیون", min: 50, max: undefined },
  ] },
} as const;

type Kind = keyof typeof RANGE;

const toPos = (million: number, max: number) => (million <= 1 ? 0 : Math.round((SCALE * Math.log(million)) / Math.log(max)));
const fromPos = (pos: number, max: number) => (pos <= 0 ? 0 : Math.round(Math.exp((pos / SCALE) * Math.log(max))));
const formatMillion = (million: number) => toPersianDigits(million.toLocaleString("en-US"));
const parseMillion = (text: string) => (text.replace(/[^\d]/g, "") === "" ? undefined : Number(text.replace(/[^\d]/g, "")));

type Props = {
  transactionType: Kind;
  min: number | undefined; // raw toman
  max: number | undefined; // raw toman
  onChange: (range: { min: number | undefined; max: number | undefined }) => void;
};

// Price filter: log-scale range slider, exact inputs (kept in sync), quick presets and a plain-language summary.
export default function PriceRangeFilter({ transactionType, min, max, onChange }: Props) {
  const id = useId();
  const { maxMillion, presets } = RANGE[transactionType];
  const lowM = min === undefined ? 0 : Math.round(min / MILLION);
  const highM = max === undefined ? maxMillion : Math.round(max / MILLION);
  const lowPos = min === undefined ? 0 : toPos(lowM, maxMillion);
  const highPos = max === undefined ? SCALE : toPos(highM, maxMillion);
  const unit = transactionType === "rent" ? "میلیون تومان در ماه" : "میلیون تومان";

  const emit = (lo: number | undefined, hi: number | undefined) =>
    onChange({ min: lo && lo > 0 ? lo * MILLION : undefined, max: hi === undefined || hi >= maxMillion ? undefined : hi * MILLION });

  const onSlider = ([a, b]: number[]) => {
    const lo = a <= 0 ? 0 : fromPos(a, maxMillion);
    const hi = b >= SCALE ? undefined : fromPos(b, maxMillion);
    emit(lo, hi);
  };

  const summary =
    min === undefined && max === undefined
      ? "همه‌ی قیمت‌ها"
      : `از ${formatMillion(lowM)} تا ${max === undefined ? "بیشتر از" : formatMillion(highM)} ${unit}`;

  return (
    <fieldset className="space-y-4">
      <legend className="mb-3 flex w-full items-center justify-between gap-2 text-xs font-bold text-gray-8">
        <span>{transactionType === "rent" ? "اجاره ماهانه" : "قیمت کل"}</span>
        <span className="font-normal text-gray-11" aria-live="polite">{summary}</span>
      </legend>

      <Slider
        dir="rtl"
        min={0}
        max={SCALE}
        step={1}
        value={[lowPos, highPos]}
        onValueChange={onSlider}
        aria-label="محدوده‌ی قیمت"
        className="px-2 pt-2"
      />

      <div className="grid grid-cols-2 gap-3">
        <label htmlFor={`${id}-min`} className="space-y-1">
          <span className="text-[11px] text-gray-8">حداقل</span>
          <Input
            id={`${id}-min`}
            inputMode="numeric"
            dir="ltr"
            placeholder="۰"
            value={min === undefined ? "" : String(Math.round(min / MILLION))}
            onChange={(e) => emit(parseMillion(e.target.value), max === undefined ? undefined : highM)}
            className="h-11 rounded-xl text-start tabular-nums"
          />
        </label>
        <label htmlFor={`${id}-max`} className="space-y-1">
          <span className="text-[11px] text-gray-8">حداکثر</span>
          <Input
            id={`${id}-max`}
            inputMode="numeric"
            dir="ltr"
            placeholder="بدون سقف"
            value={max === undefined ? "" : String(Math.round(max / MILLION))}
            onChange={(e) => emit(min === undefined ? undefined : lowM, parseMillion(e.target.value))}
            className="h-11 rounded-xl text-start tabular-nums"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => {
          const active = (preset.min ?? 0) * MILLION === (min ?? 0) && (preset.max === undefined ? undefined : preset.max * MILLION) === max;
          return (
            <Button
              key={preset.label}
              type="button"
              variant="outline"
              size="sm"
              aria-pressed={active}
              onClick={() => emit(preset.min, preset.max)}
              className={cn(
                "h-8 rounded-full px-3 text-xs transition-colors duration-200",
                active && "border-primary bg-tint-1 text-primary hover:bg-tint-1",
              )}
            >
              {preset.label}
            </Button>
          );
        })}
      </div>
    </fieldset>
  );
}
