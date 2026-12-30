import { toPersianDigits } from "@/lib/format";
import { shortPrice } from "@/lib/listing/price";
import type { PriceInsight } from "@/lib/db/price-insight";

// Server-rendered: how this ad's price per metre compares with similar sale listings in the city.
export default function PriceInsightNote({ insight }: { insight: PriceInsight }) {
  const abs = Math.abs(insight.percent);
  const text = insight.percent === 0 ? "برابر با میانگین منطقه" : insight.percent < 0 ? `${toPersianDigits(abs)}٪ کمتر از میانگین` : `${toPersianDigits(abs)}٪ بیشتر از میانگین`;
  return (
    <section aria-label="تحلیل قیمت" className="flex flex-col gap-2 rounded-xl border border-gray-4 bg-white p-5 shadow-border">
      <h2 className="text-lg font-bold text-gray-12">تحلیل قیمت</h2>
      <p className="text-sm text-gray-12">قیمت هر متر این آگهی {text} است.</p>
      <p className="text-xs text-gray-8">میانه‌ی قیمت هر متر در {toPersianDigits(insight.count)} آگهی مشابه: {shortPrice(insight.medianPerMeter)} تومان</p>
    </section>
  );
}
