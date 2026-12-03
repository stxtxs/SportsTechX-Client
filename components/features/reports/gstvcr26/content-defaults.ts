/**
 * GSTVCR26 · page structure and tier gating (layout, not content).
 *
 * Every word, list and link of the VC Report 2026 is its document in the database
 * (reports.content, slug gstvcr26), edited in the admin panel. Moved out of this file
 * on 3 Dec 2026; do not add report copy here: it would not reach the page.
 */
/** The reorderable page parts between the hero and the closing quote, in page order. */
/** Innovators and Startups to Watch are not part of the VC report (Nov 2026). */
export const GSTVCR26_PART_ORDER = ['data', 'trends', 'unicorns', 'peakConf', 'gpBullhound', 'ecomap'];
/** Parts never rendered, even if a saved partOrder still lists them. */
export const GSTVCR26_HIDDEN_PARTS: readonly string[] = ['innovators', 'startups', 'peak', 'ngsc'];

/**
 * Blocks shown only to some Atlas tiers (see tier-gate.tsx). Other tiers see
 * the block's heading and `message` with a link to /solutions. Admins and the
 * admin preview always see the block. Add an entry here and wrap the block in
 * <TierGate block="..."> to gate another part of the report.
 */
export const GSTVCR26_GATED_BLOCKS = {
  dealSizeBands: {
    tiers: ['raise', 'scout'],
    message: 'By Round Size splits funding by round size, with the amount and number of rounds in each band.',
  },
  subSectorSnapshot: {
    tiers: ['raise', 'scout'],
    message: 'Inside the Sectors shows funding and rounds by year, the split by sub-sector, business models, top countries and top-funded companies for Athlete, Fan and Executive Tech and for every sub-sector.',
  },
  topFunded11to20: {
    tiers: ['raise', 'scout'],
    message: 'See the next ten most-funded sports tech companies for the selected period and region.',
  },
  notableMa11to20: {
    tiers: ['raise', 'scout'],
    message: 'See the next ten largest acquisitions for the selected period and filters.',
  },
  trendExtras: {
    tiers: ['raise', 'scout'],
    message: 'The deals behind this trend, the companies to watch, what it means for investors and founders, and the risks.',
  },
  unicornDetail: {
    tiers: ['raise', 'scout'],
    message: 'See which companies joined, were added to coverage or left the list, plus the companies on the cusp of $1B and other notable valuations.',
  },
} as const satisfies Record<string, { tiers: readonly ('explore' | 'raise' | 'scout')[]; message: string }>;
export type Gstvcr26GatedBlock = keyof typeof GSTVCR26_GATED_BLOCKS;
