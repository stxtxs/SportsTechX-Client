"use client";
/**
 * GSTVCR26 · Deal size bands: funding amount and number of rounds per
 * round-size band for the selected funding period and continent.
 * Raise / Scout only (wrapped in <TierGate block="dealSizeBands">), so the
 * endpoint is never called for Explore readers.
 */
import { useMemo, type ReactNode } from "react";
import { currencySymbol, type ReportCurrency } from "./format";
import { useCurrencySWR } from "./use-currency-swr";
import { BRAND } from "./brand";
import { money, type Period, type RegionCode } from "./captions";

type Band = "under1m" | "1to5m" | "5to10m" | "10to25m" | "25to50m" | "50to100m" | "100mPlus" | "undisclosed";
type Row = { band: Band; total_m: number; deals: number };
type Theme = { bgCard: string; border: string; text: string; textMuted: string; titleColor: string };

/** Band labels in the selected currency (the bands are cut on amounts in that currency). */
const labels = (s: string): Record<Band, string> => ({
  under1m: `Under ${s}1M`,
  "1to5m": `${s}1M–5M`,
  "5to10m": `${s}5M–10M`,
  "10to25m": `${s}10M–25M`,
  "25to50m": `${s}25M–50M`,
  "50to100m": `${s}50M–100M`,
  "100mPlus": `${s}100M+`,
  undisclosed: "Undisclosed amount",
});
const MONO = "'CommitMono','DM Mono',monospace";
/** Share figures are highlighted in brand Red so both % columns read at a glance. */
/** Whole-number share; a share above 0 that rounds to 0 reads "<1%". */
const share = (part: number, whole: number): string | null => {
  if (!whole) return null;
  const v = (part / whole) * 100;
  return v > 0 && v < 0.5 ? "<1" : String(Math.round(v));
};
const pct = (n: string | null) => n == null ? null : <span style={{ color: BRAND.pink, fontWeight: 700 }}> · {n}%</span>;

export function DealSizeBandsSection({ period, region, currency, header, caption, t, isMobile, open = true, filter }: {
  period: Period;
  currency: ReportCurrency;
  region: RegionCode | null;
  header: ReactNode;
  caption: string;
  t: Theme;
  isMobile: boolean;
  /** false shows only the header (collapsed chart). */
  open?: boolean;
  /** Rendered under the header, e.g. the continent filter. */
  filter?: ReactNode;
}) {
  const key = useMemo(() => ["/api/reports/gstvcr26/deal-size-bands", { fundingPeriod: period, fundingRegion: region ?? undefined, currency }] as const, [period, region, currency]);
  const { data, error, isLoading } = useCurrencySWR<{ bands: Row[] }>(key, currency);
  const LABELS = labels(currencySymbol(currency));
  const rows = data?.bands ?? [];
  const disclosed = rows.filter((r) => r.band !== "undisclosed");
  const max = Math.max(1, ...disclosed.map((r) => r.total_m));
  const maxDeals = Math.max(1, ...rows.map((r) => r.deals));
  const total = disclosed.reduce((s, r) => s + r.total_m, 0);
  const deals = rows.reduce((s, r) => s + r.deals, 0);

  return (
    <div style={{ marginTop: 72 }}>
      {header}
      {open && (<>
      {filter}
      <p style={{ fontSize: 16, color: t.textMuted, maxWidth: "none", lineHeight: 1.7, margin: "12px 0 24px" }}>{caption}</p>
      {error && <p role="status" style={{ fontFamily: MONO, fontSize: 12, color: BRAND.pink }}>Could not load the funding round sizes. Please refresh the page.</p>}
      {isLoading && !data && <div style={{ height: 320, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 6 }} />}
      {rows.length > 0 && (
        <div role="table" aria-label="Funding by deal size" style={{ border: `1px solid ${t.border}`, borderRadius: 6, overflow: "hidden" }}>
          <div role="row" style={{ display: "grid", gridTemplateColumns: isMobile ? "110px 1fr" : "160px 1fr 1fr", gap: 16, padding: "12px 20px", background: BRAND.darkTitle, color: "#fff", fontFamily: MONO, fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            <span role="columnheader">Round size</span>
            <span role="columnheader">Amount{total ? ` · ${money(total)}` : ""}</span>
            {!isMobile && <span role="columnheader">Rounds · {deals}</span>}
          </div>
          {rows.map((r, i) => {
            const amountShare = r.band !== "undisclosed" ? share(r.total_m, total) : null;
            const dealShare = share(r.deals, deals);
            return (
              <div key={r.band} role="row" style={{ display: "grid", gridTemplateColumns: isMobile ? "110px 1fr" : "160px 1fr 1fr", gap: 16, alignItems: "center", padding: "14px 20px", borderTop: i ? `1px solid ${t.border}` : "none" }}>
                <span role="cell" style={{ fontFamily: MONO, fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", color: t.titleColor }}>{LABELS[r.band]}</span>
                <div role="cell">
                  {r.band === "undisclosed" ? (
                    <span style={{ fontFamily: MONO, fontSize: 12, color: t.textMuted }}>n/a</span>
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", gap: isMobile ? 6 : 10, flexDirection: isMobile ? "column-reverse" : "row" }}>
                      <div style={{ flex: isMobile ? "none" : 1, width: isMobile ? "100%" : undefined, height: 10, background: t.bgCard, borderRadius: 2 }}>
                        <div style={{ width: `${(r.total_m / max) * 100}%`, height: "100%", background: BRAND.pink, borderRadius: 2 }} />
                      </div>
                      <span style={{ fontFamily: MONO, fontSize: 12, color: t.text, minWidth: isMobile ? 64 : 110, textAlign: "right" }}>{money(r.total_m)}{pct(amountShare)}</span>
                    </div>
                  )}
                  {isMobile && <div style={{ fontFamily: MONO, fontSize: 12, color: t.textMuted, marginTop: 4 }}>{r.deals} rounds{pct(dealShare)}</div>}
                </div>
                {!isMobile && (
                  <div role="cell" style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ flex: 1, height: 10, background: t.bgCard, borderRadius: 2 }}>
                      <div style={{ width: `${(r.deals / maxDeals) * 100}%`, height: "100%", background: BRAND.darkTitle, opacity: 0.55, borderRadius: 2 }} />
                    </div>
                    <span style={{ fontFamily: MONO, fontSize: 12, color: t.text, minWidth: 72, textAlign: "right" }}>{r.deals}{pct(dealShare)}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      </>)}
    </div>
  );
}
