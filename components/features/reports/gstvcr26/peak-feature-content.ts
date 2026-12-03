/**
 * GSTVCR26 · partner feature: PEAKCONF 2027.
 *
 * Source: the one-page feature PEAKCONF sent (Canva, Dec 2026). Copy is theirs,
 * in the same order as their page; only "performace" is corrected. Photos and
 * logos are cut from that page (no originals were supplied), so the logos keep
 * the colours PEAKCONF used. Brand: PEAKCONF violet #6750FF on deep indigo.
 *
 * The copy lives in the report's database document (reports.content.peakConf, edited in
 * the admin panel since 3 Dec 2026); this file holds only its shape.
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
