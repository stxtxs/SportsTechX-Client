/**
 * Report-side copy fixes for names and descriptions that arrive from the live
 * database. The database keeps its own spelling; the report shows these.
 * Applied once, where live data enters the report (with toReportSectorKeys).
 */

/** Exact database name → name shown in the report. */
const NAME_FIXES: Record<string, string> = {
  "ASM GLobal": "ASM Global",
  Prizepicks: "PrizePicks",
  OURA: "Oura",
  StatsPerform: "Stats Perform",
  Tickpick: "TickPick",
  Openbet: "OpenBet",
  "iFit - fitness technology": "iFit",
  "Penn National Gaming": "PENN Entertainment",
  Quintevents: "QuintEvents",
  "Sao Paulo": "São Paulo",
};

/** Buyer-side names: shown when the company is the acquirer. */
const ACQUIRER_FIXES: Record<string, string> = {
  "Disney Streaming (Formerly BAMTECH)": "Disney",
};
/** Seller-side names: shown when the company is the one bought. */
const ACQUIREE_FIXES: Record<string, string> = {
  "Disney Streaming (Formerly BAMTECH)": "Disney Streaming",
};

/** "Sports Merchandise Platform" → "Sports merchandise platform"; acronyms (NFL, AI) stay. */
function sentenceCase(d: string): string {
  const words = d.split(" ");
  if (words.length < 2 || !words.every((w) => /^[A-Z]/.test(w))) return d;
  return words.map((w, i) => (i === 0 || w === w.toUpperCase() ? w : w.toLowerCase())).join(" ");
}

/** Short labels for companies whose database description is a full sentence (by name as shown). */
const DESCRIPTION_LABELS: Record<string, string> = {
  // Pivoted in 2025 from sports betting marketing to an Ethereum treasury company (Nasdaq: SBET).
  SharpLink: "Ethereum treasury company, formerly sports betting marketing",
  "Nazara Technologies": "Mobile gaming and esports group",
  Cosm: "Immersive media venues and screen technology",
  "Pickleball.com": "Pickleball digital hub",
  LootMogul: "Athlete-led web3 sports platform",
  Matchroom: "Sports promoter and TV producer",
  AutoGraph: "Athlete NFT collectibles platform",
  Technogym: "Fitness and wellness equipment",
  Kalshi: "Prediction market exchange",
  Polymarket: "Crypto-based prediction market",
  "Barca Vision": "FC Barcelona fan technology venture",
  Rario: "Licensed cricket NFT collectibles",
  "Sport Alliance": "Software for gyms and fitness providers",
};

export const displayName = (name: string): string => NAME_FIXES[name] ?? name;

/** Deep copy with database names fixed and sentence descriptions replaced by labels. */
export function fixLiveNames<T>(v: T): T {
  if (typeof v === "string") return (NAME_FIXES[v] ?? v) as T;
  if (Array.isArray(v)) return v.map(fixLiveNames) as T;
  if (v && typeof v === "object") {
    const out = Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, fixLiveNames(x)])) as Record<string, unknown>;
    if (typeof out.name === "string" && "description" in out && DESCRIPTION_LABELS[out.name]) out.description = DESCRIPTION_LABELS[out.name];
    else if (typeof out.description === "string") out.description = sentenceCase(out.description);
    if (typeof out.acquirer_name === "string" && ACQUIRER_FIXES[out.acquirer_name]) out.acquirer_name = ACQUIRER_FIXES[out.acquirer_name];
    if (typeof out.acquiree_name === "string" && ACQUIREE_FIXES[out.acquiree_name]) out.acquiree_name = ACQUIREE_FIXES[out.acquiree_name];
    // Hulu's record has the state, not the city.
    if (out.acquiree_name === "Hulu" && out.acquiree_city === "California") out.acquiree_city = "Santa Monica";
    return out as T;
  }
  return v;
}
