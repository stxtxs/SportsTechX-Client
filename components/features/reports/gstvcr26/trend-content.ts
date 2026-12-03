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

const FULL_STACK: TrendDeepDive = {
  id: "full-stack",
  tag: "CAPITAL & EXITS",
  title: "FUNDING FALLS, M&A TAKES OVER",
  headline: "Fewer big cheques, more exits",
  summary:
    "Outside prediction markets, equity funding fell 39%, while M&A value passed all of 2025 by October. Founders raised as often as before, but the biggest cheques shrank, and a sale to a platform became the realistic exit.",
  category: "All sectors · Funding and M&A",
  stat: "−39%",
  statLabel: "equity funding outside prediction markets, Jan–Oct 2026 vs 2025, while M&A value rose to $4.2B",
  highlights: [
    { num: "−39%", label: "Equity funding outside prediction markets, Jan–Oct 2026 vs 2025 (−1% including them)", icon: "down" },
    { num: "1.5x", label: "M&A value, Jan–Oct 2026 vs 2025", icon: "ma" },
  ],
  icon: "merge",
  figures: [
    { value: "−39%", label: "Equity funding outside prediction markets, Jan–Oct 2026 vs 2025" },
    { value: "$4.2B", label: "M&A value, Jan–Oct 2026, 1.5x all of 2025" },
    { value: "68%", label: "of 2026 acquisitions were made by sports tech companies" },
    { value: "15", label: "Teamworks acquisitions since 2022, the most of any buyer" },
  ],
  happening: [
    "Rounds held, cheques shrank. Founders closed 207 rounds outside prediction markets, against 209 in 2025, but raised $2.7B against $4.4B. The gap is at the top: $100M+ rounds raised $1.4B, down from $3.1B.",
    "Platforms bought the rest. The serial acquirers we flagged in 2025 (Catapult, Hudl, Teamworks) made M&A the main exit, and the pattern spread to data and betting. Teamworks added Sportlogiq, PFF's enterprise business and Atrium Sports. Genius Sports bought Legend to move from data into media.",
    "Three forces drive it: AI makes proprietary data the moat, clubs want fewer vendors, and the 2023–24 drought left subscale startups open to offers. What's new is the size: nine- and ten-figure deals.",
  ],
  charts: [
    {
      kind: "bars",
      title: "Share of acquisitions made by Sports Tech companies",
      note: "SportsTechX database. Acquisitions where the buyer or the company bought is a sports tech company; share where the buyer is. 2026 = January to October.",
      unit: "pct",
      items: [
        { label: "2022", value: 58 },
        { label: "2023", value: 77 },
        { label: "2024", value: 66 },
        { label: "2025", value: 84 },
        { label: "2026", value: 68, highlight: true },
      ],
    },
    {
      kind: "group",
      title: "Same months, different market: January to October",
      note: "SportsTechX database, equity rounds, excluding Kalshi and Polymarket (see the bonus trend).",
      unit: "count",
      series: ["2025", "2026"],
      rows: [
        { label: "Funding", values: [4373, 2664], displays: ["$4.4B", "$2.7B"] },
        { label: "Rounds", values: [209, 207] },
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
        { label: "Versant / Full Swing Golf", value: 530 },
        { label: "Bilt / Lava", value: 300 },
        { label: "Starman Optical / GoPro", value: 285 },
        { label: "Tabcorp / Betmakers", value: 178.9 },
        { label: "Teamworks / Atrium Sports", value: 170 },
        { label: "Nazara / Best Play", value: 88.4 },
      ],
    },
  ],
  evidenceTitle: "How the roll-up spread",
  evidence: [
    { who: "Catapult / IMPECT", what: "German football data, up to {{EUR 78 2025}}", date: "Oct 2025", why: "Baseline for the pattern" },
    { who: "Teamworks / Sportlogiq", what: "Hockey and soccer tracking data", date: "Jan 2026", why: "Same playbook, new sports" },
    { who: "Teamworks / PFF enterprise", what: "Buys event data for the NFL and 240+ D1 programmes", date: "Feb 2026", why: "Data as an AI moat" },
    { who: "Genius Sports / Legend", what: "Data company buys the Covers.com and Casino.org network", date: "May 2026", why: "Vertical integration from data to audience" },
    { who: "Hudl / TeamUp", what: "Adds gamified fundraising for schools", date: "Jul 2026", why: "Platform extends into revenue tools" },
    { who: "IG Group / Underdog", what: "Up to $1.3B", date: "Jul 2026", why: "A trading group consolidates the betting funnel" },
  ],
  watch: [
    { name: "Teamworks", country: "US", note: "Most active acquirer of performance data" },
    { name: "Hudl", country: "US", note: "Long-running roll-up, now moving into school revenue tools" },
    { name: "Catapult", country: "Australia", note: "Wearables to a full athlete-monitoring stack" },
    { name: "Genius Sports", country: "UK", note: "Data plus media; the test case for data-to-audience integration" },
    { name: "Sportradar", country: "Switzerland", note: "Data incumbent and NBA prediction-market data distributor" },
    { name: "Stats Perform", country: "UK", note: "Freshly funded with $275M; the obvious counter-buyer" },
  ],
  meaning: [
    "Round counts held but the largest cheques halved. Late-stage companies need a buyer list as well as an investor list.",
    "Proprietary, sport-specific data commands the premium. Generic dashboards get bundled into platforms.",
    "Returns now come from capital efficiency and timing. Likely targets: tracking, event-data, scouting and athlete-management tools in Europe and Asia-Pacific.",
  ],
  risks:
    "Buyers' shares can punish big deals: Genius Sports fell 27% after announcing Legend. 44 of 57 acquisitions and 74 of 211 funding rounds (including prediction markets) in 2026 (Jan–Oct) have no published value, so totals rest on the deals that do.",
  narrative:
    "In 2025 acquirers were assembling platforms. In 2026 they became the exit. For a sport-specific data tool, the buyer list is short, and the price depends on how hard the data is to recreate.",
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
    "Whoop and Oura now sell health services as well as devices, and both are big enough to test the public markets. Outside prediction markets, Athlete Tech was the only category to grow in 2026, and took 62% of funding.",
  category: "Athlete Tech: Before / After Activity (Recovery & Injury Prevention) · For Activity: Hardware (Wearables)",
  stat: "62%",
  statLabel: "Athlete Tech's share of funding outside prediction markets, Jan–Oct 2026, up from 34%",
  // No hero card: the bonus trend takes this slot.
  highlights: [],
  icon: "watch",
  figures: [
    { value: "$10.1B", label: "Whoop's valuation after its $575M Series G (from $3.6B in 2021)" },
    { value: "$1.21B", label: "Oura revenue, nine months to June 2026, +74%" },
    { value: "2.1x", label: "Before / After Activity funding, Jan–Oct 2026 vs 2025" },
    { value: "62%", label: "Athlete Tech's share of funding outside prediction markets, up from 34%" },
  ],
  happening: [
    "Whoop raised $575M at $10.1B in March. Oura filed for a Nasdaq IPO in September, then postponed it. Strava filed confidentially in January.",
    "Both now sell preventive health: blood testing, women's health and, at Whoop, a reimbursed chronic-care pathway with Abbott on the cap table. The market widens from athletes to patients and insurers.",
    "The growth is narrow. Athlete Tech raised $1.65B, up 13%, but two companies account for half of it. Recovery & Injury Prevention quadrupled to $641M; activity software fell 47%.",
  ],
  charts: [
    {
      kind: "group",
      title: "Funding share by category: January to October",
      note: "SportsTechX database, equity, excluding Kalshi and Polymarket. Share of total funding, January to October.",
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
      title: "Valuation marks",
      note: "Oura's IPO figure is the market cap at the midpoint of its postponed range.",
      unit: "usd_b",
      items: [
        { label: "Whoop, 2021", value: 3.6 },
        { label: "Whoop, Series G 2026", value: 10.1, highlight: true },
        { label: "Oura, Series E", value: 11.0 },
        { label: "Oura, IPO midpoint", value: 13.5, display: "~$13.5B" },
        { label: "Eight Sleep, 2026", value: 1.5 },
      ],
    },
  ],
  evidenceTitle: "The road to IPO",
  // Gated (Raise / Scout): served by GET /api/reports/gstvcr26/trend-extras.
  evidence: [],
  watch: [],
  meaning: [],
  risks: "",
  narrative:
    "In 2026 two athlete wearables became health platforms: Whoop raised at $10.1B, and Oura launched a Nasdaq IPO before postponing it. The device is the entry ticket; the valuation comes from the recurring health service built on its data.",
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
  headline: "North America returns, India rises",
  summary:
    "North America is back on top and raised more than a year earlier, even without prediction markets. Europe's record 2025 rested on three rounds. India is now the third-largest market, behind the US and the UK.",
  category: "All sectors · North America, Europe, Asia-Pacific",
  stat: "2.5x",
  statLabel: "Asia-Pacific funding, Jan–Oct 2026 vs the same months of 2025",
  icon: "globe",
  highlights: [{ num: "2.5x", label: "Asia-Pacific funding, Jan–Oct 2026 vs 2025, led by India", icon: "globe" }],
  figures: [
    { value: "57%", label: "North America's share of funding outside prediction markets, up from 27%" },
    { value: "−78%", label: "Europe's funding, Jan–Oct 2026 vs 2025" },
    { value: "2.5x", label: "Asia-Pacific funding, Jan–Oct 2026 vs 2025" },
    { value: "$382M", label: "raised in India, third behind the US and the UK" },
  ],
  happening: [
    "North America raised $1.53B, up 30%, and its share of funding outside prediction markets rose from 27% to 57%. Add Kalshi and Polymarket, both US companies, and it's 81%.",
    "Europe's 2025 record was three rounds, DAZN twice and Oura's Series E, 91% of the total. Without them Europe grew from $266M to $653M, and the UK raised $505M of that.",
    "Asia-Pacific raised $478M, driven by India: Nazara, Ultrahuman, Temple and Cult.fit, mostly fitness and wearables for a domestic market, even as the gaming ban took three Indian platforms off the unicorn list.",
  ],
  charts: [
    {
      kind: "group",
      title: "Funding by region, January to October",
      note: "SportsTechX database, equity, excluding Kalshi and Polymarket. January to October. Region by the country of each round.",
      unit: "usd_m",
      series: ["2025", "2026"],
      rows: [
        { label: "North America", values: [1181, 1530], displays: ["$1.18B", "$1.53B"] },
        { label: "Europe", values: [2993, 653], displays: ["$2.99B", null] },
        { label: "Asia-Pacific", values: [188, 478] },
        { label: "Rest of World", values: [8.8, 0.1] },
      ],
    },
    {
      kind: "bars",
      title: "Top countries, 2026 funding",
      note: "SportsTechX database, equity, excluding Kalshi and Polymarket. 2026 = January to October.",
      unit: "usd_m",
      items: [
        { label: "United States", value: 1516, highlight: true },
        { label: "United Kingdom", value: 505 },
        { label: "India", value: 382 },
        { label: "Sweden", value: 35 },
        { label: "France", value: 33 },
        { label: "Japan", value: 32.5 },
      ],
    },
  ],
  evidenceTitle: "Where the big rounds landed",
  // Gated (Raise / Scout): served by GET /api/reports/gstvcr26/trend-extras.
  evidence: [],
  watch: [],
  meaning: [],
  risks: "",
  narrative:
    "Europe's 2025 surge was three rounds, and in 2026 North America took back 57% of funding outside prediction markets. The shift that lasts is India, now the third-largest market, built on fitness and wearables for home users.",
  sources: [
    { label: "TechCrunch (Ultrahuman)", url: "https://techcrunch.com/2026/09/03/qualcomm-backs-ultrahuman-in-70m-round-on-bet-to-turn-smart-rings-into-computers/" },
    { label: "Digital Health News (Ultrahuman)", url: "https://www.digitalhealthnews.com/ultrahuman-bags-inr-400-cr-in-series-c-funding-to-expand-global-wearables-biz" },
    { label: "Ventureburn (Temple)", url: "https://ventureburn.com/temple-raises-54-million-to-build-high-performance-wearable-for-elite-athletes/" },
  ],
};


