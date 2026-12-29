// Persian number and price formatting.
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

// Converts Latin digits to Persian digits.
export const toPersianDigits = (value: string | number): string =>
  String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);

// Formats a toman price as "۴ میلیارد تومان" (billion/million scale).
export function formatPrice(price: number): string {
  if (price >= 1_000_000_000) return `${toPersianDigits(+(price / 1_000_000_000).toFixed(2))} میلیارد تومان`;
  if (price >= 1_000_000) return `${toPersianDigits(+(price / 1_000_000).toFixed(2))} میلیون تومان`;
  return `${toPersianDigits(price.toLocaleString("en-US"))} تومان`;
}

// Persian long date in Tehran time, for article dates.
export const formatPersianDate = (value: Date | string | undefined): string =>
  value ? new Intl.DateTimeFormat("fa-IR", { dateStyle: "long", timeZone: "Asia/Tehran" }).format(new Date(value)) : "";
