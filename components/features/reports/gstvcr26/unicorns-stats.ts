/**
 * GSTVCR26 · Unicorns: display helpers. The figures themselves are computed on
 * the server (unicorns-list endpoint), so no locked row is needed here.
 */
import { trimZero } from "./format";
export const billions = (b: number): string => trimZero(`$${b.toFixed(1)}B`);
export const pct = (part: number, whole: number): string => trimZero(`${whole > 0 ? ((part / whole) * 100).toFixed(1) : "0.0"}%`);
