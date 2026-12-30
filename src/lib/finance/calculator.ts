// Iran-market helpers: loan instalments for purchases, and deposit <-> rent conversion for rentals. Pure.

// Monthly instalment of an annuity loan. annualPercent is the nominal yearly rate (e.g. 18 for 18%).
export function monthlyInstallment(principal: number, annualPercent: number, years: number): number {
  const n = Math.round(years * 12);
  if (principal <= 0 || n <= 0) return 0;
  const r = annualPercent / 100 / 12;
  if (r === 0) return principal / n;
  return (principal * r) / (1 - Math.pow(1 + r, -n));
}

// Monthly rent that equals the return of a deposit invested at annualPercent.
export function equivalentRent(deposit: number, annualPercent: number): number {
  return (deposit * annualPercent) / 100 / 12;
}

// Deposit that would earn the same monthly amount as the rent at annualPercent.
export function equivalentDeposit(rent: number, annualPercent: number): number {
  if (annualPercent <= 0) return 0;
  return (rent * 12 * 100) / annualPercent;
}
