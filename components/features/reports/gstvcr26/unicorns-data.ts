/**
 * GSTVCR26 · Unicorns: types and display constants.
 *
 * The list itself lives on the server (SportsTechX-Services,
 * src/modules/reports/gstvcr26/gstvcr26-unicorns.data.ts) and comes from
 * GET /api/reports/gstvcr26/unicorns-list, so rows beyond the free top 10
 * never reach Explore readers. Source of truth: Google Sheet "Unicorns 2026"
 * (id 1L59trSN0tRvrgZEk8L4aWwQvuZ3cG2vQsQ835wrkvJw, tab "Unicorns 2026").
 */

export type UnicornSector = "fans" | "athletes" | "execs";
export type UnicornStatus = "public" | "owned" | "private";
export type UnicornContinent = "North America" | "Europe" | "Asia" | "South America" | "Oceania" | "Africa";

export interface Unicorn {
  name: string;
  domain: string;
  city: string;
  country: string;
  continent: UnicornContinent;
  /** $B. Null when the company was not on the 2025 list. */
  val2025: number | null;
  /** $B. */
  val2026: number;
  /** Year of the last recorded valuation mark. */
  markYear: number;
  sector: UnicornSector;
  subSector: string;
  model: "B2C" | "B2B" | "B2B2C";
  status: UnicornStatus;
  basis: string;
  source: string;
  /** The 2025 figure was a data error, so the change is not a real move. */
  prevCorrected?: boolean;
  /** Added in 2026 because coverage widened (not a new valuation). */
  added?: boolean;
  /** Note of at most 4 words for the "Joined" list (new entrants only). */
  short?: string;
}

export interface UnicornExit {
  name: string;
  domain: string;
  country: string;
  val2025: number;
  reason: string;
  /** At most 4 words. */
  short: string;
  source: string;
}

/** On the cusp ($800M to $1B) and other valuations: shown, never counted. */
export interface ValuationMark {
  name: string;
  domain: string;
  country: string;
  /** $B. */
  value: number;
  /** Display text when the value is a range or approximate. */
  display?: string;
  basis: string;
  short: string;
  source: string;
}

export interface Share<K extends string> { key: K; count: number; value: number }
export interface ContinentShare extends Share<UnicornContinent> { sectors: Share<UnicornSector>[] }
export interface Mover { name: string; domain: string; from: number; to: number; delta: number }

export interface UnicornsSummary {
  count: number;
  value: number;
  largest: { names: string[]; value: number };
  staleCount: number;
  staleYear: number;
  byContinent: ContinentShare[];
  bySector: Share<UnicornSector>[];
  byModel: Share<Unicorn["model"]>[];
  byStatus: Share<UnicornStatus>[];
}

/** GET /api/reports/gstvcr26/unicorns-list. Everyone gets the full ranking and the moves; Explore (`full` false) gets null for the list changes and the next unicorns. */
export interface UnicornsListPayload {
  full: boolean;
  summary: UnicornsSummary;
  ranking: (Unicorn & { rank: number })[];
  /** False when the server sent only the top 10 ("unicornRank11plus" locked). */
  rankingFull?: boolean;
  movers: Mover[];
  joined: Unicorn[] | null;
  added: Unicorn[] | null;
  left: UnicornExit[] | null;
  cusp: ValuationMark[] | null;
  others: ValuationMark[] | null;
  /** Size and combined valuation ($B) of the published 2025 list (GSTVCR25). */
  baseline2025: { count: number; value: number };
}


export const SECTOR_COLORS: Record<UnicornSector, string> = {
  fans: "#0482FF",
  athletes: "#4F2484",
  execs: "#1FCC96",
};

export const STATUS_LABELS: Record<UnicornStatus, string> = {
  public: "Listed",
  owned: "Acquired / group-owned",
  private: "Private",
};
