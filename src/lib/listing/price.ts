// Compact Persian price labels for map pins and cards. Pure.
import { toPersianDigits } from "@/lib/format";

// "۴٫۲ میلیارد", "۵۰۰ میلیون", or the full amount below a million.
export function shortPrice(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "";
  if (amount >= 1_000_000_000) return `${toPersianDigits((amount / 1_000_000_000).toFixed(1).replace(".", "٫"))} میلیارد`;
  if (amount >= 1_000_000) return `${toPersianDigits(Math.round(amount / 1_000_000))} میلیون`;
  return toPersianDigits(amount);
}

// Median of a list of numbers (0 for an empty list). Pure.
export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

// Percent difference of a value from a reference (e.g. -12 means 12% below). Pure.
export function percentFrom(value: number, reference: number): number {
  if (reference <= 0) return 0;
  return Math.round(((value - reference) / reference) * 100);
}
