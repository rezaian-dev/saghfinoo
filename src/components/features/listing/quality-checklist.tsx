"use client";

// Live completeness meter for the ad form. Scoring lives in lib/listing/quality.
import type { Quality } from "@/lib/listing/quality";
import { toPersianDigits } from "@/lib/format";

export default function QualityChecklist({ quality }: { quality: Quality }) {
  const tone = quality.score >= 80 ? "bg-primary" : quality.score >= 50 ? "bg-gray-11" : "bg-gray-7";
  return (
    <section aria-label="کیفیت آگهی" className="flex flex-col gap-3 rounded-xl border border-gray-4 bg-white p-5 shadow-border md:col-span-2">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-gray-12">کیفیت آگهی</h2>
        <p className="text-sm font-bold text-gray-12" aria-live="polite">{toPersianDigits(quality.score)} از ۱۰۰</p>
      </div>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={quality.score} className="h-2 w-full overflow-hidden rounded-full bg-gray-3">
        <div className={`h-full ${tone} transition-all duration-300`} style={{ width: `${quality.score}%` }} />
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {quality.checks.map((c) => (
          <li key={c.id} className={`flex items-center gap-2 text-xs ${c.ok ? "text-gray-12" : "text-gray-8"}`}>
            <span aria-hidden className={`size-2 rounded-full ${c.ok ? "bg-primary" : "bg-gray-5"}`} />
            {c.label} <span className="text-gray-8">({toPersianDigits(c.points)} امتیاز)</span>
            <span className="sr-only">{c.ok ? "انجام شده" : "انجام نشده"}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
