/**
 * GSTVCR26 · Trends: the three trend cards and their deep dives.
 *
 * Source of truth (Nov 2026): Notion briefs for trends 1–2 and "VC Report 2026:
 * headline stats, About and trend 3 (for dev)"; earlier versions archived in the
 * Notion board "VC Report 2026: trends archive". Originally from Google Doc "GSTVCR 2026 Trend Research Shortlist"
 * (Drive id 1dGUZDSTaoDugXhesqgZymUdRgw2g6hsA4AVcgHV4u7Y), section 2
 * "Detailed trend research", trends 2, 3 and 14. To re-sync after the doc
 * changes, re-read those three sections and update the matching entry below:
 *   headline / summary / category  ← "Proposed headline", "One-line explanation", "Trend category"
 *   happening                      ← "1. What is happening?" (and 14's "1b. The build-out")
 *   figures / charts               ← "2. Supporting data" + "STX database check"
 *   evidence                       ← "3. Evidence of a recurring pattern" (14: "Beyond Southeast Asia")
 *   watch                          ← "4. Companies and organisations to watch"
 *   meaning / risks                ← "5. Investment implications"
 *   narrative                      ← "7. Suggested report narrative"
 * STX figures are the doc's database cut (January to October each year), so
 * 2026 is compared with the same ten months of 2025.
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

const FULL_STACK: TrendDeepDive = {
  id: "full-stack",
  tag: "CAPITAL & EXITS",
  title: "FUNDING FALLS, M&A TAKES OVER",
  headline: "",
  summary:
    "Outside prediction markets, equity funding fell 39% in the first ten months of 2026 (7% with them) while disclosed M&A value passed all of 2025. Founders kept raising at the same pace, but the largest cheques shrank, and for many companies a sale to a scaled platform became the realistic exit.",
  category: "Funding and M&A across all categories · M&A: Executive Tech (Team & Club Management, Media & Sponsors) · Fan Tech (Fantasy Sports & Betting)",
  stat: "−39%",
  statLabel: "equity funding outside prediction markets, Jan–Oct 2026 vs the same months of 2025 (−7% with them), while M&A value rose to $4.6B",
  highlights: [
    { num: "−39%", label: "Equity funding outside prediction markets, Jan–Oct 2026 vs 2025 (−7% including them)", icon: "down" },
    { num: "1.6x", label: "M&A value, Jan–Oct 2026 vs 2025", icon: "ma" },
  ],
  icon: "merge",
  figures: [
    { value: "−39%", label: "equity funding outside prediction markets, Jan–Oct 2026 ($2.7B) vs the same months of 2025 ($4.4B); −7% including Kalshi and Polymarket ($5.6B vs $6.0B)" },
    { value: "206", label: "funding rounds outside prediction markets, Jan–Oct 2026, against 207 in the same months of 2025" },
    { value: "$4.6B", label: "disclosed M&A value, Jan–Oct 2026, 1.6x the total for all of 2025 ($2.8B)" },
    { value: "85%", label: "of acquisitions in 2026 (Jan–Oct) were made by sports tech companies" },
    { value: "15", label: "acquisitions by Teamworks since 2022, the most of any acquirer in the SportsTechX database (next: NODWIN Gaming, 10)" },
  ],
  happening: [
    "Rounds held, cheques shrank. Outside prediction markets, founders closed 206 equity rounds from January to October 2026, against 207 in the same months of 2025, but the money raised fell from $4.4B to $2.7B. The change sits at the top of the market: 6 rounds of $100M or more raised $1.4B in 2026, against $3.1B across 5 rounds in 2025. The median disclosed round moved from $3.0M to $3.5M.",
    "Prediction markets offset most of the fall. Kalshi and Polymarket, counted as sports tech for the first time in this report, raised $1.6B in the same months of 2025 and $2.9B in 2026. With them, funding went from $6.0B to $5.6B, down 7%. Their story is the bonus trend below.",
    "### Platforms buy their way to the whole workflow",
    "The serial-acquirer pattern the 2025 report noted (Catapult, Hudl, Teamworks) became the main exit path in 2026 and spread to data and betting infrastructure. Teamworks bought Pro Football Focus's enterprise business after Zelus, Telemetry Sports and Sportlogiq, then Atrium Sports. Genius Sports closed its largest deal, Legend, moving from data into media and audience monetisation.",
    "Three forces drive it. AI needs proprietary data to be defensible, so platforms buy data owners. Clubs want fewer vendors. And the 2023–2024 funding drought left many subscale startups open to sale. What is new in 2026 is the size, with nine- and ten-figure deals, and the move from adjacent features to data and audience assets.",
    "Other 2026 deals in the data: IG Group buying Underdog for up to $1.3B, Playlist (ClassPass owner) merging with eGym at $785M, Versant buying Full Swing Golf for $530M, VALD buying GymAware and BridgeAthletic, DAZN buying three companies including Everpass, and Fastbreak AI two.",
  ],
  charts: [
    {
      kind: "bars",
      title: "Share of acquisitions made by Sports Tech companies",
      note: "SportsTechX database. Acquisitions where the buyer or the company bought is a sports tech company; share where the buyer is. 2026 = January to October.",
      unit: "pct",
      items: [
        { label: "2022", value: 59 },
        { label: "2023", value: 80 },
        { label: "2024", value: 66 },
        { label: "2025", value: 84 },
        { label: "2026", value: 85, highlight: true },
      ],
    },
    {
      kind: "group",
      title: "Same months, different market: January to October",
      note: "SportsTechX database, equity rounds, excluding Kalshi and Polymarket (see the bonus trend). 6 rounds of $100M+ in 2026 against 5 in 2025, raising less than half as much.",
      unit: "count",
      series: ["2025", "2026"],
      rows: [
        { label: "Funding", values: [4366, 2664], displays: ["$4.4B", "$2.7B"] },
        { label: "Rounds", values: [207, 206] },
        { label: "$100M+ rounds", values: [5, 6] },
        { label: "Raised in $100M+ rounds", values: [3062, 1425], displays: ["$3.1B", "$1.4B"] },
      ],
    },
    {
      kind: "bars",
      title: "Largest 2026 acquisitions",
      note: "SportsTechX database, January to October. Underdog and Legend values are maximum prices, including any earn-out.",
      unit: "usd_m",
      items: [
        { label: "IG Group / Underdog", value: 1300, display: "$1.3B", highlight: true },
        { label: "Genius Sports / Legend", value: 1200, display: "$1.2B" },
        { label: "Playlist + eGym", value: 785 },
        { label: "Versant / Full Swing Golf", value: 530 },
        { label: "Starman Optical / GoPro", value: 285 },
        { label: "Tabcorp / Betmakers", value: 178.9 },
        { label: "Teamworks / Atrium Sports", value: 170 },
      ],
    },
  ],
  evidenceTitle: "A recurring pattern",
  evidence: [
    { who: "Teamworks / Sportlogiq", what: "Hockey and soccer tracking data", date: "Jan 2026", why: "Same playbook, new sports" },
    { who: "Teamworks / PFF enterprise", what: "Buys event data for the NFL and 240+ D1 programmes", date: "Feb 2026", why: "Data as an AI moat" },
    { who: "Genius Sports / Legend", what: "Data company buys the Covers.com and Casino.org network", date: "May 2026", why: "Vertical integration from data to audience" },
    { who: "Hudl / TeamUp", what: "Adds gamified fundraising for schools", date: "Jul 2026", why: "Platform extends into revenue tools" },
    { who: "IG Group / Underdog", what: "Up to $1.3B", date: "Jul 2026", why: "A trading group consolidates the betting funnel" },
    { who: "Catapult / IMPECT", what: "German football data, up to {{EUR 78 2025}}", date: "Oct 2025", why: "Baseline for the pattern" },
  ],
  watch: [
    { name: "Teamworks", country: "US", note: "Most active acquirer of performance data" },
    { name: "Hudl", country: "US", note: "Long-running roll-up, now moving into school revenue tools" },
    { name: "Catapult", country: "Australia", note: "Wearables to a full athlete-monitoring stack" },
    { name: "Genius Sports", country: "UK", note: "Data plus media; the test case for data-to-audience integration" },
    { name: "Sportradar", country: "Switzerland", note: "Data incumbent and NBA prediction-market data distributor" },
    { name: "Stats Perform", country: "UK", note: "Likely counter-mover, newly funded" },
  ],
  meaning: [
    "The market didn't stop, the top of it reset. Round counts held; the largest cheques halved, so late-stage companies need a buyer list as well as an investor list.",
    "Proprietary data and sport-specific depth command the premium. Generic dashboards get bundled.",
    "This is a mature category: returns come from capital efficiency and timing. Likely targets are sport-specific tracking and event-data startups, scouting tools, and athlete-management systems in Europe and APAC.",
  ],
  risks:
    "Acquirers' public-market reaction (Genius shares fell 27% after the Legend announcement). Undisclosed amounts: 40 of 53 acquisitions and 73 of 210 funding rounds in 2026 (Jan–Oct) have no published value, so totals and multiples rest on the deals that do.",
  narrative:
    "Outside prediction markets, equity funding fell by 39% in the first ten months of 2026, yet founders closed almost as many rounds as a year earlier; what disappeared was the size of the largest cheques. At the same time M&A value passed all of 2025. In 2025 we noted acquirers assembling full-stack platforms. In 2026 that became the dominant exit route in team and data technology. For founders, the likeliest buyer for a sport-specific data or workflow tool is one of a handful of platforms, and the price depends on how hard that data is to recreate.",
  sources: [
    { label: "Teamworks", url: "https://teamworks.com/blog/teamworks-acquires-pff-enterprise/" },
    { label: "Business Wire", url: "https://www.businesswire.com/news/home/20260501560591/en" },
    { label: "S&P Global", url: "https://www.spglobal.com/market-intelligence/en/news-insights/research/2026/05/genius-sports-poised-for-sharp-media-revenue-growth-following-legend-acquisition" },
    { label: "Investing.com", url: "https://in.investing.com/news/stock-market-news/sportradar-to-sell-atrium-sports-to-teamworks-for-170-million-93CH-5622086" },
    { label: "Reuters", url: "https://www.reuters.com/legal/transactional/classpass-owner-playlist-egym-merge-deal-backed-by-jared-kushners-firm-2026-01-15/" },
    { label: "CNBC", url: "https://www.cnbc.com/2026/07/06/versant-to-buy-golf-simulator-company-full-swing.html" },
    { label: "Legal Sports Report", url: "https://www.legalsportsreport.com/271130/underdog-bought-by-ig-group-for-up-to-1-3-billion/" },
    { label: "SBC News", url: "https://sbcnews.co.uk/featurednews/2026/05/01/genius-sports-legend-acquisition/" },
  ],
};

const WRIST_TO_WALL_STREET: TrendDeepDive = {
  id: "wrist-to-wall-street",
  tag: "WEARABLES & HEALTH",
  title: "FROM WRIST TO WALL STREET",
  headline: "Athlete wearables become health platforms and test the public markets",
  summary:
    "The leading performance wearables now sell recurring health services and have reached the scale to file for IPOs, giving Athlete Tech its first public-market benchmark since Peloton. Outside prediction markets, Athlete Tech is the only category whose funding grew in 2026, and it now takes 62% of that total.",
  category: "Athlete Tech: Before / After Activity (Recovery & Injury Prevention) · For Activity: Hardware (Wearables)",
  stat: "2.1x",
  statLabel: "Before / After Activity funding, Jan–Oct 2026 vs 2025 ($738M vs $352M)",
  // No hero card: the bonus trend takes this slot.
  highlights: [],
  icon: "watch",
  figures: [
    { value: "$10.1B", label: "Whoop's valuation after a $575M Series G in March 2026, up from $3.6B in 2021" },
    { value: "$1.21B", label: "Oura revenue in the nine months to June 2026, up 74% year on year" },
    { value: "2.1x", label: "Before / After Activity funding, Jan–Oct 2026 ($738M) vs the same months of 2025 ($352M)" },
    { value: "62%", label: "Athlete Tech's share of equity funding outside prediction markets, Jan–Oct 2026, up from 34% in the same months of 2025 (30% and 24% including them)" },
  ],
  happening: [
    "Whoop raised $575M at a $10.1B valuation in March 2026, with more than 2.5M members. Oura filed its S-1 in September, launched a $2.1B–2.2B Nasdaq offering at $40–44 per share, then postponed it citing market uncertainty. Strava filed confidentially in January.",
    "The shift is in the business model. Both leaders now pitch preventive health: blood testing, women's health panels, and in Whoop's case a reimbursed chronic-care pathway with a medtech investor (Abbott) on the cap table. That widens the addressable market from athletes to patients and insurers.",
    "Capital is concentrating. Athlete Tech raised $1.65B from January to October 2026, up 13% on the same months of 2025, while the rest of the market outside prediction markets fell 39%. The growth is narrow: Whoop and Stats Perform alone account for half of it ($850M), and activity software (tracking, analytics and classes) fell 47%, from $1.04B to $548M. Recovery & Injury Prevention went from $154M to $641M, and hardware for the activity itself (Equipment & Infrastructure plus Wearables) from $74M to $349M across 35 rounds.",
  ],
  charts: [
    {
      kind: "group",
      title: "Funding share by category: January to October",
      note: "SportsTechX database, equity, excluding Kalshi and Polymarket. Share of total funding in the same ten months of each year. Including them, Fan Tech took 65% in 2025 and 66% in 2026.",
      unit: "pct",
      series: ["2025", "2026"],
      rows: [
        { label: "Athlete Tech", values: [34, 62] },
        { label: "Fan Tech", values: [52, 30] },
        { label: "Executive Tech", values: [15, 8] },
      ],
    },
    {
      kind: "group",
      title: "Funding, January to October",
      note: "SportsTechX database, equity. Before / After Activity: 39 rounds in 2025, 33 in 2026. Activity hardware: 26 rounds in 2025, 35 in 2026.",
      unit: "usd_m",
      series: ["2025", "2026"],
      rows: [
        { label: "Before / After Activity", values: [352, 738] },
        { label: "Recovery & Injury Prevention", values: [154, 641] },
        { label: "Activity hardware", values: [74, 349] },
      ],
    },
    {
      kind: "bars",
      title: "Health-wearable rounds in 2026",
      note: "SportsTechX database, equity. Ultrahuman: two Series C rounds, $44M in February and $65M in September (with Qualcomm); two of the four companies are Indian.",
      unit: "usd_m",
      items: [
        { label: "Whoop (US)", value: 575, highlight: true },
        { label: "Ultrahuman (India), 2 rounds", value: 109 },
        { label: "Temple (India)", value: 54 },
        { label: "Eight Sleep (US)", value: 50 },
      ],
    },
    {
      kind: "bars",
      title: "Valuation marks",
      note: "Oura's IPO figure is the market cap at the midpoint of its postponed range.",
      unit: "usd_b",
      items: [
        { label: "Whoop, 2021", value: 3.6 },
        { label: "Eight Sleep, 2026", value: 1.5 },
        { label: "Whoop, Series G 2026", value: 10.1, highlight: true },
        { label: "Oura, Series E", value: 11.0 },
        { label: "Oura, IPO midpoint", value: 13.5, display: "~$13.5B" },
      ],
    },
  ],
  evidenceTitle: "A recurring pattern",
  // Gated (Raise / Scout): served by GET /api/reports/gstvcr26/trend-extras.
  evidence: [],
  watch: [],
  meaning: [],
  risks: "",
  narrative:
    "For three years, athlete hardware looked like a post-pandemic hangover. In 2026 two of its survivors became health platforms. Whoop raised at $10.1B with Abbott and Mayo Clinic in the round; Oura showed $1.21B of revenue in nine months and launched a Nasdaq IPO before postponing it. The lesson for founders is that the device is the entry ticket. The valuation comes from the recurring health service built on its data.",
  sources: [
    { label: "Whoop", url: "https://www.whoop.com/ae/en/press-center/whoop-announces-series-g-funding/" },
    { label: "The Next Web", url: "https://thenextweb.com/news/whoop-series-g-575m-valuation-ipo-health-platform" },
    { label: "Fierce Healthcare", url: "https://www.fiercehealthcare.com/digital-health/smart-ring-maker-oura-files-go-public-pitching-investors-ai-driven-preventive-health" },
    { label: "MobiHealthNews", url: "https://www.mobihealthnews.com/news/oura-postpones-ipo-amid-market-uncertainty" },
    { label: "Mobile World Live", url: "https://www.mobileworldlive.com/?p=513873" },
    { label: "SGI Europe", url: "https://www.sgieurope.com/financial/strava-files-for-ipo-as-fitness-app-capitalizes-on-growth/118936.article" },
    { label: "TechCrunch (Ultrahuman)", url: "https://techcrunch.com/2026/09/03/qualcomm-backs-ultrahuman-in-70m-round-on-bet-to-turn-smart-rings-into-computers/" },
    { label: "Digital Health News (Ultrahuman)", url: "https://www.digitalhealthnews.com/ultrahuman-bags-inr-400-cr-in-series-c-funding-to-expand-global-wearables-biz" },
    { label: "TechCrunch (Eight Sleep)", url: "https://techcrunch.com/2026/03/04/eight-sleep-raises-50m-at-1-5b-valuation/" },
    { label: "Ventureburn", url: "https://ventureburn.com/temple-raises-54-million-to-build-high-performance-wearable-for-elite-athletes/" },
    { label: "the5krunner", url: "https://the5krunner.com/2026/04/01/whoop-valuation-garmin/" },
  ],
};

const MAP_REDRAWS: TrendDeepDive = {
  id: "map-redraws",
  tag: "CAPITAL GEOGRAPHY",
  title: "THE MAP REDRAWS",
  headline: "Europe's 2025 spike fades as Asia-Pacific rises",
  summary:
    "North America is back on top and raised more than a year earlier, even before counting prediction markets. Europe's record 2025 rested on three rounds, and India is now the second-largest market for sports tech funding.",
  category: "All sectors · North America, Europe, Asia-Pacific",
  stat: "2.5x",
  statLabel: "Asia-Pacific funding, Jan–Oct 2026 vs the same months of 2025",
  icon: "globe",
  highlights: [{ num: "2.5x", label: "Asia-Pacific funding, Jan–Oct 2026 vs 2025, led by India", icon: "globe" }],
  figures: [
    { value: "68%", label: "of equity funding outside prediction markets went to North America, Jan–Oct 2026, up from 27% a year earlier, as its funding rose 54% ($1.80B vs $1.17B); 85% including Kalshi and Polymarket" },
    { value: "−87%", label: "Europe's equity funding, Jan–Oct 2026 vs 2025 ($378M vs $2.99B)" },
    { value: "2.5x", label: "Asia-Pacific equity funding, Jan–Oct 2026 vs 2025 ($478M vs $188M), across 40 rounds vs 29" },
    { value: "$382M", label: "raised by Indian sports tech companies in 2026, second only to the US" },
  ],
  happening: [
    "North America took 68% of sports tech equity funding outside prediction markets between January and October 2026, up from 27% in the same months of 2025. North American companies raised $1.80B, 54% more than a year earlier, while Europe's total fell back. Kalshi and Polymarket are both US companies: counted in, North America's share is 85%.",
    "Europe's record 2025 rested on three rounds: DAZN twice ($1.0B and $827M) and Oura's $900M Series E, together 91% of the region's total. Without them, European funding went from $264M to $378M (+43%). The UK raised $230M of that; the rest of Europe raised $147M, with Sweden the next-largest country at $35M.",
    "Asia-Pacific raised $478M across 40 rounds, 2.5x the same months of 2025. India drove it: Nazara ($137M across two raises), Ultrahuman ($109M across two rounds), Temple ($54M) and Cult.fit ($47M), mostly fitness and wearables built for a domestic market, even as the real-money gaming ban took three Indian platforms off the unicorn list. Southeast Asia, by contrast, raised $4.3M across two rounds.",
  ],
  charts: [
    {
      kind: "group",
      title: "Funding by region, January to October",
      note: "SportsTechX database, equity, excluding Kalshi and Polymarket (North America with them: $2.81B in 2025, $4.70B in 2026). 2025 and 2026 = January to October. Region by the country of each round.",
      unit: "usd_m",
      series: ["2025", "2026"],
      rows: [
        { label: "North America", values: [1175, 1805], displays: ["$1.17B", "$1.80B"] },
        { label: "Europe", values: [2991, 378], displays: ["$2.99B", null] },
        { label: "Asia-Pacific", values: [188, 478] },
        { label: "Rest of World", values: [8.8, 0.1] },
      ],
    },
    {
      kind: "bars",
      title: "Europe: three rounds made 2025",
      note: "SportsTechX database, equity, January to October. Excludes DAZN's two 2025 rounds and Oura's Series E.",
      unit: "usd_m",
      items: [
        { label: "Europe 2025", value: 2991 },
        { label: "Europe 2025 without DAZN and Oura", value: 264 },
        { label: "Europe 2026", value: 378, highlight: true },
      ],
    },
    {
      kind: "bars",
      title: "Top countries, 2026 funding",
      note: "SportsTechX database, equity, excluding Kalshi and Polymarket (United States with them: $4.69B). 2026 = January to October.",
      unit: "usd_m",
      items: [
        { label: "United States", value: 1791, highlight: true },
        { label: "India", value: 382 },
        { label: "United Kingdom", value: 230 },
        { label: "Sweden", value: 35 },
        { label: "France", value: 33 },
        { label: "Japan", value: 32.5 },
      ],
    },
    {
      kind: "bars",
      title: "India's largest 2026 rounds",
      note: "SportsTechX database, equity. 2026 = January to October. Nazara: two post-IPO raises; Ultrahuman: two Series C rounds.",
      unit: "usd_m",
      items: [
        { label: "Nazara Technologies", value: 137, highlight: true },
        { label: "Ultrahuman", value: 109 },
        { label: "Temple", value: 54 },
        { label: "Cult.fit", value: 47 },
      ],
    },
  ],
  evidenceTitle: "A recurring pattern",
  // Gated (Raise / Scout): served by GET /api/reports/gstvcr26/trend-extras.
  evidence: [],
  watch: [],
  meaning: [],
  risks: "",
  narrative:
    "In 2025 Europe looked like it was catching North America. Three rounds made that year. In 2026 North America is back at 68% of funding outside prediction markets and raised more than a year earlier, Europe's underlying funding grew and sits mostly in the UK, and the fastest-growing region is Asia-Pacific, led by Indian fitness and wearable companies. Where sports tech gets funded is shifting less than the headline shares suggest, and India is the exception.",
  sources: [
    { label: "TechCrunch (Ultrahuman)", url: "https://techcrunch.com/2026/09/03/qualcomm-backs-ultrahuman-in-70m-round-on-bet-to-turn-smart-rings-into-computers/" },
    { label: "Digital Health News (Ultrahuman)", url: "https://www.digitalhealthnews.com/ultrahuman-bags-inr-400-cr-in-series-c-funding-to-expand-global-wearables-biz" },
    { label: "Ventureburn (Temple)", url: "https://ventureburn.com/temple-raises-54-million-to-build-high-performance-wearable-for-elite-athletes/" },
  ],
};


const PREDICTION_MARKETS: TrendDeepDive = {
  id: "prediction-markets",
  bonus: true,
  tag: "PREDICTION MARKETS",
  title: "THE PREDICTION-MARKET BOOM",
  headline: "Two sports-driven exchanges raised more than the rest of sports tech combined",
  summary:
    "Kalshi and Polymarket, counted as sports tech for the first time in this report, raised $2.9B from January to October 2026, 52% of all sports tech equity funding. Sports is now about four-fifths of their trading. Counted in, funding fell 7%; left out, it fell 39%.",
  category: "Fan Tech: Fantasy Sports & Betting (prediction markets) · Newly included in the SportsTechX database in 2026",
  stat: "52%",
  statLabel: "of sports tech equity funding, Jan–Oct 2026, went to Kalshi and Polymarket ($2.9B of $5.6B)",
  highlights: [{ num: "$2.9B", label: "Raised by prediction markets Kalshi and Polymarket, Jan–Oct 2026: 52% of all sports tech funding", icon: "trending" }],
  icon: "spark",
  figures: [
    { value: "$2.9B", label: "raised by Kalshi and Polymarket, Jan–Oct 2026, across 4 rounds, up from $1.6B in the same months of 2025" },
    { value: "52%", label: "of all sports tech equity funding, Jan–Oct 2026, against 27% in the same months of 2025" },
    { value: "$40B", label: "Kalshi's valuation after its $1B Series G on 29 Oct 2026, up from $2B in June 2025" },
    { value: "~80%", label: "of Kalshi and Polymarket trading volume came from sports in June and July 2026 (our calculation from Pew Research data)" },
  ],
  happening: [
    "Kalshi and Polymarket let users trade contracts on the outcome of events, and sports is now by far their largest market. In June and July 2026, during the FIFA World Cup, sports trading topped $58B on Kalshi and neared $22B on Polymarket, about four-fifths of their combined volume. Their combined monthly volume doubled from $26B in May to $53B in July.",
    "Capital followed the volume. Kalshi announced five rounds in 16 months: $185M at a $2B valuation (June 2025), $300M at $5B (October 2025), $1B at $11B (December 2025), $1B at $22B (May 2026) and $1B at $40B (October 2026). Polymarket took $1B from NYSE owner Intercontinental Exchange in October 2025 and $600M more in March 2026. In August 2026 a round led by 1789 Capital was reported at a $21B valuation; Polymarket has not announced it, so we count only 1789's reported $300M.",
    "### New to the data this year",
    "Until this report we treated prediction markets as financial exchanges. With sports now most of their volume, we count both companies as sports tech (Fan Tech: Fantasy Sports & Betting) for every year from 2022. Neither raised in 2022 or 2023; Polymarket raised $125M in 2024. Where a figure elsewhere in this report leaves them out, it says so.",
    "Counted in, they change the headline. Funding from January to October 2026 was $5.6B, 7% below 2025's $6.0B; without them it was $2.7B, 39% below $4.4B. They hold 4 of the 5 largest rounds of 2026, raise North America's share of funding from 68% to 85%, and Fan Tech's from 30% to 66%.",
  ],
  charts: [
    {
      kind: "group",
      title: "Funding with and without prediction markets: January to October",
      note: "SportsTechX database, equity. Kalshi and Polymarket: 4 rounds in each period.",
      unit: "usd_m",
      series: ["2025", "2026"],
      rows: [
        { label: "All sports tech", values: [6001, 5564], displays: ["$6.0B", "$5.6B"] },
        { label: "Without Kalshi and Polymarket", values: [4366, 2664], displays: ["$4.4B", "$2.7B"] },
        { label: "Kalshi and Polymarket", values: [1635, 2900], displays: ["$1.6B", "$2.9B"] },
      ],
    },
    {
      kind: "bars",
      title: "Largest sports tech rounds, 2026",
      note: "SportsTechX database, equity, January to October. Polymarket's $300M is 1789 Capital's reported share of a round Polymarket has not announced.",
      unit: "usd_m",
      items: [
        { label: "Kalshi, Series G (Oct)", value: 1000, display: "$1.0B", highlight: true },
        { label: "Kalshi, Series F (May)", value: 1000, display: "$1.0B", highlight: true },
        { label: "Polymarket, ICE (Mar)", value: 600, highlight: true },
        { label: "Whoop, Series G (Mar)", value: 575 },
        { label: "Polymarket, 1789 Capital (Sep)", value: 300, highlight: true },
        { label: "Stats Perform (Apr)", value: 275 },
      ],
    },
    {
      kind: "bars",
      title: "Kalshi's valuation at each round",
      note: "Post-money valuation announced with each round.",
      unit: "usd_b",
      items: [
        { label: "Series C, Jun 2025", value: 2 },
        { label: "Series D, Oct 2025", value: 5 },
        { label: "Series E, Dec 2025", value: 11 },
        { label: "Series F, May 2026", value: 22 },
        { label: "Series G, Oct 2026", value: 40, highlight: true },
      ],
    },
    {
      kind: "bars",
      title: "Monthly trading volume, Kalshi and Polymarket",
      note: "Pew Research Center analysis of data from The Block. June and July coincide with the FIFA World Cup.",
      unit: "usd_b",
      items: [
        { label: "Mar 2026", value: 24.3 },
        { label: "Apr 2026", value: 25.1 },
        { label: "May 2026", value: 25.7 },
        { label: "Jun 2026", value: 47.7 },
        { label: "Jul 2026", value: 53.0, highlight: true },
      ],
    },
  ],
  evidenceTitle: "How the money came in",
  evidence: [
    { who: "Kalshi", what: "$185M led by Paradigm at $2B", date: "Jun 2025", why: "First sports-led growth round" },
    { who: "Polymarket", what: "$1B from Intercontinental Exchange", date: "Oct 2025", why: "A stock-exchange owner buys in" },
    { who: "Kalshi", what: "$1B Series E led by Paradigm at $11B", date: "Dec 2025", why: "Valuation more than doubles in two months" },
    { who: "Polymarket", what: "$600M more from ICE", date: "Mar 2026", why: "ICE completes its commitment" },
    { who: "Kalshi", what: "$1B Series F led by Coatue at $22B", date: "May 2026", why: "Crossover funds arrive" },
    { who: "Kalshi", what: "$1B Series G led by Wellington and Sequoia at $40B", date: "Oct 2026", why: "Largest sports tech round of 2026" },
  ],
  watch: [
    { name: "Kalshi", country: "US", note: "Most valuable company in this report; Bloomberg reported talks at $65B in November 2026" },
    { name: "Polymarket", country: "US", note: "ICE-backed; US users rose from 4% to 39% of its volume between January and July 2026 (Pew)" },
    { name: "Novig", country: "US", note: "Sports prediction exchange, reported at $2B in September 2026" },
    { name: "Underdog", country: "US", note: "Bought by IG Group for up to $1.3B to push into US prediction markets" },
    { name: "Sportradar", country: "Switzerland", note: "Data supplier to prediction markets" },
    { name: "Genius Sports", country: "UK", note: "Official league data plus betting media since buying Legend" },
  ],
  meaning: [
    "One category now moves the whole funding total. Read 2026 with and without prediction markets: the two tell different stories.",
    "Prediction markets are becoming buyers of what sports tech already sells: official data, integrity services, odds and fan audiences.",
    "These valuations rest on volume that doubled in two months and on a legal position that is still being argued. Investors are pricing a regulatory outcome as much as a user base.",
  ],
  risks:
    "Regulation: state gaming regulators dispute whether sports event contracts are gambling, and court rulings could restrict them. Volume is seasonal and event-driven. Both companies list markets outside sport, and their valuations cover the whole business. Polymarket's 2026 round beyond ICE's $600M was reported but not announced.",
  narrative:
    "Two companies we did not count a year ago raised more in 2026 than the rest of sports tech combined. Sports became the main thing people trade on Kalshi and Polymarket, and investors priced that in: Kalshi went from a $2B to a $40B valuation in 16 months. Whether that makes prediction markets sports tech's new growth engine or a regulatory bet will be decided in courts as much as by users.",
  sources: [
    { label: "Pew Research Center", url: "https://www.pewresearch.org/short-reads/2026/09/23/prediction-markets-trading-volume-doubled-between-may-and-july-largely-driven-by-sports/" },
    { label: "TechCrunch (Kalshi Series C)", url: "https://techcrunch.com/2025/06/25/kalshi-closes-185m-round-as-rival-polymarket-reportedly-seeks-200m" },
    { label: "Kalshi (Series D)", url: "https://news.kalshi.com/p/kalshi-hits-5-billion-valuation-amid-international-expansion" },
    { label: "Business Wire (Kalshi Series E)", url: "https://www.businesswire.com/news/home/20251202735424/en/" },
    { label: "Kalshi (Series F)", url: "https://news.kalshi.com/p/kalshi-raises-1-billion-22-billion-valuation-institutional-demand-surges" },
    { label: "Kalshi (Series G)", url: "https://news.kalshi.com/p/kalshi-series-g-40-billion-valuation" },
    { label: "Business Wire (ICE / Polymarket)", url: "https://www.businesswire.com/news/home/20251007524220/en/ICE-Announces-Strategic-Investment-in-Polymarket" },
    { label: "ICE ($600M)", url: "https://s2.q4cdn.com/154085107/files/doc_news/Intercontinental-Exchange-Announces-New-600-Million-Investment-in-Polymarket-2026.pdf" },
    { label: "Bloomberg (Polymarket $21B)", url: "https://www.bloomberg.com/news/articles/2026-08-31/polymarket-funding-round-led-by-1789-values-firm-at-21-billion" },
    { label: "The Block (Polymarket rounds)", url: "https://www.theblock.co/post/373783/polymarket-discloses-past-funding-rounds-totaling-205-million-before-2-billion-ice-investment" },
  ],
};

/** Card order on the page: the three trends, then the bonus story. */
export const TREND_DEEP_DIVES_DEFAULT: TrendDeepDive[] = [FULL_STACK, WRIST_TO_WALL_STREET, MAP_REDRAWS, PREDICTION_MARKETS];
