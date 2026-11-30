/**
 * GSTVCR26 number formats (Nov 2026): every dollar amount and percentage the
 * report computes is rounded to one decimal place; a trailing ".0" is dropped.
 *   money(12979) → "$13B" · money(412) → "$412M" · money(3.4) → "$3.4M"
 *   pctText(57.64) → "57.6%"
 * Amounts arrive in millions of the selected report currency (USD or EUR). Editorial copy (quotes, prices, CMS text)
 * is left as written.
 */

const ONE_DECIMAL = { minimumFractionDigits: 1, maximumFractionDigits: 1 } as const;

/** Drops a trailing ".0" ("$412.0M" to "$412M", "2,330.0" to "2,330"). */
export const trimZero = (s: string): string => s.replace(/\.0(?!\d)/g, "");

/** Round to one decimal place, as a number. */
export const round1 = (n: number): number => Math.round(n * 10) / 10;

export type ReportCurrency = "USD" | "EUR";
const SYMBOL: Record<ReportCurrency, string> = { USD: "$", EUR: "€" };
let current: ReportCurrency = "USD";

/** The currency the report's live figures are shown in (set by the report's USD / EUR toggle). */
export function setReportCurrency(c: ReportCurrency): void {
  current = c;
}
export const reportCurrency = (): ReportCurrency => current;
export const currencySymbol = (c: ReportCurrency = current): string => SYMBOL[c];

/** "$13.0B" from 1,000M up, "$412.0M" below. Pass `cur` for figures that stay in one currency. */
export function money(m: number, cur: ReportCurrency = current): string {
  const sym = SYMBOL[cur];
  if (Math.abs(m) >= 1000) return trimZero(`${sym}${(m / 1000).toFixed(1)}B`);
  return trimZero(`${sym}${m.toFixed(1)}M`);
}

/** A millions figure for columns already headed "($M)": "1,234.0". */
export function millions(m: number): string {
  return trimZero(m.toLocaleString('en-US', ONE_DECIMAL));
}

/** part as a share of whole, rounded to one decimal (0 when whole is 0). */
export function pctOf(part: number, whole: number): number {
  return whole > 0 ? round1((part / whole) * 100) : 0;
}

/** A percentage value (already ×100) as "57.6%". */
export function pctText(n: number): string {
  return trimZero(`${n.toFixed(1)}%`);
}
