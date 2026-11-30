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
};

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
    return out as T;
  }
  return v;
}
