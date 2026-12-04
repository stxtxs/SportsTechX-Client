/**
 * GSTVCR26 · Summary (hero) cards: one highlight per section of the report,
 * each linking to that section. Nothing here is hand-typed:
 *   Data in Full ← live Prod v2 timelines (equity + M&A value since 2022)
 *   Trends       ← each trend's `highlights` (or headline stat) in ./trend-content
 *   Unicorns     ← GET /api/reports/gstvcr26/unicorns-list (summary)
 */
import type { CaptionContext, YearTotal } from "./captions";
import { money, trimZero } from "./format";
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
    label: `Equity funding and disclosed M&A value, ${FIRST_YEAR} to ${LAST_MONTH}`,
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
    label: "Investors, initiatives & programmes mapped across the global sports ecosystem",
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

/** Projection rule used across the report: Jan–Oct / 10 × 12, plus a 15% reporting-lag buffer. */
const PROJECT = (janOct: number): number => (janOct / 10) * 12 * 1.15;
const LAST_YEAR = 2026;

/**
 * Projected 2026 deal flow (equity funding + disclosed M&A value), compared with
 * the last bigger full year in the window and with 2025. All from the live timelines.
 */
export function dealFlowCard(ctx: CaptionContext | undefined): SummaryCard {
  const base = { id: "dealflow", icon: "ma" as const, target: "#dealflow" };
  if (!ctx) return { ...base, num: LOADING, label: `Projected sports tech deal flow (funding + M&A), ${LAST_YEAR}` };
  const total = (y: number) =>
    (ctx.fundingTimeline.find((r) => r.year === y)?.total_m ?? 0) + (ctx.maTimeline.find((r) => r.year === y)?.total_m ?? 0);
  const projected = PROJECT(total(LAST_YEAR));
  let bigger: number | undefined;
  for (let y = LAST_YEAR - 1; y >= FIRST_YEAR; y--) if (total(y) >= projected) { bigger = y; break; }
  const prev = total(LAST_YEAR - 1);
  const notes: string[] = [];
  if (bigger) notes.push(`biggest year since ${bigger} (${money(total(bigger))})`);
  if (prev > 0) notes.push(`${trimZero((projected / prev).toFixed(1))}x ${LAST_YEAR - 1}`);
  const head = `Projected ${LAST_YEAR} deal flow (funding + M&A)`;
  return { ...base, num: money(projected), label: notes.length ? `${head}: ${notes.join("; ")}` : head };
}

/** Hero order, by card id: row 1 funding + projected deal flow, row 2 the −21% and prediction markets, row 3 unicorns and Asia-Pacific. */
const HERO_ORDER = ["data", "dealflow", "full-stack-0", "prediction-markets-0", "unicorns", "map-redraws-0"];
/** Trend highlights not shown in the hero (the Jan–Oct M&A multiple, replaced by the deal-flow card). */
const HERO_HIDDEN = new Set(["full-stack-1"]);

/** The six cards in HERO_ORDER; any other trend highlight follows at the end. */
export function buildSummaryCards(ctx: CaptionContext | undefined, trends: TrendDeepDive[], _eco?: EcosystemCounts, unicorns?: UnicornsSummary): SummaryCard[] {
  const all = [fundingCard(ctx), dealFlowCard(ctx), ...trends.flatMap(trendCards), unicornCard(unicorns)].filter((c) => !HERO_HIDDEN.has(c.id));
  const rank = (c: SummaryCard) => { const i = HERO_ORDER.indexOf(c.id); return i < 0 ? HERO_ORDER.length : i; };
  return all.map((c, i) => ({ c, i })).sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i).map(({ c }) => c);
}
