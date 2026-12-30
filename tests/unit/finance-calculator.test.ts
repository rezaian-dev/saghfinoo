// Loan instalment and deposit/rent conversion.
import { test } from "node:test";
import assert from "node:assert/strict";
import { equivalentDeposit, equivalentRent, monthlyInstallment } from "@/lib/finance/calculator";

test("zero-rate loan is principal over months", () => {
  assert.equal(monthlyInstallment(1200, 0, 1), 100);
});

test("annuity instalment matches the standard formula", () => {
  // 1,000,000 at 12% for 1 year: about 88,848.79 per month.
  assert.ok(Math.abs(monthlyInstallment(1_000_000, 12, 1) - 88_848.79) < 0.01);
});

test("no loan or no term gives zero", () => {
  assert.equal(monthlyInstallment(0, 18, 10), 0);
  assert.equal(monthlyInstallment(500, 18, 0), 0);
});

test("deposit and rent convert back and forth", () => {
  const rent = equivalentRent(1_200_000_000, 24);
  assert.equal(rent, 24_000_000);
  assert.equal(equivalentDeposit(rent, 24), 1_200_000_000);
});

test("zero conversion rate gives zero deposit instead of dividing by zero", () => {
  assert.equal(equivalentDeposit(10, 0), 0);
});
