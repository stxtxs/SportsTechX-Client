/**
 * GSTVCR26 · partner feature: PEAKCONF 2027.
 *
 * Source: the one-page feature PEAKCONF sent (Canva, Dec 2026). Copy is theirs,
 * in the same order as their page; only "performace" is corrected. Photos and
 * logos are cut from that page (no originals were supplied), so the logos keep
 * the colours PEAKCONF used. Brand: PEAKCONF violet #6750FF on deep indigo.
 *
 * The report's saved content can override this with a `peakConf` block of the
 * same shape (report-gstvcr26 reads `content.peakConf ?? default`).
 */

export interface PeakLogo { name: string; src: string; href?: string }

export interface PeakAudience {
  label: string;
  title: string;
  body: string;
  points: string[];
  image: { src: string; alt: string; position?: string };
  quote: string;
  quoteBy: PeakLogo;
}

export interface PeakFeatureContent {
  name: string;
  url: string;
  logo: string;
  topline: string;
  headline: string;
  subline: string;
  partnerLine: string;
  visit: string;
  when: string;
  where: string;
  intro: string;
  stats: { value: string; label: string }[];
  hero: { src: string; alt: string };
  band: string;
  audiences: PeakAudience[];
  orgsLabel: string;
  orgs: PeakLogo[];
  cta: {
    title: string;
    subtitle: string;
    codeLabel: string;
    code: string;
    button: string;
    url: string;
    note: string;
    site: string;
  };
}

const A = "/reports/gstvcr26/peak";
const PEAK_URL = "https://peakconf.com?utm_source=stx_report&utm_medium=stx_vc_report&utm_campaign=stx_vc_report26";

export const PEAK_FEATURE_DEFAULT: PeakFeatureContent = {
  name: "PEAKCONF",
  url: PEAK_URL,
  logo: `${A}/peakconf-logo-white.png`,
  topline: "Join 2,000+ attendees · 2027 · Las Vegas, USA",
  headline: "The global home of sports innovation",
  subline: "Meet the people building, funding, and transforming the future of sports",
  partnerLine: "Partner feature · PEAKCONF",
  visit: "Visit PEAKCONF",
  when: "March 31 – April 2, 2027",
  where: "Fontainebleau Las Vegas",
  intro: "PEAKCONF brings the global sports innovation ecosystem together in Las Vegas. Discover emerging technologies, forge commercial partnerships and build relationships through three days of curated networking and industry-leading content.",
  stats: [
    { value: "2000+", label: "Attendees" },
    { value: "400+", label: "Sports execs" },
    { value: "150+", label: "Exhibitors" },
    { value: "50+", label: "Countries" },
  ],
  hero: { src: `${A}/peakconf-main-stage.jpg`, alt: "A speaker on the PEAKCONF main stage in front of a full room" },
  band: "Where sports, technology & capital converge",
  audiences: [
    {
      label: "For investors",
      title: "Discover your next investment.",
      body: "Access the SportsTech ecosystem, from emerging startups to established scaleups, and gain first-hand insight into what sports organizations are actively investing in.",
      points: [
        "Capital Huddles: Curated 1-to-1 meetings with founders",
        "Investor Office hours & Investor-Only Meetup",
        "Discover emerging talent at the Startup World Cup",
      ],
      image: { src: `${A}/peakconf-investors.jpg`, alt: "Attendees shaking hands on the PEAKCONF networking floor" },
      quote: "PEAKCONF is at the intersection of sports technology and capital.",
      quoteBy: { name: "LXP", src: `${A}/lxp-logo.png` },
    },
    {
      label: "For founders",
      title: "Unlock your next stage of growth.",
      body: "Build relationships with major sports organizations, get in front of active investors and accelerate your path to commercial partnerships and funding.",
      points: [
        "Capital Huddles: Curated 1-to-1 meetings with investors",
        "Investor Office hours & Founders-Only Meetup",
        "Opportunities to pitch, exhibit and connect with sports buyers",
      ],
      image: { src: `${A}/peakconf-startup-world-cup.jpg`, alt: "A founder pitching to the judges at the PEAKCONF Startup World Cup" },
      quote: "You're actually meeting with true decision makers in SportsTech.",
      quoteBy: { name: "The Good Game", src: `${A}/the-good-game-logo.png`, href: "https://thegoodgame.com/" },
    },
    {
      label: "For sports executives",
      title: "Find your next competitive edge.",
      body: "Discover what's being tested, adopted and scaled across sport. Explore technologies that drive revenue, engage fans, elevate performance and streamline operations.",
      points: [
        "Invite-only AI Executive Summit",
        "Solution Huddles: Curated 1-to-1 meetings with solution providers",
        "Experience live demos from 150+ exhibitors",
      ],
      image: { src: `${A}/peakconf-expo.jpg`, alt: "An exhibitor demonstrating a head-scanning device on the PEAKCONF expo floor", position: "center 30%" },
      quote: "It's been key for us to have the pulse on where the industry is moving.",
      quoteBy: { name: "NBA", src: `${A}/nba-quote-logo.png`, href: "https://www.nba.com/" },
    },
  ],
  orgsLabel: "Join the organizations shaping the future of sports",
  orgs: [
    { name: "NBA", src: `${A}/nba-logo.png`, href: "https://www.nba.com/" },
    { name: "UFC", src: `${A}/ufc-logo.png`, href: "https://www.ufc.com/" },
    { name: "RedBird Capital Partners", src: `${A}/redbird-logo.png`, href: "https://www.redbirdcap.com/" },
    { name: "WNBA", src: `${A}/wnba-logo.png`, href: "https://www.wnba.com/" },
    { name: "Hudl", src: `${A}/hudl-logo.png`, href: "https://www.hudl.com/" },
    { name: "NHLPA", src: `${A}/nhlpa-logo.png`, href: "https://www.nhlpa.com/" },
    { name: "New York Liberty", src: `${A}/ny-liberty-logo.png`, href: "https://liberty.wnba.com/" },
  ],
  cta: {
    title: "Three months of business in three days",
    subtitle: "Meet your next customer, investor or technology partner in Las Vegas.",
    codeLabel: "Claim $100 discount with code:",
    code: "STXREPORT",
    button: "Claim $100 off now",
    url: PEAK_URL,
    note: "Eligible sports executives can access up to 100% funded passes.",
    site: "peakconf.com",
  },
};
