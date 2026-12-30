"use client";

// Purchase: loan instalment. Rental: deposit <-> monthly rent at a bank-style rate. Pure math in lib/finance.
import { useState } from "react";
import { equivalentDeposit, equivalentRent, monthlyInstallment } from "@/lib/finance/calculator";
import { formatPrice, toPersianDigits } from "@/lib/format";

const field = "h-11 w-full rounded-lg border border-gray-5 bg-white px-3 text-sm text-gray-12 outline-none focus:border-primary";
const num = (v: string) => Number(v.replace(/[^\d.]/g, "")) || 0;

export default function ListingCalculator({ transactionType, price, rent }: { transactionType: "buy" | "rent"; price?: number; rent?: number }) {
  const [share, setShare] = useState("60");
  const [rate, setRate] = useState("18");
  const [years, setYears] = useState("10");
  const [deposit, setDeposit] = useState("");
  const [monthly, setMonthly] = useState("");

  if (transactionType === "buy") {
    if (!price) return null;
    const loan = (price * num(share)) / 100;
    const installment = monthlyInstallment(loan, num(rate), num(years));
    return (
      <section aria-label="ماشین‌حساب وام" className="flex flex-col gap-4 rounded-xl border border-gray-4 bg-white p-5 shadow-border">
        <h2 className="text-lg font-bold text-gray-12">ماشین‌حساب وام</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1 text-xs text-gray-8">درصد وام (%)<input inputMode="numeric" className={field} value={share} onChange={(e) => setShare(e.target.value)} /></label>
          <label className="grid gap-1 text-xs text-gray-8">نرخ سالانه (%)<input inputMode="numeric" className={field} value={rate} onChange={(e) => setRate(e.target.value)} /></label>
          <label className="grid gap-1 text-xs text-gray-8">مدت (سال)<input inputMode="numeric" className={field} value={years} onChange={(e) => setYears(e.target.value)} /></label>
        </div>
        <p className="text-sm text-gray-12" aria-live="polite">
          مبلغ وام: {formatPrice(Math.round(loan))} · قسط ماهانه تقریبی: <span className="font-bold">{formatPrice(Math.round(installment))}</span>
        </p>
        <p className="text-xs text-gray-8">این عدد تخمینی است و شرایط بانک‌ها متفاوت است.</p>
      </section>
    );
  }

  const baseRent = rent ?? 0;
  const dep = num(deposit);
  const rentFromDeposit = equivalentRent(dep, num(rate));
  const depFromRent = equivalentDeposit(num(monthly) || baseRent, num(rate));
  return (
    <section aria-label="ماشین‌حساب اجاره" className="flex flex-col gap-4 rounded-xl border border-gray-4 bg-white p-5 shadow-border">
      <h2 className="text-lg font-bold text-gray-12">ماشین‌حساب ودیعه و اجاره</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1 text-xs text-gray-8">نرخ بازده سالانه (%)<input inputMode="numeric" className={field} value={rate} onChange={(e) => setRate(e.target.value)} /></label>
        <label className="grid gap-1 text-xs text-gray-8">ودیعه (تومان)<input inputMode="numeric" className={field} value={deposit} onChange={(e) => setDeposit(e.target.value)} /></label>
        <label className="grid gap-1 text-xs text-gray-8">اجاره ماهانه (تومان)<input inputMode="numeric" className={field} value={monthly} placeholder={baseRent ? toPersianDigits(baseRent) : ""} onChange={(e) => setMonthly(e.target.value)} /></label>
      </div>
      <p className="text-sm text-gray-12" aria-live="polite">
        {dep > 0 && <>اجاره‌ی معادل این ودیعه: <span className="font-bold">{formatPrice(Math.round(rentFromDeposit))}</span> در ماه</>}
        {dep === 0 && (num(monthly) || baseRent) > 0 && <>ودیعه‌ی معادل این اجاره: <span className="font-bold">{formatPrice(Math.round(depFromRent))}</span></>}
      </p>
      <p className="text-xs text-gray-8">محاسبه بر پایه‌ی نرخ بازده‌ی وارد‌شده است و قیمت بازار را تضمین نمی‌کند.</p>
    </section>
  );
}
