/**
 * GSTVCR26 · Summary (hero) cards: one highlight per section of the report,
 * each linking to that section. Nothing here is hand-typed:
 *   Data in Full ← live Prod v2 timelines (equity + M&A value since 2022)
 *   Trends       ← each trend's `highlights` (or headline stat) in ./trend-content
 *   Unicorns     ← GET /api/reports/gstvcr26/unicorns-list (summary)
 */
import type { CaptionContext, YearTotal } from "./captions";
import { money } from "./format";
import type { TrendDeepDive } from "./trend-content";
import type { UnicornsSummary } from "./unicorns-data";

export type SummaryIcon = "funding" | "unicorn" | "investors" | "globe" | "trending" | "down" | "ma";

export interface SummaryCard {
  id: string;
  icon: SummaryIcon;
  num: string;
  label: string;
  /** Anchor to jump to; `#trend-expanded-<id>` opens that trend's deep dive. */
  target: string;
}

export interface EcosystemCounts { investors: number; initiatives: number; programs: number }

const LOADING = "…";
const FIRST_YEAR = 2022;
const LAST_MONTH = "Oct 2026";

const sumFrom = (rows: YearTotal[]): number => rows.filter((r) => r.year >= FIRST_YEAR).reduce((s, r) => s + r.total_m, 0);

/** Equity funding + disclosed M&A value, 2022 to the end of the report's date range. */
export function fundingCard(ctx: CaptionContext | undefined): SummaryCard {
  return {
    id: "data",
    icon: "funding",
    num: ctx ? money(sumFrom(ctx.fundingTimeline) + sumFrom(ctx.maTimeline)) : LOADING,
    label: `Invested in sports tech through equity and M&A, ${FIRST_YEAR} to ${LAST_MONTH}`,
    target: "#dealflow",
  };
}

/** The hero cards one trend contributes, each opening that trend's deep dive. */
export function trendCards(trend: TrendDeepDive): SummaryCard[] {
  const hs = trend.highlights ?? [{ num: trend.stat, label: trend.statLabel }];
  return hs.map((h, i) => ({ id: `${trend.id}-${i}`, icon: h.icon ?? "trending", num: h.num, label: h.label, target: `#trend-expanded-${trend.id}` }));
}

export function ecosystemCard(counts: EcosystemCounts | undefined): SummaryCard {
  return {
    id: "ecosystem",
    icon: "investors",
    num: counts ? String(counts.investors + counts.initiatives + counts.programs) : LOADING,
    label: "Investors, initiatives & programs mapped across the global sports ecosystem",
    target: "#ecomap",
  };
}

export function unicornCard(u?: UnicornsSummary): SummaryCard {
  return {
    id: "unicorns",
    icon: "unicorn",
    num: u ? String(u.count) : "…",
    label: u ? `Sports tech unicorns, worth $${Math.floor(u.value)}B+ combined` : "Sports tech unicorns",
    target: "#unicorns",
  };
}

/** The six cards: the funding headline, the trends' highlights in report order, then the unicorns. */
export function buildSummaryCards(ctx: CaptionContext | undefined, trends: TrendDeepDive[], _eco?: EcosystemCounts, unicorns?: UnicornsSummary): SummaryCard[] {
  return [fundingCard(ctx), ...trends.flatMap(trendCards), unicornCard(unicorns)];
}
