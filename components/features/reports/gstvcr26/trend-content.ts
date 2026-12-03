/**
 * GSTVCR26 · Trends: the shapes of the trend cards and deep dives (types only).
 * The trends are the report's document (reports.content.trendDeepDives; paid parts in
 * reports.content.trendExtras, locked for Explore), edited in the admin panel.
 */

export type TrendFigure = { value: string; label: string };

/** One bar per item; `group` charts show one bar per series for each row. */
export type TrendChart =
  | {
      kind: "bars";
      title: string;
      note?: string;
      unit: "usd_m" | "count" | "pct" | "usd_b";
      items: { label: string; value: number; display?: string; highlight?: boolean }[];
    }
  | {
      kind: "group";
      title: string;
      note?: string;
      unit: "usd_m" | "count" | "pct";
      series: string[];
      rows: { label: string; values: (number | null)[]; displays?: (string | null)[] }[];
    };

export type TrendEvidence = { who: string; what: string; date: string; why: string };
export type TrendWatch = { name: string; country: string; note: string };
export type TrendSource = { label: string; url: string };
export type TrendHighlight = { num: string; label: string; icon?: "funding" | "unicorn" | "investors" | "globe" | "trending" | "down" | "ma" };

/** 100% stacked horizontal bars: one row per company, parts in % (first part is highlighted). */
export type TrendShareChart = {
  title: string;
  subtitle?: string;
  parts: string[];
  /** `values` set the bar widths; `displays` are the rounded labels. */
  rows: { label: string; values: number[]; displays: string[] }[];
  note?: string;
};

export type TrendDeepDive = {
  id: string;
  tag: string;
  /** Short card title. */
  title: string;
  /** Long headline shown after the title at the top of the deep dive ("" for none). */
  headline: string;
  summary: string;
  category: string;
  stat: string;
  statLabel: string;
  /** Hero (Summary) cards this trend contributes, each linking to the trend; defaults to stat / statLabel. */
  highlights?: TrendHighlight[];
  icon: "merge" | "watch" | "plane" | "globe" | "spark";
  /** A bonus story: shown after the main trends with a BONUS badge. */
  bonus?: boolean;
  /** Optional box at the top of the deep dive, above the big figures; `footnote` sits under it. */
  lead?: { title: string; text: string[]; chart?: TrendShareChart; footnote?: string };
  figures: TrendFigure[];
  /** Paragraphs; an entry starting "### " is a subheading. */
  happening: string[];
  charts: TrendChart[];
  evidenceTitle: string;
  evidence: TrendEvidence[];
  watch: TrendWatch[];
  meaning: string[];
  risks: string;
  narrative: string;
  sources: TrendSource[];
};

// The trends themselves are the report's document (reports.content.trendDeepDives), edited in the
// admin panel; nothing is bundled here (moved to the database 3 Dec 2026).