const PREDICTION_MARKETS: TrendDeepDive = {
  id: "prediction-markets",
  bonus: true,
  lead: {
    title: "Why they're in",
    text: [
      "Sports made up 80% of Kalshi's trading volume and 51% of Polymarket's* from July 2024 to July 2026. From this report on, we count both as Fan Tech (Fantasy Sports & Betting), for every year from 2022. Neither announced a round in 2022 or 2023; Polymarket announced $125M in 2024.",
    ],
    chart: {
      title: "Trading volume by market category",
      subtitle: "July 2024 to July 2026, share of dollar volume",
      parts: ["Sports", "Politics", "Crypto", "Other"],
      rows: [
        { label: "Kalshi", values: [79.7, 2.4, 10.2, 7.7], displays: ["80%", "2%", "10%", "8%"] },
        { label: "Polymarket", values: [50.6, 24.3, 16.5, 8.6], displays: ["51%", "24%", "16%", "9%"] },
      ],
      note: "Source: Pew Research Center / The Block, Jul 2024–Jul 2026.",
    },
    footnote: "* Share of total dollar trading volume by category, July 2024 to July 2026 (sports: Kalshi $130B of $164B; Polymarket $58B of $115B). Our calculation from Pew Research Center's monthly category data, sourced from The Block (23 Sep 2026). Pew's category data ends in July 2026.",
  },
  tag: "PREDICTION MARKETS",
  title: "THE PREDICTION-MARKET BOOM",
  headline: "Two sports-driven exchanges raised more than the rest of sports tech combined",
  summary:
    "Kalshi and Polymarket, counted as sports tech for the first time, raised $3.3B from January to October 2026, 55% of all sports tech funding. Sports is the biggest market on both exchanges.",
  category: "Fan Tech: Fantasy Sports & Betting (prediction markets) · Newly included in the SportsTechX database in 2026",
  stat: "55%",
  statLabel: "of sports tech equity funding, Jan–Oct 2026, went to Kalshi and Polymarket ($3.3B of $5.96B)",
  highlights: [{ num: "$3.3B", label: "Raised by prediction markets Kalshi and Polymarket, Jan–Oct 2026: 55% of all sports tech funding", icon: "trending" }],
  icon: "spark",
  figures: [
    { value: "$3.3B", label: "raised by Kalshi and Polymarket, Jan–Oct 2026, across 4 rounds, up from $1.6B in the same months of 2025" },
    { value: "55%", label: "of all sports tech equity funding, Jan–Oct 2026, against 27% in the same months of 2025" },
    { value: "$40B", label: "Kalshi's valuation after its $1B Series G on 29 Oct 2026, up from $2B in June 2025" },
  ],
  happening: [
    "Kalshi and Polymarket let users trade contracts on the outcome of events, and sports is now by far their largest market. In June and July 2026, during the FIFA World Cup, sports trading topped $58B on Kalshi and neared $22B on Polymarket, about four-fifths of their combined volume. Their combined monthly volume doubled from $26B in May to $53B in July.",
    "Capital followed. Kalshi raised five times in 16 months, from a $2B to a $40B valuation. Polymarket took about $2B from ICE and others, plus a reported $300M round led by 1789 Capital.",
    "Counted in, they change the headline: funding from January to October 2026 was $5.96B, 1% below 2025's $6.01B, against a 39% fall without them. They hold 4 of the 5 largest rounds of 2026 and raise North America's share of funding from 57% to 81%.",
  ],
  charts: [
    {
      kind: "group",
      title: "Funding with and without prediction markets: January to October",
      note: "SportsTechX database, equity. Kalshi and Polymarket: 4 rounds in each period.",
      unit: "usd_m",
      series: ["2025", "2026"],
      rows: [
        { label: "All sports tech", values: [6008, 5964], displays: ["$6.01B", "$5.96B"] },
        { label: "Without Kalshi and Polymarket", values: [4373, 2664], displays: ["$4.4B", "$2.7B"] },
        { label: "Kalshi and Polymarket", values: [1635, 3300], displays: ["$1.6B", "$3.3B"] },
      ],
    },
    {
      kind: "bars",
      title: "Largest sports tech rounds, 2026",
      note: "SportsTechX database, equity, January to October. Polymarket's Mar–Apr round: ICE's announced $600M plus about $400M from other investors reported by Bloomberg. 1789 Capital's $300M was reported by the press; Polymarket has not announced it.",
      unit: "usd_m",
      items: [
        { label: "Kalshi, Series G (Oct)", value: 1000, display: "$1B", highlight: true },
        { label: "Kalshi, Series F (May)", value: 1000, display: "$1B", highlight: true },
        { label: "Polymarket, ICE and others (Mar–Apr)", value: 1000, display: "$1B", highlight: true },
        { label: "Whoop, Series G (Mar)", value: 575 },
        { label: "Polymarket, 1789 Capital (Aug)", value: 300, highlight: true },
        { label: "Stats Perform (Apr)", value: 275 },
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
  // Gated: served by GET /api/reports/gstvcr26/trend-extras
  evidence: [],
  watch: [],
  meaning: [],
  risks: "",
  narrative:
    "Two companies we did not count a year ago raised more in 2026 than the rest of sports tech combined, and Kalshi went from a $2B to a $40B valuation in 16 months. Whether prediction markets become sports tech's growth engine will be decided in courts as much as by users.",
  sources: [
    { label: "Pew Research Center (May 2026)", url: "https://www.pewresearch.org/short-reads/2026/05/27/trading-volume-on-prediction-markets-has-soared-in-recent-months/" },
    { label: "Pew Research Center (Sep 2026)", url: "https://www.pewresearch.org/short-reads/2026/09/23/prediction-markets-trading-volume-doubled-between-may-and-july-largely-driven-by-sports/" },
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
