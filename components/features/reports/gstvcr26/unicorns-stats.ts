/**
 * GSTVCR26 · Unicorns: display helpers. The figures themselves are computed on
 * the server (unicorns-list endpoint), so no locked row is needed here.
 */
export const billions = (b: number): string => `$${b.toFixed(1)}B`;
export const pct = (part: number, whole: number): string => `${whole > 0 ? ((part / whole) * 100).toFixed(1) : "0.0"}%`;
