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
  icon: "merge" | "watch" | "plane" | "globe";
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
    "Equity funding fell 44% in the first ten months of 2026 while disclosed M&A value passed all of 2025. Founders kept raising at the same pace, but the largest cheques shrank, and for many companies a sale to a scaled platform became the realistic exit.",
  category: "Funding and M&A across all categories · M&A: Executive Tech (Team & Club Management, Media & Sponsors) · Fan Tech (Fantasy Sports & Betting)",
  stat: "−44%",
  statLabel: "equity funding, Jan–Oct 2026 vs the same months of 2025, while M&A value rose to $4.6B",
  highlights: [
    { num: "−44%", label: "Equity funding, Jan–Oct 2026 vs the same months of 2025", icon: "down" },
    { num: "1.6x", label: "M&A value by October, compared with all of 2025", icon: "ma" },
  ],
  icon: "merge",
  figures: [
    { value: "−44%", label: "equity funding, Jan–Oct 2026 ($2.9B) vs the same months of 2025 ($5.1B)" },
    { value: "208", label: "funding rounds, Jan–Oct 2026, against 213 in the same months of 2025" },
    { value: "$4.6B", label: "disclosed M&A value, Jan–Oct 2026, 1.6x the total for all of 2025 ($2.8B)" },
    { value: "85%", label: "of acquisitions in 2026 (Jan–Oct) were made by sports tech companies" },
    { value: "15", label: "acquisitions by Teamworks since 2022, the most of any acquirer in the SportsTechX database (next: NODWIN Gaming, 10)" },
  ],
  happening: [
    "Rounds held, cheques shrank. Founders closed 208 equity rounds from January to October 2026, five fewer than in the same months of 2025, but the money raised fell from $5.1B to $2.9B. The change sits at the top of the market. There were seven rounds of $100M or more in both periods, and together they raised $3.7B in 2025 against $1.6B in 2026. The median disclosed round rose slightly, from $3.0M to $3.6M.",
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
      note: "SportsTechX database, equity rounds. The number of $100M+ rounds held at seven; their combined value more than halved.",
      unit: "count",
      series: ["2025", "2026"],
      rows: [
        { label: "Funding", values: [5131, 2865], displays: ["$5.1B", "$2.9B"] },
        { label: "Rounds", values: [213, 208] },
        { label: "$100M+ rounds", values: [7, 7] },
        { label: "Raised in $100M+ rounds", values: [3740, 1626], displays: ["$3.7B", "$1.6B"] },
      ],
    },
    {
      kind: "bars",
      title: "Largest 2026 acquisitions",
      note: "SportsTechX database, January to October. Every buyer listed is classed as a sports tech company in the database; Legend is the only company bought from outside sports tech. Underdog and Legend values are maximum prices, including any earn-out.",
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
    { who: "Catapult / IMPECT", what: "German football data, up to {{USD 91 2025}}", date: "Oct 2025", why: "Baseline for the pattern" },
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
    "Acquirers' public-market reaction (Genius shares fell 27% after the Legend announcement). Undisclosed amounts: 40 of 53 acquisitions and 74 of 208 funding rounds in 2026 (Jan–Oct) have no published value, so totals and multiples rest on the deals that do.",
  narrative:
    "Equity funding fell by 44% in the first ten months of 2026, yet founders closed almost as many rounds as a year earlier; what disappeared was the size of the largest cheques. At the same time M&A value passed all of 2025. In 2025 we noted acquirers assembling full-stack platforms. In 2026 that became the dominant exit route in team and data technology. For founders, the likeliest buyer for a sport-specific data or workflow tool is one of a handful of platforms, and the price depends on how hard that data is to recreate.",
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
    "The leading performance wearables now sell recurring health services and have reached the scale to file for IPOs, giving Athlete Tech its first public-market benchmark since Peloton. Athlete Tech is the only category whose funding grew in 2026, and it now takes 58% of the total.",
  category: "Athlete Tech: Before / After Activity (Recovery & Injury Prevention) · For Activity: Hardware (Wearables)",
  stat: "2.1x",
  statLabel: "Before / After Activity funding, Jan–Oct 2026 vs 2025 ($738M vs $352M)",
  highlights: [{ num: "58%", label: "Share of 2026 funding to Athlete Tech, up from 29%", icon: "trending" }],
  icon: "watch",
  figures: [
    { value: "$10.1B", label: "Whoop's valuation after a $575M Series G in March 2026, up from $3.6B in 2021" },
    { value: "$1.21B", label: "Oura revenue in the nine months to June 2026, up 74% year on year" },
    { value: "2.1x", label: "Before / After Activity funding, Jan–Oct 2026 ($738M) vs the same months of 2025 ($352M)" },
    { value: "58%", label: "Athlete Tech's share of equity funding, Jan–Oct 2026, up from 29% in the same months of 2025" },
  ],
  happening: [
    "Whoop raised $575M at a $10.1B valuation in March 2026, with more than 2.5M members. Oura filed its S-1 in September, launched a $2.1B–2.2B Nasdaq offering at $40–44 per share, then postponed it citing market uncertainty. Strava filed confidentially in January.",
    "The shift is in the business model. Both leaders now pitch preventive health: blood testing, women's health panels, and in Whoop's case a reimbursed chronic-care pathway with a medtech investor (Abbott) on the cap table. That widens the addressable market from athletes to patients and insurers.",
    "Capital is concentrating. Athlete Tech raised $1.65B from January to October 2026, up 13% on the same months of 2025, while the market as a whole fell 44%. The growth is narrow: Whoop and Stats Perform alone account for half of it ($850M), and activity software (tracking, analytics and classes) fell 47%, from $1.04B to $548M. Recovery & Injury Prevention went from $154M to $641M, and hardware for the activity itself (Equipment & Infrastructure plus Wearables) from $74M to $349M across 35 rounds.",
  ],
  charts: [
    {
      kind: "group",
      title: "Funding share by category: January to October",
      note: "SportsTechX database, equity. Share of total funding in the same ten months of each year.",
      unit: "pct",
      series: ["2025", "2026"],
      rows: [
        { label: "Athlete Tech", values: [29, 58] },
        { label: "Fan Tech", values: [44, 35] },
        { label: "Executive Tech", values: [27, 8] },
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
  evidence: [
    { who: "Whoop", what: "Series G; Abbott and Mayo Clinic among investors; GCC expansion via a Doha lab", date: "Mar 2026", why: "Medtech strategics validate the health thesis" },
    { who: "Oura", what: "Public S-1, roadshow, postponement", date: "Sep–Oct 2026", why: "First public test of the model; price discovery failed for now" },
    { who: "Strava", what: "Confidential IPO filing, Goldman Sachs lead", date: "Jan 2026", why: "Same exit route for software-led fitness" },
    { who: "Temple (India)", what: "$54M for a wearable startup from Steadview and Peak XV", date: "Q1 2026", why: "Pattern spreading to India" },
    { who: "Oura", what: "Tender offer at a 25% discount to its $11B Series E", date: "Jan 2026", why: "Secondary pricing signals valuation tension" },
  ],
  watch: [
    { name: "Whoop", country: "US", note: "Strap plus blood panels plus clinical services; IPO is the stated next step" },
    { name: "Oura", country: "Finland / US", note: "Profitable ring maker, IPO-ready and waiting for a window" },
    { name: "Strava", country: "US", note: "Social training platform with a confidential filing" },
    { name: "Temple", country: "India", note: "New entrant with large seed-to-growth capital" },
    { name: "Ultrahuman", country: "India", note: "Smart ring maker backed by Qualcomm" },
    { name: "Abbott, Dexcom", country: "Strategics", note: "Medtech investors in Whoop and Oura; potential acquirers" },
  ],
  meaning: [
    "The opportunity sits in recurring health revenue on top of hardware: diagnostics, women's health, clinical integrations, and data services for insurers and employers.",
    "Late-stage capital is concentrated in two or three names: Whoop and Stats Perform took half of Athlete Tech's 2026 funding. Early-stage room exists in specialised sensors and B2B layers, such as team and military use and reimbursement software.",
    "The device is the entry ticket. The valuation comes from the recurring health service built on its data.",
  ],
  risks:
    "Concentration: without Whoop and Stats Perform, Athlete Tech funding would have fallen in 2026. Public investors balked at Oura's price and lock-up; big-tech competition (Apple, Samsung, Google); medical-device regulation once products move into diagnosis.",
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
    "North America is back on top without raising more. Europe's record 2025 rested on three rounds, and India is now the third-largest market for sports tech funding.",
  category: "All sectors · North America, Europe, Asia-Pacific",
  stat: "2.5x",
  statLabel: "Asia-Pacific funding, Jan–Oct 2026 vs the same months of 2025",
  icon: "globe",
  highlights: [{ num: "2.5x", label: "Asia-Pacific funding, Jan–Oct 2026 vs 2025, led by India", icon: "globe" }],
  figures: [
    { value: "63%", label: "of equity funding went to North America, Jan–Oct 2026, up from 36% a year earlier, on almost unchanged dollars ($1.80B vs $1.86B)" },
    { value: "−81%", label: "Europe's equity funding, Jan–Oct 2026 vs 2025 ($579M vs $3.08B)" },
    { value: "2.5x", label: "Asia-Pacific equity funding, Jan–Oct 2026 vs 2025 ($478M vs $188M), across 40 rounds vs 29" },
    { value: "$382M", label: "raised by Indian sports tech companies in 2026, third behind the US and the UK" },
  ],
  happening: [
    "North America took 63% of sports tech equity funding between January and October 2026, up from 36% in the same months of 2025. The share moved; the money didn't. North American companies raised $1.80B, against $1.86B a year earlier. The shift came from Europe.",
    "Europe's record 2025 rested on three rounds: DAZN twice ($1.0B and $827M) and Oura's $900M Series E, together 89% of the region's total. Without them, European funding rose from $349M to $579M (+66%). Almost all of that is the UK: British companies raised $432M, led by Matchroom ($201M). Outside the UK, European sports tech raised $147M in 2026; the next-largest country, Sweden, raised $35M.",
    "Asia-Pacific raised $478M across 40 rounds, 2.5x the same months of 2025. India drove it: Nazara ($137M across two raises), Ultrahuman ($109M across two rounds), Temple ($54M) and Cult.fit ($47M), mostly fitness and wearables built for a domestic market, even as the real-money gaming ban took three Indian platforms off the unicorn list. Southeast Asia, by contrast, raised $4.3M across two rounds.",
  ],
  charts: [
    {
      kind: "group",
      title: "Funding by region, January to October",
      note: "SportsTechX database, equity. 2025 and 2026 = January to October. Region by the country of each round.",
      unit: "usd_m",
      series: ["2025", "2026"],
      rows: [
        { label: "North America", values: [1856, 1805], displays: ["$1.86B", "$1.80B"] },
        { label: "Europe", values: [3076, 579], displays: ["$3.08B", null] },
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
        { label: "Europe 2025", value: 3076 },
        { label: "Europe 2025 without DAZN and Oura", value: 349 },
        { label: "Europe 2026", value: 579, highlight: true },
      ],
    },
    {
      kind: "bars",
      title: "Top countries, 2026 funding",
      note: "SportsTechX database, equity. 2026 = January to October.",
      unit: "usd_m",
      items: [
        { label: "United States", value: 1791, highlight: true },
        { label: "United Kingdom", value: 432 },
        { label: "India", value: 382 },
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
  evidence: [
    { who: "DAZN", what: "Two rounds, $1.0B and $827M", date: "2025", why: "One company can make a region's year" },
    { who: "Oura", what: "$900M Series E", date: "Oct 2025", why: "Europe's record rested on mega-rounds" },
    { who: "Whoop", what: "$575M Series G, the largest round of 2026", date: "Mar 2026", why: "The year's biggest cheque went to the US" },
    { who: "Temple (India)", what: "$54M from Steadview and Peak XV", date: "Q1 2026", why: "India's wearable wave" },
    { who: "Ultrahuman (India)", what: "$109M across two Series C rounds, Qualcomm among investors", date: "Feb and Sep 2026", why: "Indian hardware raises at scale" },
    { who: "Matchroom (UK)", what: "$201M from Bruin Capital", date: "May 2026", why: "The UK carries Europe in 2026" },
  ],
  watch: [
    { name: "Ultrahuman", country: "India", note: "Smart ring maker backed by Qualcomm" },
    { name: "Temple", country: "India", note: "Brain-centred performance wearable for elite athletes" },
    { name: "Cult.fit", country: "India", note: "Fitness platform spanning gyms, digital training and nutrition" },
    { name: "Nazara Technologies", country: "India", note: "Mobile gaming and esports group" },
    { name: "Matchroom", country: "UK", note: "Sports promoter and TV producer, the UK's largest round of 2026" },
    { name: "Poolhouse", country: "UK", note: "Tech-enabled pool venues" },
  ],
  meaning: [
    "Regional shares swing on a handful of rounds. Read Europe's 2025 as three deals rather than a shift in where sports tech gets built.",
    "Underlying European funding grew, but outside the UK it is thin. For continental founders, that means few local investors writing sports tech cheques; for investors, less competition for the companies that are there.",
    "India is Asia-Pacific's growth market, and it is built on fitness and wearables for a domestic audience rather than on gaming.",
  ],
  risks:
    "Small samples, where a single round can move a region's total. India's regulatory environment for gaming and real-money platforms. Undisclosed amounts are more common in 2026 (74 of 208 rounds, against 57 of 213 in 2025), so totals may still change.",
  narrative:
    "In 2025 Europe looked like it was catching North America. Three rounds made that year. In 2026 North America is back at 63% of funding without raising more, Europe's underlying funding grew but sits almost entirely in the UK, and the fastest-growing region is Asia-Pacific, led by Indian fitness and wearable companies. Where sports tech gets funded is shifting less than the headline shares suggest, and India is the exception.",
  sources: [
    { label: "TechCrunch (Ultrahuman)", url: "https://techcrunch.com/2026/09/03/qualcomm-backs-ultrahuman-in-70m-round-on-bet-to-turn-smart-rings-into-computers/" },
    { label: "Digital Health News (Ultrahuman)", url: "https://www.digitalhealthnews.com/ultrahuman-bags-inr-400-cr-in-series-c-funding-to-expand-global-wearables-biz" },
    { label: "Ventureburn (Temple)", url: "https://ventureburn.com/temple-raises-54-million-to-build-high-performance-wearable-for-elite-athletes/" },
    { label: "Sportcal (Matchroom)", url: "https://www.sportcal.com/news/matchroom-targets-us-growth-with-minority-stake-sale-to-bruin-capital/" },
  ],
};

/** Card order on the page. */
export const TREND_DEEP_DIVES_DEFAULT: TrendDeepDive[] = [FULL_STACK, WRIST_TO_WALL_STREET, MAP_REDRAWS];
