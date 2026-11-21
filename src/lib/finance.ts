/** Monthly EMI on a reducing-balance loan, rounded to the nearest rupee. */
export function calcEmi(principal: number, annualRatePct: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRatePct / 12 / 100;
  if (r === 0) return Math.round(principal / months);
  const f = Math.pow(1 + r, months);
  return Math.round((principal * r * f) / (f - 1));
}

export const LOAN_DEFAULTS = {
  ratePct: 11.5,
  downPaymentPct: 20,
  months: 60,
} as const;

/** "From" EMI shown on car cards, using the default loan terms. */
export function startingEmi(price: number): number {
  const principal = price * (1 - LOAN_DEFAULTS.downPaymentPct / 100);
  return calcEmi(principal, LOAN_DEFAULTS.ratePct, LOAN_DEFAULTS.months);
}

export function formatPrice(rupees: number): string {
  const trim = (n: number) => n.toFixed(2).replace(/\.?0+$/, "");
  if (rupees >= 1_00_00_000) return `₹${trim(rupees / 1_00_00_000)} Cr`;
  if (rupees >= 1_00_000) return `₹${trim(rupees / 1_00_000)} Lakh`;
  return `₹${Math.round(rupees).toLocaleString("en-IN")}`;
}

export function formatRupees(rupees: number): string {
  return `₹${Math.round(rupees).toLocaleString("en-IN")}`;
}
