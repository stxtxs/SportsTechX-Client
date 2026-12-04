// @ts-nocheck
/* eslint-disable */
"use client";

import React, { useEffect, useRef, useState, useMemo, lazy, Suspense } from "react";
import { createPortal } from "react-dom";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import useSWR from "swr";
import { qk } from "@/lib/query-keys";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "./gstvcr26.css";
import { LandingFooter } from "@/components/landing/landing-footer";
import "@/components/landing/landing.css";
import { BRAND } from './brand';
import { PartnerFeature } from "../benchmark26/partner-feature";
import type { PartnerFeatureContent } from "../benchmark26/gp-bullhound-content";
import { lockedNow } from "../locked-part";
import { ReportAbout, ReportMethodologyNote, ReportCredits } from "../report-kit/report-endmatter";
import "./gstvcr26-partner.css";
import { PeakFeature } from "./peak-feature";
import type { PeakFeatureContent } from "./peak-feature-content";
import { GSTVCR26_PART_ORDER, GSTVCR26_HIDDEN_PARTS } from './content-defaults';
import type { TrendDeepDive } from './trend-content';
import { TrendDeepDiveBody, fxText } from './trend-deep-dive';
import { UnicornsSection, useUnicornsList } from './unicorns-section';
import { buildSummaryCards } from './summary-cards';
import { SummaryCardView } from './summary-card';
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// PEAK conference tracks — stays code-side (embeds lucide icon components, not
// serializable to the editorial DB doc); labels aren't editable copy.
const PEAK_TRACKS_DEFAULT = [
  { label: "Shaping the\nFan Experience", Icon: Users },
  { label: "Maximizing Smart\nVenue Performance", Icon: Building2 },
  { label: "Advancing Athlete\nPerformance", Icon: Activity },
  { label: "AI-Powered\nFront Offices", Icon: Bot },
  { label: "Pathways\nto Pro", Icon: Trophy },
  { label: "Financing the\nFuture of Sport", Icon: TrendingUp },
  { label: "Innovative\nEmerging Leagues", Icon: Lightbulb },
  { label: "Next-Gen\nRevenue Strategies", Icon: BarChart3 },
];
import * as topojsonClient from "topojson-client";
import { geoMercator, geoPath } from "d3-geo";
import { Users, Building2, Activity, Bot, Trophy, TrendingUp, Lightbulb, BarChart3, Landmark, Globe, Menu, X } from "lucide-react";
// Report icons follow the brand set: heroicons outline, 24px grid, 1.5 stroke (STX guidelines 01.14).
import { ArrowsPointingInIcon, ClockIcon, PaperAirplaneIcon, CurrencyDollarIcon, SparklesIcon, UserGroupIcon, GlobeAltIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon, MinusCircleIcon, ArrowsRightLeftIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import { getCountryFlag } from "./flags";
import { countryToIso } from "@/lib/countries";

import { track } from "@/lib/analytics";
import { ReportNav } from "../report-nav";
import { dataInFullCaptions } from "./captions";
import { companyLogoSrc, websiteHref } from "./logos";
import { SubSectorSnapshotSection } from "./sub-sector-snapshot";
import { GateCard, GateMessages, LockedBlocks, ProductMark, TierGate, useGstvcr26BlockAccess, useGstvcr26PaidAccess } from "./tier-gate";
import { DealSizeBandsSection } from "./deal-size-bands";
import { toReportSectorKeys } from "./sector-keys";
import { renameSectorLabels } from "./sector-labels";
import { currencySymbol, money, millions, pctOf, pctText, round1, setReportCurrency, trimZero, type ReportCurrency } from "./format";
import { useCurrencySWR } from "./use-currency-swr";
import { sweepTheme } from "@/lib/theme-sweep";
import { fixLiveNames } from "./display-names";
import { convert } from "@/lib/currency";
import { displayCurrency } from "@/lib/currency";

/** Image flag (flagcdn), so it renders on Windows too, where emoji flags show as letters. */
const flagImg = (country?: string | null, size = 16) => {
  const iso = countryToIso(country);
  if (!iso) return null;
  return <img src={`https://flagcdn.com/${iso.toLowerCase()}.svg`} alt="" aria-hidden width={size} height={Math.round(size * 0.75)} loading="lazy" style={{ width: size, height: Math.round(size * 0.75), objectFit: "cover", borderRadius: 2, display: "inline-block", verticalAlign: "-1px", marginRight: 6 }} />;
};


/* ── Atlas port shims ─────────────────────────────────────────────────────
   The STX page ran under wouter + react-query + a custom auth hook. In Atlas
   the page is rendered chrome-less behind ProtectedRoute, so the viewer is
   always authenticated; the innovators/watch/M&A data that STX fetched from
   /api/report/* is sourced here from the committed static snapshots that back
   those endpoints, and the pros/cons poll keeps local vote state. */
const Link = NextLink as unknown as (props: { href: string; children?: React.ReactNode; style?: React.CSSProperties; [k: string]: unknown }) => React.ReactElement;
function useAuthSession() { return { user: { id: "viewer" }, sessionValid: true, loading: false }; }
function AuthModal() { return null; }

/* ── gstvcr26 Mixpanel helper ─────────────────────────────────────────── */
function trackVCR26(event: string, props?: Record<string, any>) {
  if (window.location.pathname.startsWith("/report-preview")) return; // the admin editor's preview isn't a reader
  // Through the shared wrapper: it loads the light SDK lazily (and is a no-op without a token).
  track(`gstvcr26_${event}`, { report: "gstvcr26", ...props });
}
gsap.registerPlugin(ScrollTrigger);

const SectorBubbleChart = lazy(() => import("./sector-bubble-chart"));
const EcosystemMapSection = lazy(() => import("./ecosystem-map-section"));

/* ─── STX Brand Palette (from Report Design Guidelines v2) ──────────────────
   #ED1A5E  Primary accent · amounts · highlights
   #181C28  Table headers · titles · primary dark
   #FDE1D9  Light background accent · callout fills
   #3B435E  Secondary text · subheaders
   #BED0E3  Light blue · backgrounds · data fill
   #76ADA7  Teal mid-tone · supporting chart colour
   #6A9DA9  Bright teal · chart accent
   #2B3D8F  Navy · strong accent · dividers
   #FFFFFF  Page backgrounds · reversed text on dark
   #000000  Body text · dark fills
──────────────────────────────────────────────────────────────────────────── */



type WatchCompany = { name: string; description: string; why: string; domain: string; city: string; country: string; countryFlag: React.ReactNode; sector: "athletes" | "execs" | "fans" };
type WatchCompanyWithLink = WatchCompany & { website: string | null };



/* ── PEAK 2026 static data ────────────────────────────────────────────── */







type Theme = {
  bg: string; bgSec: string; bgCard: string; bgCardHover: string;
  text: string; textSec: string; textMuted: string;
  border: string; titleColor: string; navBg: string;
  divider: string; tableRowAlt: string;
};

const DARK: Theme = {
  bg:           BRAND.night,
  bgSec:        "#202531",
  bgCard:       "#202531",
  bgCardHover:  "#31384C",
  text:         BRAND.white,
  textSec:      BRAND.lightBlue,
  textMuted:    "#8899aa",
  border:       "rgba(190,208,227,0.1)",
  titleColor:   BRAND.white,
  navBg:        "rgba(18,20,27,0.9)",
  divider:      "rgba(237,26,94,0.25)",
  tableRowAlt:  "rgba(255,255,255,0.02)",
};

const LIGHT: Theme = {
  bg:           BRAND.white,
  bgSec:        BRAND.grey,
  bgCard:       BRAND.white,
  bgCardHover:  BRAND.peach,
  text:         BRAND.night,
  textSec:      BRAND.darkTitle,
  textMuted:    BRAND.slate,
  border:       "rgba(45,59,73,0.12)",
  titleColor:   BRAND.darkTitle,
  navBg:        "rgba(255,255,255,0.95)",
  divider:      "rgba(237,26,94,0.2)",
  tableRowAlt:  "#FBF8F2",
};

/** Extra fields the live GSTVCR26 endpoint returns on top of ReportData. */
type ByMeasure<T> = { funding: T[]; ma: T[]; total: T[] };
/** Regional / country / sector rows for the Total / Funding / M&A toggle (absent from older API builds). */
type InvestmentBreakdowns = {
  regions: ByMeasure<{ region: string; total_m: number; deals: number }>;
  countries: ByMeasure<{ country: string; total_m: number; deals: number }>;
  sectors: ByMeasure<{ sector: string; total_m: number; deals: number }>;
  periodGlobal_m: { funding: number; ma: number; total: number };
};
type LiveDataInFull = Partial<ReportData> & { periodGlobalFunding_m: number; undisclosedMaDeals: unknown[]; captionContext?: import("./captions").CaptionContext; breakdowns?: InvestmentBreakdowns };

type ReportData = {
  summary: { total_companies: number; total_countries: number; total_funding_m: number; total_deals: number; total_ma: number };
  fundingByYear:       { year: number; total_m: number; deals: number }[];
  topCountries:        { country: string; total_m: number; deals: number }[];
  sectorFunding:       { sector: string; total_m: number; deals: number }[];
  regionSplit:         { region: string; total_m: number; deals: number }[];
  topCompanies:        { name: string; total_m: number; deals: number; region: string | null; website: string | null; description: string | null; city: string | null; country: string | null; logo_url: string | null }[];
  maByYear:            { year: number; deals: number; total_m: number }[];
  businessModel:       { model: string; count: number }[];
  sectorCompanyCount:  { sector: string; companies: number }[];
  topMaDeals:          { acquiree_name: string; acquirer_name: string; acquisition_year: number; amount_m: number; acquiree_country: string; acquiree_sector: string; acquisition_type: string }[];
  sectorDrilldown:        { sector: string; sub_sector: string | null; sub_sub_sector: string | null; total_m: number; deals: number }[];
  sectorCompanyDrilldown: { sector: string; sub_sector: string | null; sub_sub_sector: string | null; total_m: number; deals: number }[];
  undisclosedMaDeals:  { acquiree_name: string; acquirer_name: string; acquisition_year: number; acquiree_country: string; acquiree_sector: string; acquisition_type: string }[];
  maByYearSportstech: { year: number; sportstech: number; non_sportstech: number; sportstech_val: number; non_sportstech_val: number }[];
  topAcquirers: { name: string; deals: number; is_sportstech: string }[];
  acquireeProfile: {
    bySector: { sector: string; deals: number }[];
    byContinent: { continent: string; deals: number }[];
    byModel: { model: string; deals: number }[];
  };
};

/* ─── Trends / Featured Articles types & data ──────────────────────────── */
type TimelineEvent = { year: string; event: string; detail: string };
type FirmProfile = { name: string; desc: string; domain?: string };
type ContentSection = { heading: string; paragraphs: string[] };
type MapCity = { name: string; lon: number; lat: number };
type Stakeholder = { name: string; category: string; market: string; domain?: string; isIndividual?: boolean };
type FlipCard = { id: string; emoji: string; title: string; subtitle: string; frontSummary: string; backParagraphs: string[]; color: string };
type RevenueRow = { sport: string; model: string; share: string };
type NbaTeam = { name: string; abbr: string };
type NbaEuropeRow = { market: string; teams: NbaTeam[]; why: string };
type RevShareRow = { property: string; pct: string; structure?: string; notes: string };
type AthleteOwnerRow = { year: string; athlete: string; team: string; sport: string; type: string };
type RevenueTables = { usLeagues: RevShareRow[]; euroFootball: RevShareRow[]; competitions: RevShareRow[]; individualSports: RevShareRow[]; cricket: RevShareRow[]; combat: RevShareRow[] };
type StatCard = { value: string; label: string; sublabel: string };
type ProConItem = { label: string; detail: string };
type RevShareTableRow = { property: string; pct: string; structure: string; notes: string; isHeader?: boolean };
type FeaturedArticle = { id: string; tag: string; title: string; intro: string; summary: string; bodyParagraphs: string[]; bodyHeading?: string; bodySections?: ContentSection[]; revShareTable?: RevShareTableRow[]; sections?: ContentSection[]; mapCities?: MapCity[]; stakeholders?: Stakeholder[]; timeline?: TimelineEvent[]; firms?: FirmProfile[]; flipCards?: FlipCard[]; revenueTable?: RevenueRow[]; pullQuote?: string; nbaEuropeTable?: NbaEuropeRow[]; revenueTables?: RevenueTables; athleteOwnership?: AthleteOwnerRow[]; statCards?: StatCard[]; prosConsQuestion?: string; pros?: ProConItem[]; cons?: ProConItem[]; closingQuote?: string; color: string };


/* ISO 3166-1 numeric codes for European countries (countries-110m.json) */
const EUROPE_IDS = new Set([
  "40","56","100","191","203","208","233","246","250","276","300","348","352",
  "372","380","428","440","442","528","578","616","620","642","703","705",
  "724","752","756","826","804","688","70","807","8","499","780",
  "112","643","498","268","792",
]);

const EU_MAP_W = 700;
const EU_MAP_H = 480;

function EuropeMap({ cities, t, isDark }: { cities: MapCity[]; t: Theme; isDark: boolean }) {
  const [paths, setPaths] = useState<string[]>([]);
  const projRef = useRef<((coords: [number, number]) => [number, number] | null) | null>(null);

  useEffect(() => {
    fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json")
      .then(r => r.json())
      .then((world: any) => {
        const countries = topojsonClient.feature(world, world.objects.countries) as any;
        const proj = geoMercator()
          .center([12, 48])
          .scale(EU_MAP_W * 1.15)
          .translate([EU_MAP_W / 2, EU_MAP_H / 2]);
        const pathFn = geoPath().projection(proj);
        const europePaths = countries.features
          .filter((f: any) => EUROPE_IDS.has(String(f.id)))
          .map((f: any) => pathFn(f) || "")
          .filter(Boolean);
        setPaths(europePaths);
        projRef.current = (coords) => {
          const r = proj(coords);
          return r ? [r[0], r[1]] : null;
        };
      })
      .catch(() => {});
  }, []);

  const projectedCities = useMemo(() => {
    if (!projRef.current || paths.length === 0) return [];
    return cities.map(c => {
      const pt = projRef.current!([c.lon, c.lat]);
      return pt ? { name: c.name, x: pt[0], y: pt[1] } : null;
    }).filter(Boolean) as { name: string; x: number; y: number }[];
  }, [cities, paths]);

  if (paths.length === 0) {
    return (
      <div style={{ height: 300, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: t.textMuted, letterSpacing: 3 }}>LOADING MAP…</span>
      </div>
    );
  }

  return (
    <svg viewBox={`0 0 ${EU_MAP_W} ${EU_MAP_H}`} style={{ width: "100%", maxWidth: 700, height: "auto", display: "block", margin: "0 auto" }}>
      <defs>
        <radialGradient id="euOceanGrad" cx="50%" cy="50%" r="70%">
          <stop offset="0%" stopColor={isDark ? "#0e1624" : "#e8f0f8"} />
          <stop offset="100%" stopColor={isDark ? "#060d18" : "#d5e4f0"} />
        </radialGradient>
      </defs>
      <rect width={EU_MAP_W} height={EU_MAP_H} rx="8" fill="url(#euOceanGrad)" />
      {paths.map((d, i) => (
        <path key={i} d={d}
          fill={isDark ? "rgba(75,100,130,0.45)" : "rgba(160,185,210,0.55)"}
          stroke={isDark ? "rgba(190,208,227,0.18)" : "rgba(100,130,160,0.25)"}
          strokeWidth={0.5} />
      ))}
      {projectedCities.map((c, i) => (
        <g key={i}>
          <circle cx={c.x} cy={c.y} r="8" fill={BRAND.pink} opacity="0.15" />
          <circle cx={c.x} cy={c.y} r="4" fill={BRAND.pink} />
          <circle cx={c.x} cy={c.y} r="2" fill="#fff" />
          <text x={c.x} y={c.y - 10} textAnchor="middle" fill={t.titleColor}
            fontSize="11" fontFamily="'CommitMono','DM Mono',monospace" fontWeight="600">{c.name}</text>
        </g>
      ))}
    </svg>
  );
}

function FlipCardComponent({ card, t, isMobile }: { card: FlipCard; t: Theme; isMobile: boolean }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div style={{ borderRadius: 10, border: `1px solid ${t.border}`, overflow: "hidden", transition: "border-color 0.3s" }}>
      <button
        onClick={() => { setExpanded(e => !e); trackVCR26("flip_card_toggle", { card: card.title }); }}
        style={{ width: "100%", background: expanded ? `${card.color}08` : t.bgCard, border: "none", cursor: "pointer", padding: isMobile ? "20px 18px" : "24px 24px", textAlign: "left", outline: "none", transition: "background 0.3s" }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: isMobile ? 20 : 24, lineHeight: 1.1, color: t.titleColor, marginBottom: 4 }}>{card.title}</div>
            <div style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 1, color: card.color, textTransform: "uppercase", marginBottom: 10 }}>{card.subtitle}</div>
            <div style={{ fontSize: 13, lineHeight: 1.6, color: t.textMuted }}>{card.frontSummary}</div>
          </div>
          <span style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: expanded ? card.color : t.textMuted, flexShrink: 0, transition: "transform 0.3s", transform: expanded ? "rotate(180deg)" : "rotate(0deg)", marginTop: 4 }}>▼</span>
        </div>
      </button>
      <div style={{ maxHeight: expanded ? 2000 : 0, opacity: expanded ? 1 : 0, overflow: "hidden", transition: "max-height 0.45s cubic-bezier(0.4,0,0.2,1), opacity 0.35s ease" }}>
        <div style={{ padding: isMobile ? "0 18px 20px" : "0 24px 24px" }}>
          <div style={{ height: 1, background: `${card.color}33`, marginBottom: 16 }} />
          {card.backParagraphs.map((p, i) => (
            <p key={i} style={{ fontSize: 13, lineHeight: 1.8, color: t.textMuted, marginTop: i > 0 ? 14 : 0 }}>{p}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

const TREND_ICONS: Record<TrendDeepDive["icon"], React.ReactNode> = {
  merge: <ArrowsPointingInIcon width={32} height={32} strokeWidth={1.5} />,
  watch: <ClockIcon width={32} height={32} strokeWidth={1.5} />,
  plane: <PaperAirplaneIcon width={32} height={32} strokeWidth={1.5} />,
  globe: <GlobeAltIcon width={32} height={32} strokeWidth={1.5} />,
  spark: <SparklesIcon width={32} height={32} strokeWidth={1.5} />,
};

function AccordionBody({ isOpen, windowWidth, children }: { isOpen: boolean; windowWidth: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (ref.current) setHeight(ref.current.scrollHeight);
  }, [isOpen, windowWidth, children]);
  // Re-measure when inner content resizes (e.g. collapsible tables expand)
  useEffect(() => {
    if (!ref.current || !isOpen) return;
    const ro = new ResizeObserver(() => {
      if (ref.current) setHeight(ref.current.scrollHeight);
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [isOpen]);
  return (
    <div
      style={{
        maxHeight: isOpen ? height : 0,
        opacity: isOpen ? 1 : 0,
        overflow: "hidden",
        overflowAnchor: "none" as const,
        transition: "max-height 0.45s cubic-bezier(0.4,0,0.2,1), opacity 0.45s cubic-bezier(0.4,0,0.2,1)",
      }}
    >
      <div ref={ref}>{children}</div>
    </div>
  );
}

function useWindowWidth() {
  const [w, setW] = useState(() => typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const h = () => setW(window.innerWidth);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return w;
}

/** House spelling in body copy: "sports tech" ("Sports tech" to open a sentence); the Market Update and SportsTechX keep their names. */
const sportsTechCopy = (s: string): string =>
  s.replace(/SportsTech(?! Market Update)(?!X)/g, (_m, i: number) => (i === 0 || /[.!?]\s*$/.test(s.slice(0, i)) ? "Sports tech" : "sports tech"));

/** One decimal for every amount: $13.0B · $412.0M · $3.4M (see ./format). */
const fmt = money;

/* Chart Source Badge , shown under every chart title */
function SourceBadge(_props: { chartId: string; source: string }) {
  return null;
}

function useReveal(dep?: unknown) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("stx-visible"); }),
      { threshold: 0.08 }
    );
    const els = document.querySelectorAll(".stx-reveal");
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [dep]);
}

function ParticleCanvas({ dark }: { dark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let animId: number;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);
    const particles = Array.from({ length: 70 }, () => ({
      x: Math.random() * (canvas.width || 800),
      y: Math.random() * (canvas.height || 600),
      r: Math.random() * 1.5 + 0.5,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      a: Math.random() * 0.4 + 0.1,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(237,26,94,${p.a})`;
        ctx.fill();
      }
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(237,26,94,${0.05 * (1 - dist / 110)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { window.removeEventListener("resize", resize); cancelAnimationFrame(animId); };
  }, [dark]);
  return <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
}

function AnimatedBar({ pct, color = BRAND.navy, trackColor, delay = 0, isPdf = false }: { pct: number; color?: string; trackColor?: string; delay?: number; isPdf?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [animated, setAnimated] = useState(isPdf);
  useEffect(() => {
    if (isPdf) return;
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setTimeout(() => setAnimated(true), delay); }, { threshold: 0.2 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [delay, isPdf]);
  return (
    <div ref={ref} style={{ height: 6, background: trackColor || "rgba(190,208,227,0.15)", borderRadius: 3, overflow: "hidden" }}>
      <div style={{ height: "100%", width: animated ? `${pct}%` : "0%", background: `linear-gradient(to right,${color},${color}bb)`, borderRadius: 3, transition: isPdf ? "none" : "width 1.2s cubic-bezier(0.16,1,0.3,1)" }} />
    </div>
  );
}

function ProgressRow({ label, value, pct, emoji, delay = 0, t, isPdf = false }: { label: string; value: string; pct: number; emoji?: React.ReactNode; delay?: number; t: Theme; isPdf?: boolean }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ color: t.text, fontSize: 13, fontWeight: 500 }}>{emoji ? <>{emoji} </> : ""}{label}</span>
        <span style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: BRAND.pink, fontWeight: 600 }}>{value}</span>
      </div>
      <AnimatedBar pct={pct} delay={delay} trackColor={t.border} isPdf={isPdf} />
    </div>
  );
}

const heroStat = (Icon: typeof CurrencyDollarIcon) => (c: string) => <Icon width={28} height={28} strokeWidth={1.5} style={{ color: c }} aria-hidden />;
const STAT_ICONS = {
  funding: heroStat(CurrencyDollarIcon),
  unicorn: heroStat(SparklesIcon),
  investors: heroStat(UserGroupIcon),
  globe: heroStat(GlobeAltIcon),
  trending: heroStat(ArrowTrendingUpIcon),
  down: heroStat(ArrowTrendingDownIcon),
  placeholder: heroStat(MinusCircleIcon),
  ma: heroStat(ArrowsRightLeftIcon),
};

function StatCard({ num, label, t, subtitle, style, icon }: { num: React.ReactNode; label: string; t: Theme; subtitle?: string; style?: React.CSSProperties; icon?: keyof typeof STAT_ICONS }) {
  return (
    <div className="stx-reveal"
      style={{ background: t.bgCard, padding: "36px 32px", position: "relative", overflow: "hidden", borderRadius: 14, border: `1px solid ${t.border}`, ...style }}>
      {icon && <div style={{ position: "absolute", top: 20, right: 20, opacity: 0.13 }}>{STAT_ICONS[icon](t.textMuted)}</div>}
      <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: "clamp(44px,4.5vw,64px)", color: BRAND.pink, lineHeight: 1 }}>{num}</div>
      <div style={{ marginTop: 10, fontSize: 14, fontWeight: 600, color: t.titleColor, lineHeight: 1.4 }}>{label}</div>
      {subtitle && <div style={{ marginTop: 8, fontSize: 12, color: t.textMuted, lineHeight: 1.5 }}>{subtitle}</div>}
    </div>
  );
}

type YearBar = { year: number; total_m: number; deals: number; label?: string; /** Full-year projection, drawn as a dashed bar above the actual one. */ projected_m?: number; /** Full-year projection of the count, same method. */ projected_deals?: number };

function YearBarChart({ data, t, isPdf = false, countUnit }: { data: YearBar[]; t: Theme; isPdf?: boolean; /** Unit word for the count shown under each year ("deals" / "rounds"); no count when unset. */ countUnit?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [animated, setAnimated] = useState(isPdf);
  useEffect(() => {
    if (isPdf) return;
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setAnimated(true); }, { threshold: 0.15 });
    obs.observe(el); return () => obs.disconnect();
  }, [isPdf]);
  const maxVal = Math.max(1, ...data.map(d => Math.max(d.total_m, d.projected_m ?? 0)));
  const latestYear = Math.max(...data.map(d => Number(d.year)));
  // Every year label gets the same height, so a label that wraps (e.g. "264 deals, FY est. 364" on a phone)
  // cannot lift its bar off the shared baseline. Year line + gap + up to two count lines.
  const labelHeight = countUnit ? (data.some(d => d.projected_deals != null) ? 56 : 38) : undefined;
  return (<>
    <div ref={ref} style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 260, paddingBottom: countUnit ? 12 : 44, borderBottom: `1px solid ${t.border}`, position: "relative" }}>
      {data.map((d, i) => {
        const pct = (d.total_m / maxVal) * 100;
        const isLatest = Number(d.year) === latestYear;
        const extraPct = d.projected_m && d.projected_m > d.total_m ? ((d.projected_m - d.total_m) / maxVal) * 100 : 0;
        return (
          <div key={d.year} title={`${d.label ?? yearLabel(d.year)}: ${fmt(d.total_m)} across ${d.deals} deals${d.projected_m ? ` · full-year projection ${fmt(d.projected_m)}` : ""}`}
            style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, height: "100%", justifyContent: "flex-end", cursor: "default" }}>
            {extraPct > 0 && (
              <div style={{ width: "100%", height: animated ? `${extraPct}%` : "0%", border: `1.5px dashed ${BRAND.tealBright}`, borderBottom: "none", borderRadius: "3px 3px 0 0", marginBottom: -8, position: "relative", transition: `height 1.4s cubic-bezier(0.16,1,0.3,1) ${i * 0.08 + 0.3}s` }}>
                <span style={{ position: "absolute", top: -54, ...(i === data.length - 1 ? { right: 0, textAlign: "right" as const } : { left: "50%", transform: "translateX(-50%)", textAlign: "center" as const }), fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: BRAND.tealBright, whiteSpace: "nowrap", fontWeight: 600, lineHeight: 1.35, textTransform: "uppercase", letterSpacing: 0.5 }}>
                  FY est. {fmt(d.projected_m!)}<br /><span style={{ color: t.textSec }}>Jan–Oct {fmt(d.total_m)}</span>
                </span>
              </div>
            )}
            <div style={{ width: "100%", height: animated ? `${pct}%` : "0%", background: isLatest ? `linear-gradient(to top,${BRAND.tealBright},${BRAND.lightBlue}66)` : `linear-gradient(to top,${BRAND.navy},${BRAND.teal}55)`, transition: `height 1.4s cubic-bezier(0.16,1,0.3,1) ${i * 0.08}s`, position: "relative", minHeight: 4, borderRadius: "3px 3px 0 0" }}>
              {extraPct === 0 && <span style={{ position: "absolute", top: -26, left: "50%", transform: "translateX(-50%)", fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: isLatest ? BRAND.tealBright : t.textSec, whiteSpace: "nowrap", fontWeight: 600 }}>
                {fmt(d.total_m)}
              </span>}
            </div>
            <div style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: isLatest ? BRAND.tealBright : t.textMuted, textAlign: "center", fontWeight: isLatest ? 700 : 400, height: labelHeight, flexShrink: 0 }}>
              {d.label ?? yearLabel(d.year)}
              {countUnit && (
                <div style={{ fontSize: 12, fontWeight: 400, color: isLatest ? BRAND.tealBright : t.textMuted, opacity: isLatest ? 1 : 0.85, marginTop: 4, lineHeight: 1.4 }}>
                  {d.deals.toLocaleString("en-US")} {countUnit}{d.projected_deals != null ? <>, <span style={{ whiteSpace: "nowrap" }}>FY est. {d.projected_deals.toLocaleString("en-US")}</span></> : null}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  </>);
}

/* ─── Funding and M&A by year (lead chart) ───────────────────────────────── */
type ValueMode = "total" | "funding" | "ma";
const FIRST_CHART_YEAR = 2022;
/** Months of 2026 the data covers (1 Jan to 31 Oct). */
const PARTIAL_MONTHS = 10;
/** Added to the run-rate to allow for rounds and deals that are reported late. */
const REPORTING_LAG_BUFFER = 0.15;
/** Full-year 2026 projection: Jan–Oct ÷ 10 × 12, plus 15% for reporting lag. */
const projectFullYear = (janOct_m: number) => (janOct_m / PARTIAL_MONTHS) * 12 * (1 + REPORTING_LAG_BUFFER);
/** Same projection for a count, rounded to a whole number. */
const projectFullYearCount = (janOct: number) => Math.round(projectFullYear(janOct));

/** One bar per year 2022–2026 for the chosen view; 2026 carries its full-year projection. */
function valueYearBars(
  ctx: { fundingTimeline: { year: number; total_m: number; deals: number }[]; maTimeline: { year: number; total_m: number; deals: number }[] } | undefined,
  mode: ValueMode,
): YearBar[] {
  if (!ctx) return [];
  const pick = (rows: { year: number; total_m: number; deals: number }[], y: number) => rows.find(r => Number(r.year) === y) ?? { total_m: 0, deals: 0 };
  const bars: YearBar[] = [];
  for (let y = FIRST_CHART_YEAR; y <= PARTIAL_YEAR; y++) {
    const f = pick(ctx.fundingTimeline, y);
    const m = pick(ctx.maTimeline, y);
    const total_m = mode === "funding" ? f.total_m : mode === "ma" ? m.total_m : f.total_m + m.total_m;
    const deals = mode === "funding" ? f.deals : mode === "ma" ? m.deals : f.deals + m.deals;
    bars.push({ year: y, total_m, deals, ...(y === PARTIAL_YEAR ? { projected_m: projectFullYear(total_m), projected_deals: projectFullYearCount(deals) } : {}) });
  }
  return bars;
}

/** By Year caption: where the 2026 full-year estimate ranks against the earlier years shown. */
function yearOutlook(bars: YearBar[]): string {
  const last = bars.find(b => b.year === PARTIAL_YEAR);
  if (!last) return "";
  const est = last.projected_m ?? last.total_m;
  const bigger = bars.filter(b => b.year < PARTIAL_YEAR && b.total_m > est).map(b => b.year);
  if (!bigger.length) return `${PARTIAL_YEAR} is on track to be the biggest of the five years shown.`;
  const latest = Math.max(...bigger);
  if (latest === PARTIAL_YEAR - 1) return `${PARTIAL_YEAR} is on track to finish below ${latest}.`;
  return `${PARTIAL_YEAR} is on track to be the biggest year since ${latest}.`;
}

/** Filter label with a hover / focus note (Overview PERIOD). */
function HintLabel({ label, hint, t }: { label: string; hint: string; t: Theme }) {
  const [show, setShow] = useState(false);
  return (
    <span style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 6, cursor: "help" }} tabIndex={0} aria-label={`${label}: ${hint}`}
      onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)} onFocus={() => setShow(true)} onBlur={() => setShow(false)}>
      {label}
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" /></svg>
      {show && (
        <span role="tooltip" style={{ position: "absolute", left: 0, top: "calc(100% + 8px)", zIndex: 40, width: 260, padding: "10px 12px", background: t.titleColor, color: t.bg, borderRadius: 6, fontFamily: "'new-frank','Open Sans',system-ui,sans-serif", fontSize: 13, lineHeight: 1.5, letterSpacing: 0, textTransform: "none", boxShadow: "0 6px 20px rgba(0,0,0,0.18)" }}>{hint}</span>
      )}
    </span>
  );
}

/** Mobile: the panel's filters pinned as a one-line summary that opens the full bar on tap. */
function MobileFilterPin({ top, summary, t, children }: { top: string; summary: string; t: Theme; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "sticky", top, zIndex: 30, marginTop: 24 }}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(o => !o)} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "10px 16px", background: t.bgSec, border: `1px solid ${t.border}`, borderRadius: open ? "8px 8px 0 0" : 8, cursor: "pointer", fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: t.text, textAlign: "left", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8, minWidth: 0 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={t.textMuted} strokeWidth="1.5" aria-hidden="true" style={{ flexShrink: 0 }}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" /></svg>
          <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}><span className="sr-only">Filters: </span>{summary}</span>
        </span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={t.textMuted} strokeWidth="1.5" aria-hidden="true" style={{ flexShrink: 0, transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}><path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>
      </button>
      {open && (
        <div style={{ padding: 16, background: t.bgSec, border: `1px solid ${t.border}`, borderTop: "none", borderRadius: "0 0 8px 8px", maxHeight: "60vh", overflowY: "auto", boxShadow: "0 8px 16px rgba(0,0,0,0.08)" }}>{children}</div>
      )}
    </div>
  );
}

/** Total / Funding / M&A pill toggle used on every Investment chart. */
function MeasureToggle({ value, onChange, labels, t }: { value: ValueMode; onChange: (v: ValueMode) => void; labels: Record<ValueMode, string>; t: Theme }) {
  return (
    <div role="tablist" aria-label="Show" style={{ display: "inline-flex", background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 20, padding: 3, gap: 2, flexShrink: 0, alignSelf: "center" }}>
      {(["total", "funding", "ma"] as const).map((key) => {
        const active = value === key;
        return (
          <button key={key} role="tab" aria-selected={active} onClick={() => onChange(key)} style={{
            fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase",
            padding: "4px 13px", borderRadius: 14, border: "none", cursor: "pointer",
            background: active ? BRAND.pink : "transparent", color: active ? "#fff" : t.textMuted,
            fontWeight: active ? 700 : 400, transition: "all 0.18s", outline: "none",
          }}>{labels[key]}</button>
        );
      })}
    </div>
  );
}

/** USD / EUR pill toggle for every live amount in the report (same style as MeasureToggle). */
function CurrencyToggle({ value, onChange, t }: { value: ReportCurrency; onChange: (v: ReportCurrency) => void; t: Theme }) {
  return (
    <div role="tablist" aria-label="Currency" style={{ display: "inline-flex", background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 20, padding: 3, gap: 2, flexShrink: 0, alignSelf: "center" }}>
      {(["USD", "EUR"] as const).map((key) => {
        const active = value === key;
        return (
          <button key={key} role="tab" aria-selected={active} onClick={() => onChange(key)} style={{
            fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase",
            padding: "4px 13px", borderRadius: 14, border: "none", cursor: "pointer",
            background: active ? BRAND.pink : "transparent", color: active ? "#fff" : t.textMuted,
            fontWeight: active ? 700 : 400, transition: "all 0.18s", outline: "none",
          }}>{key === "USD" ? "$ USD" : "€ EUR"}</button>
        );
      })}
    </div>
  );
}

/* ─── Continent Filter ────────────────────────────────────────────────────── */
type RegionCode = "NA" | "EU" | "APAC" | "ROW";
/** last5 = 1 Jan 2022 – 31 Oct 2026 · 2026 = 1 Jan – 31 Oct 2026 */
type Period = "last5" | "2026";
const PARTIAL_YEAR = 2026;
const yearLabel = (y: number | string) => String(y);


const CONTINENT_REGIONS: { code: RegionCode; label: string; path: string; extra?: string }[] = [
  {
    code: "NA", label: "N. America",
    /* North America: wide top Canada/Alaska, east coast angles SE, Gulf indentation, Florida tip, west coast left */
    path: "M 8,8 L 24,3 L 50,2 L 74,6 L 82,12 L 82,22 L 76,30 L 72,36 L 68,40 L 62,38 L 56,34 L 44,42 L 24,50 L 14,44 L 8,30 L 8,18 Z",
  },
  {
    code: "EU", label: "Europe",
    /* Europe: compact blob, Scandinavia juts NE, Iberian SW, Mediterranean indentation south */
    path: "M 38,8 L 46,4 L 54,4 L 64,10 L 70,18 L 66,28 L 58,36 L 48,40 L 38,36 L 28,28 L 26,20 L 30,12 Z",
    extra: "M 46,4 L 44,0 L 48,2 Z M 54,4 L 58,0 L 60,4 Z M 58,36 L 60,42 L 56,46 L 52,40 Z",
  },
  {
    code: "APAC", label: "Asia-Pacific",
    /* Asia Pacific: very wide, spans full width, Indian subcontinent dips south, SE Asia curves down-right */
    path: "M 2,14 L 18,7 L 46,4 L 74,5 L 95,12 L 97,24 L 90,38 L 76,48 L 60,56 L 44,60 L 30,56 L 14,46 L 3,28 Z",
    extra: "M 30,56 L 24,64 L 30,68 L 38,62 L 44,60 Z",
  },
  {
    code: "ROW", label: "Rest of World",
    /* Africa (center-right): elongated oval tapering to Cape of Good Hope; South America (left): pear-shaped */
    path: "M 42,6 L 62,6 L 70,16 L 70,36 L 58,62 L 48,66 L 38,62 L 28,42 L 28,22 L 34,10 Z",
    extra: "M 4,22 L 16,18 L 22,28 L 20,48 L 12,58 L 4,54 L 2,40 Z",
  },
];

function ContinentFilterBar({
  value, onChange, t, label, flush,
}: {
  value: RegionCode | null;
  onChange: (v: RegionCode | null) => void;
  t: Theme;
  label?: string;
  /** No bottom margin (inside a group filter line). */
  flush?: boolean;
}) {
  const allRegions = [{ code: null as RegionCode | null, label: "All" }, ...CONTINENT_REGIONS.map(r => ({ code: r.code as RegionCode | null, label: r.label }))];
  return (
    <div style={{ marginBottom: flush ? 0 : 28 }}>
      {label && (
        <div style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 2, color: t.textMuted, textTransform: "uppercase", marginBottom: 10 }}>
          {label}
        </div>
      )}
      <div style={{ display: "inline-flex", background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 20, padding: 3, gap: 2, flexWrap: "wrap" }}>
        {allRegions.map(r => {
          const active = value === r.code;
          return (
            <button
              key={String(r.code)}
              onClick={() => onChange(active && r.code !== null ? null : r.code)}
              style={{
                fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 1,
                padding: "5px 16px", borderRadius: 16, border: "none", cursor: "pointer",
                background: active ? BRAND.pink : "transparent",
                color: active ? "#fff" : t.textMuted,
                fontWeight: active ? 700 : 400,
                transition: "all 0.18s",
                outline: "none",
                textTransform: "uppercase",
              }}
            >
              {r.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PollVoteSection({ pollId, article, t, isMobile, user, sessionValid }: { pollId: string; article: FeaturedArticle; t: Theme; isMobile: boolean; user: any; sessionValid: boolean }) {
  // Atlas port: the pros/cons poll keeps local vote state (STX's /api/report
  // poll backend isn't wired here). Vote is optimistic + client-only.
  const [pollData, setPollData] = useState<{ results: Record<string, number>; total: number; userVote: string | null }>(
    { results: { yes: 0, no: 0 }, total: 0, userVote: null },
  );

  const handleVote = (e: React.MouseEvent, vote: string) => {
    e.stopPropagation();
    e.preventDefault();
    trackVCR26("vote_cast", { poll: pollId, vote });
    if (!user || !sessionValid) {
      window.dispatchEvent(new Event("showAuthModal"));
      return;
    }
    setPollData((prev) => {
      if (prev.userVote) return prev; // one vote per viewer
      return {
        results: { ...prev.results, [vote]: (prev.results[vote] ?? 0) + 1 },
        total: prev.total + 1,
        userVote: vote,
      };
    });
  };

  const userVote = pollData?.userVote ?? null;
  const total = pollData?.total ?? 0;
  const yesCount = pollData?.results?.["yes"] ?? 0;
  const noCount = pollData?.results?.["no"] ?? 0;
  const yesPct = pctOf(yesCount, total);
  const noPct = total > 0 ? round1(100 - yesPct) : 0;
  const hasVoted = userVote !== null;

  const GREEN = "#4caf50";

  return (
    <div style={{ marginTop: 36 }}>
      <div style={{ height: 1, background: `linear-gradient(to right,transparent,${BRAND.pink}55,transparent)`, marginBottom: 24 }} />
      {article.prosConsQuestion && (
        <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: isMobile ? 22 : 26, color: t.titleColor, marginBottom: 24, textAlign: "center" }}>{article.prosConsQuestion}</div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 20, alignItems: "stretch" }}>
        {/* WHY IT WILL , clickable to vote yes */}
        <button
          type="button"
          onClick={(e) => handleVote(e, "yes")}
          disabled={hasVoted}
          style={{
            background: t.bgCard,
            border: `1px solid ${userVote === "yes" ? GREEN : t.border}`,
            borderRadius: 10,
            padding: isMobile ? "20px 16px" : "24px 20px",
            cursor: "pointer",
            outline: "none",
            textAlign: "left",
            transition: "all 0.25s",
            position: "relative",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            zIndex: 2,
          }}
        >
          {userVote === "yes" && (
            <div style={{ position: "absolute", top: 12, right: 14, fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 1.5, color: GREEN, textTransform: "uppercase", opacity: 0.8 }}>YOUR VOTE</div>
          )}
          <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 20, color: GREEN, marginBottom: 16 }}>WHY IT WILL</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
            {article.pros!.map((item, i) => (
              <div key={i} style={{ display: "flex", gap: 10 }}>
                <span style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: GREEN, opacity: 0.5, flexShrink: 0, marginTop: 1 }}>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: t.titleColor, marginBottom: 2 }}>{item.label}</div>
                  <div style={{ fontSize: 13, lineHeight: 1.7, color: t.textMuted }}>{item.detail}</div>
                </div>
              </div>
            ))}
          </div>
          {!hasVoted && (
            <div style={{ marginTop: 18, paddingTop: 14, borderTop: `1px solid ${GREEN}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 2, color: GREEN, textTransform: "uppercase", border: `1px solid ${GREEN}`, borderRadius: 999, padding: "6px 20px" }}>VOTE: IT WILL</span>
            </div>
          )}
        </button>

        {/* WHY IT WON'T , clickable to vote no */}
        <button
          type="button"
          onClick={(e) => handleVote(e, "no")}
          disabled={hasVoted}
          style={{
            background: t.bgCard,
            border: `1px solid ${userVote === "no" ? BRAND.pink : t.border}`,
            borderRadius: 10,
            padding: isMobile ? "20px 16px" : "24px 20px",
            cursor: "pointer",
            outline: "none",
            textAlign: "left",
            transition: "all 0.25s",
            position: "relative",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            zIndex: 2,
          }}
        >
          {userVote === "no" && (
            <div style={{ position: "absolute", top: 12, right: 14, fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 1.5, color: BRAND.pink, textTransform: "uppercase", opacity: 0.8 }}>YOUR VOTE</div>
          )}
          <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 20, color: BRAND.pink, marginBottom: 16 }}>WHY IT WON'T</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
            {article.cons!.map((item, i) => (
              <div key={i} style={{ display: "flex", gap: 10 }}>
                <span style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: BRAND.pink, opacity: 0.5, flexShrink: 0, marginTop: 1 }}>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: t.titleColor, marginBottom: 2 }}>{item.label}</div>
                  <div style={{ fontSize: 13, lineHeight: 1.7, color: t.textMuted }}>{item.detail}</div>
                </div>
              </div>
            ))}
          </div>
          {!hasVoted && (
            <div style={{ marginTop: 18, paddingTop: 14, borderTop: `1px solid ${BRAND.pink}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 2, color: BRAND.pink, textTransform: "uppercase", border: `1px solid ${BRAND.pink}`, borderRadius: 999, padding: "6px 20px" }}>VOTE: IT WON'T</span>
            </div>
          )}
        </button>
      </div>

      {/* Pre-vote prompt or post-vote results */}
      {!hasVoted ? (
        <p style={{ fontSize: 12, color: t.textMuted, textAlign: "center", marginTop: 16, fontStyle: "italic" }}>Cast your vote to see the results</p>
      ) : (
        <div style={{ marginTop: 20 }}>
          <div style={{ height: 6, borderRadius: 3, background: `${BRAND.pink}15`, overflow: "hidden", display: "flex" }}>
            <div style={{ height: "100%", width: `${yesPct}%`, background: GREEN, transition: "width 0.4s ease" }} />
            <div style={{ height: "100%", flex: 1, background: `${BRAND.pink}40` }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
            <span style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: GREEN }}>{pctText(yesPct)} It will</span>
            <span style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: t.textMuted }}>{total} vote{total !== 1 ? "s" : ""}</span>
            <span style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: BRAND.pink }}>{pctText(noPct)} It won't</span>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * The VC Report template (reports.template = 'gstvcr26'). Layout only: every word, list and figure
 * written for the report is its document (reports.content), edited in the admin panel; the charts
 * read live Atlas data. Nothing ships in this code, so a part an admin locks stays private.
 */
export default function ReportGSTVCR26({ slug = "gstvcr26", content, preview = false }: {
  slug?: string;
  /** The admin editor's draft (report preview); otherwise the report's saved document is fetched. */
  content?: Record<string, any> | null;
  preview?: boolean;
}) {
  const { data: doc, isLoading, error } = useSWR<{ content?: Record<string, any> | null; locked_parts?: string[] }>(content !== undefined ? null : qk.reports.detail(slug));
  const ov = content !== undefined ? content : (doc?.content ?? null);
  const ready = !!(ov?.nav && ov?.hero && ov?.dataHeader && Array.isArray(ov?.partOrder));
  if (!ready) {
    if (content === undefined && isLoading) return <div style={{ minHeight: "100vh", background: "#0c0f1a" }} />;
    const failed = error && (error as { status?: number }).status !== 404;
    return (
      <div style={{ minHeight: "100vh", background: "#0c0f1a", color: "#9aa3b5", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center", fontFamily: "'Open Sans','system-ui',sans-serif", fontSize: 15 }}>
        {failed ? "The report could not be loaded. Refresh the page to try again." : "This report is being published. Check back shortly."}
      </div>
    );
  }
  return <ReportBody slug={slug} content={ov} preview={preview} lockedParts={lockedNow(content, doc)} />;
}

/** GP Bullhound feature: amounts written as {{EUR 78 2025}} show in the reader's currency. */
const withAmounts = (c: PartnerFeatureContent): PartnerFeatureContent => ({
  ...c,
  about: (c.about ?? []).map(fxText),
  achievements: (c.achievements ?? []).map(fxText),
});

function ReportBody({ slug, content, preview, lockedParts }: {
  slug: string;
  content: Record<string, any>;
  preview: boolean;
  /** Parts locked for this reader (Explore, or the editor's "View as Explore"). */
  lockedParts: string[];
}) {
  const reportLocation = usePathname();
  const isThisReport = preview || reportLocation === `/reports/${slug}`;

  // ── Phase 3: DB-editable editorial content ───────────────────────────────
  // Fetch the report's editorial override (reports.content jsonb); each block
  // falls back to the committed default so the report renders identically until
  // an edition is edited in the DB. The heavy computed chart data stays static.
  // Saved content may still use the old sector names (For Fans / Athletes /
  // Executives); show the new ones (Fan / Athlete / Executive Tech) without
  // touching what is stored.
  const rawOv = content;
  const ov = useMemo(() => (rawOv ? renameSectorLabels(rawOv) : null), [rawOv]);
  const INNOVATOR_RESPONSES   = ov?.innovatorResponses   ?? {};
  const watchInnovators       = ov?.watchInnovators      ?? [];
  const watchPeak             = ov?.watchPeak            ?? [];
  const watchStxRecommends    = ov?.watchStxRecommends   ?? [];
  const FEATURED_ARTICLES     = ov?.featuredArticles     ?? [];
  // PEAK_TRACKS is code-only (its items carry live lucide Icon components, not
  // serializable JSON) — no DB override path, so reports.content can't crash it.
  const PEAK_TRACKS           = PEAK_TRACKS_DEFAULT;
  const PEAK_SWC_FINALISTS    = ov?.peakSwcFinalists     ?? {};
  const GROUNDBREAKERS_ORGS   = ov?.groundbreakersOrgs   ?? [];
  const PEAK_PARTNERS_TIER1   = ov?.peakPartnersTier1    ?? [];
  const PEAK_PARTNERS_TIER2   = ov?.peakPartnersTier2    ?? [];
  const PEAK_PARTNERS_TIER3   = ov?.peakPartnersTier3    ?? [];
  // Page copy blocks: an edited object is merged field by field over its default,
  // so a field added here later still renders for content saved before it existed.
  const block = <T,>(key: string, def: T): T => {
    const v = ov?.[key];
    if (Array.isArray(def)) return (Array.isArray(v) ? v : def) as T;
    return (v && typeof v === "object" && !Array.isArray(v) ? { ...def, ...v } : def) as T;
  };
  const NAV = block("nav", {});
  const HERO = block("hero", {});
  const TRENDS_HEADER = block("trendsHeader", {});
  const PEAK_COPY = block("peakCopy", {});
  const INNOVATORS_HEADER = block("innovatorsHeader", {});
  const STARTUPS_HEADER = block("startupsHeader", {});
  const NGSC = block("ngsc", {});
  const DATA_HEADER = block("dataHeader", {});
  const CLOSING = block("closing", {});
  const ABOUT = block("about", {});
  const METHODOLOGY = block("methodology", {});
  const CREDITS = block("credits", {});
  const ECOMAP = block("ecomap", {});
  const UNICORNS_HEADER = block("unicornsHeader", {});
  const GATE_MESSAGES = block<Record<string, string>>("gateMessages", {});
  const TREND_DEEP_DIVES = block("trendDeepDives", []);
  const isPdf = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("pdf") === "true";
  const { user, sessionValid, loading: authLoading } = useAuthSession();
  const isAuthenticated = !authLoading && !!user && sessionValid;
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    if (isPdf) return; // skip auth in PDF mode
    if (!isThisReport) return;
    if (authLoading) return;
    setShowAuthModal(!isAuthenticated);
  }, [isThisReport, authLoading, isAuthenticated, isPdf]);

  // Track page view
  useEffect(() => { trackVCR26("page_view"); }, []);


  // Track all external link clicks within the report
  const reportContainerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = reportContainerRef.current;
    if (!el) return;
    const handler = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement).closest("a[href]") as HTMLAnchorElement | null;
      if (anchor && anchor.hostname !== window.location.hostname) {
        trackVCR26("external_link_click", { url: anchor.href, text: anchor.textContent?.slice(0, 60) });
      }
    };
    el.addEventListener("click", handler);
    return () => el.removeEventListener("click", handler);
  }, []);

  const authGateActive = isPdf ? false : (isThisReport && showAuthModal);

  useEffect(() => {
    if (!authGateActive) {
      lenisRef.current?.start();
      return;
    }
    lenisRef.current?.stop();
    const blockScroll = (e: Event) => e.preventDefault();
    window.addEventListener("wheel", blockScroll, { passive: false });
    window.addEventListener("touchmove", blockScroll, { passive: false });
    return () => {
      window.removeEventListener("wheel", blockScroll);
      window.removeEventListener("touchmove", blockScroll);
      lenisRef.current?.start();
    };
  }, [authGateActive]);

  const [isDark, _setIsDark] = useState(false);
  const setIsDark = (v: boolean | ((d: boolean) => boolean)) => { _setIsDark(v); trackVCR26("theme_toggle"); };
  const [mobileMenuOpen, _setMobileMenuOpen] = useState(false);
  const setMobileMenuOpen = (v: boolean | ((o: boolean) => boolean)) => { _setMobileMenuOpen(v); trackVCR26("mobile_menu_toggle"); };
  /** Overview group: one Total / Funding / M&A switch for By Year, By Region, Top Countries and By Sector. */
  const [valueMode, _setValueMode] = useState<ValueMode>("total");
  const regionMode = valueMode, countryMode = valueMode, sectorMode = valueMode;
  const setValueMode = (v: ValueMode) => { _setValueMode(v); trackVCR26("tab_switch", { tab: "overview_measure", value: v }); };
  /* Display currency for every live amount: USD, or EUR at the average rate of each
     deal's year (same rates as Atlas, lib/currency.ts). Starts from the viewer's Atlas
     preference. Set here, during render, so every money() call below uses it. */
  const [currency, _setCurrency] = useState<ReportCurrency>(() => displayCurrency());
  const setCurrency = (v: ReportCurrency) => { _setCurrency(v); trackVCR26("tab_switch", { tab: "currency", value: v }); };
  setReportCurrency(currency);
  const [watchTab, _setWatchTab] = useState<"innovators" | "peak" | "stx">("innovators");
  const setWatchTab = (v: "innovators" | "peak" | "stx") => { _setWatchTab(v); trackVCR26("tab_switch", { tab: "startups_to_watch", value: v }); };
  const [expandedBlock, _setExpandedBlock] = useState<string | null>(null);
  const setExpandedBlock = (v: string | null) => { _setExpandedBlock(v); if (v) trackVCR26("block_expand", { block: v }); };
  const [showBackToTop, setShowBackToTop] = useState(false);
  const trendCardsRef = useRef<HTMLDivElement>(null);
  const [cardImageData, setCardImageData] = useState<string | null>(null);
  const [isGeneratingCard, setIsGeneratingCard] = useState(false);
  const [selectedInnovator, _setSelectedInnovator] = useState<any | null>(null);
  const setSelectedInnovator = (v: any | null) => { _setSelectedInnovator(v); setCardImageData(null); if (v) trackVCR26("innovator_click", { name: v?.name || v?.company_name }); };

  const generateCardImage = async (person: any, accentColor: string): Promise<string> => {
    const W = 480, H = 660;
    const canvas = document.createElement("canvas");
    canvas.width = W * 2;
    canvas.height = H * 2;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(2, 2);
    await document.fonts.ready;

    // Background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, BRAND.night);
    bg.addColorStop(1, "#202531");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Top accent bar
    const bar = ctx.createLinearGradient(0, 0, W, 0);
    bar.addColorStop(0, BRAND.pink);
    bar.addColorStop(0.5, accentColor);
    bar.addColorStop(1, BRAND.pink + "88");
    ctx.fillStyle = bar;
    ctx.fillRect(0, 0, W, 5);

    // Circular photo
    const PHOTO_R = 52;
    const PHOTO_CX = W / 2;
    const PHOTO_CY = 90;

    if (person.photo_url) {
      try {
        const proxyRes = await fetch(person.photo_url);
        if (proxyRes.ok) {
          const blob = await proxyRes.blob();
          const objectUrl = URL.createObjectURL(blob);
          const img = new Image();
          img.src = objectUrl;
          await new Promise<void>(r => { img.onload = () => r(); img.onerror = () => r(); setTimeout(r, 3000); });
          // Glow ring
          ctx.save();
          ctx.shadowColor = accentColor;
          ctx.shadowBlur = 18;
          ctx.strokeStyle = accentColor;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(PHOTO_CX, PHOTO_CY, PHOTO_R + 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          // Clip and draw
          ctx.save();
          ctx.beginPath();
          ctx.arc(PHOTO_CX, PHOTO_CY, PHOTO_R, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(img, PHOTO_CX - PHOTO_R, PHOTO_CY - PHOTO_R, PHOTO_R * 2, PHOTO_R * 2);
          ctx.restore();
          URL.revokeObjectURL(objectUrl);
        }
      } catch { /* skip photo on error */ }
    } else {
      ctx.fillStyle = accentColor + "55";
      ctx.beginPath();
      ctx.arc(PHOTO_CX, PHOTO_CY, PHOTO_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = accentColor;
      ctx.font = `bold ${PHOTO_R}px 'Bebas Neue', sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(person.name.charAt(0), PHOTO_CX, PHOTO_CY);
    }

    // Name
    const nameY = PHOTO_CY + PHOTO_R + 20;
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 26px 'Bebas Neue', sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(person.name.toUpperCase(), W / 2, nameY);

    // Designation · Company
    ctx.fillStyle = accentColor;
    ctx.font = `600 12px sans-serif`;
    ctx.fillText(`${person.designation || ""} · ${person.company || ""}`, W / 2, nameY + 32);

    // Divider line
    const divY = nameY + 56;
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, "transparent");
    grad.addColorStop(0.5, BRAND.pink + "66");
    grad.addColorStop(1, "transparent");
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(32, divY);
    ctx.lineTo(W - 32, divY);
    ctx.stroke();

    // Q&A section — prefer hard-coded responses, fall back to API data
    const hc = INNOVATOR_RESPONSES[person.name] || {};
    const questions = [
      { label: "Underserved areas ripe for disruption?", answer: hc.q_innovators || person.q_innovators || "" },
      { label: "Emerging technologies reshaping sports in 3–5 years?", answer: hc.q_investors || person.q_investors || "" },
      { label: "Operational areas seeking innovation?", answer: hc.q_sports_orgs || person.q_sports_orgs || "" },
    ].filter(q => q.answer.trim().length > 0);

    const wrapText = (text: string, maxWidth: number, lineHeight: number, startY: number): number => {
      const words = text.split(" ");
      let line = "";
      let y = startY;
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          ctx.fillText(line, 32, y);
          line = word;
          y += lineHeight;
          if (y > H - 80) break;
        } else {
          line = test;
        }
      }
      if (line && y <= H - 80) { ctx.fillText(line, 32, y); y += lineHeight; }
      return y;
    };

    let qY = divY + 16;
    for (let i = 0; i < Math.min(questions.length, 2); i++) {
      if (qY > H - 100) break;
      const q = questions[i];
      // Q label
      ctx.fillStyle = accentColor;
      ctx.font = `600 10px sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(q.label.toUpperCase(), 32, qY);
      qY += 16;
      // Answer text
      ctx.fillStyle = "rgba(255,255,255,0.82)";
      ctx.font = `13px sans-serif`;
      qY = wrapText(q.answer, W - 64, 18, qY);
      qY += 14;
    }

    // Footer
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(0, H - 44, W, 44);
    const footerLine = ctx.createLinearGradient(0, 0, W, 0);
    footerLine.addColorStop(0, "transparent");
    footerLine.addColorStop(0.5, BRAND.pink + "66");
    footerLine.addColorStop(1, "transparent");
    ctx.strokeStyle = footerLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, H - 44);
    ctx.lineTo(W, H - 44);
    ctx.stroke();

    ctx.fillStyle = BRAND.pink;
    ctx.font = `bold 14px 'Bebas Neue', sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("SportsTechX", 24, H - 22);

    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.font = `10px sans-serif`;
    ctx.textAlign = "right";
    ctx.fillText("atlas.sportstechx.com/reports/gstvcr26", W - 24, H - 22);

    return canvas.toDataURL("image/png");
  };
  const [fundingRegion, _setFundingRegion]       = useState<RegionCode | null>(null);
  /** Collapsible charts in the data section: only the lead chart starts open (the PDF opens all). */
  const [openCharts, setOpenCharts] = useState<Record<string, boolean>>({ valueByYear: true });
  /** Top Funded Companies 11 to 20 are Raise / Scout only (undefined while the profile loads). */
  /* Trends 2 and 3: the gated parts come from the server, fetched only with access
     (the endpoint answers 402 otherwise, which would open the upgrade modal). */
  const trendExtrasAccess = !lockedParts.includes("trendExtras");
  // The admin preview's "View as Explore" draws the page as an Explore reader sees it (its data is still fetched as the admin).
  const paidAccess = useGstvcr26PaidAccess(preview) && !(preview && content?.__asExplore);
  const topFundedOpen = !lockedParts.includes("topFunded11to20");
  const notableMaOpen = !lockedParts.includes("notableMa11to20");
  const trendExtras = (trendExtrasAccess ? ov?.trendExtras : undefined) as Record<string, Pick<TrendDeepDive, "evidence" | "watch" | "meaning" | "risks">> | undefined;
  /** Trends whose evidence, watch list, meaning and risks are gated (they ship empty in trend-content.ts). */
  const GATED_TRENDS = ["wrist-to-wall-street", "map-redraws", "prediction-markets"];
  const withExtras = (trend: TrendDeepDive): TrendDeepDive => (trendExtras?.[trend.id] ? { ...trend, ...trendExtras[trend.id] } : trend);
  const trendGate = (trend: TrendDeepDive): React.ReactNode =>
    GATED_TRENDS.includes(trend.id) && trendExtrasAccess === false
      ? <GateCard block="trendExtras" t={t} isMobile={isMobile} rows={5} style={{ marginTop: 0 }} />
      : undefined;
  const setFundingRegion = (v: RegionCode | null) => { _setFundingRegion(v); trackVCR26("region_filter", { filter: "funding", region: v || "global" }); };
  const [maAcquireeRegion, _setMaAcquireeRegion] = useState<RegionCode | null>(null);
  const setMaAcquireeRegion = (v: RegionCode | null) => { _setMaAcquireeRegion(v); trackVCR26("region_filter", { filter: "ma_acquiree", region: v || "global" }); };
  const [maAcquirerRegion, _setMaAcquirerRegion] = useState<RegionCode | null>(null);
  const setMaAcquirerRegion = (v: RegionCode | null) => { _setMaAcquirerRegion(v); trackVCR26("region_filter", { filter: "ma_acquirer", region: v || "global" }); };
  const [fundingYear, _setFundingYear]           = useState<Period>("last5");
  const setFundingYear = (v: Period) => { _setFundingYear(v); trackVCR26("year_filter", { filter: "funding", year: v }); };
  const [maYear, _setMaYear]                     = useState<Period>("last5");
  const setMaYear = (v: Period) => { _setMaYear(v); trackVCR26("year_filter", { filter: "ma", year: v }); };
  /* Funding breakdown group (Inside the Sectors, Funding Round Sizes, Top Funded Companies):
     its own period and continent, separate from the Overview group's. */
  const [fbYear, _setFbYear]                     = useState<Period>("last5");
  const setFbYear = (v: Period) => { _setFbYear(v); trackVCR26("year_filter", { filter: "funding_breakdown", year: v }); };
  const [fbRegion, _setFbRegion]                 = useState<RegionCode | null>(null);
  const setFbRegion = (v: RegionCode | null) => { _setFbRegion(v); trackVCR26("region_filter", { filter: "funding_breakdown", region: v || "global" }); };
  /** Chart groups in the data section; all start open (the PDF opens all). */
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ overview: true, funding: true, ma: true });
  const t = isPdf ? LIGHT : (isDark ? DARK : LIGHT);
  const windowWidth = useWindowWidth();
  const isMobile = isPdf ? false : windowWidth < 640;

  /* ── PDF mode: force all content visible, no interactivity ─────────── */
  const pdfBreak: React.CSSProperties = isPdf ? { breakBefore: "page" as const, paddingTop: 40 } : {};

  /* Data In Full — live from Prod v2 (GET /api/reports/gstvcr26/data-in-full).
     Trends-only fields (top acquirers, acquiree profile, sportstech vs non-sportstech
     M&A) are not part of Data In Full yet, so they still come from the GSTER snapshot. */
  const dataInFullKey = useMemo(() => ["/api/reports/gstvcr26/data-in-full", {
    fundingPeriod: fundingYear, maPeriod: maYear,
    fundingRegion: fundingRegion ?? undefined,
    acquireeRegion: maAcquireeRegion ?? undefined,
    acquirerRegion: maAcquirerRegion ?? undefined,
    currency,
  }] as const, [fundingYear, maYear, fundingRegion, maAcquireeRegion, maAcquirerRegion, currency]);
  const { data: liveFull, error: dataInFullError, isLoading: dataInFullLoading } = useCurrencySWR<LiveDataInFull>(dataInFullKey, currency);
  /* Same endpoint with the Funding breakdown group's period and continent (one shared
     request while both groups use the same filters). Feeds Top Funded Companies. */
  const fbKey = useMemo(() => ["/api/reports/gstvcr26/data-in-full", {
    fundingPeriod: fbYear, maPeriod: maYear,
    fundingRegion: fbRegion ?? undefined,
    acquireeRegion: maAcquireeRegion ?? undefined,
    acquirerRegion: maAcquirerRegion ?? undefined,
    currency,
  }] as const, [fbYear, maYear, fbRegion, maAcquireeRegion, maAcquirerRegion, currency]);
  const { data: liveFb } = useCurrencySWR<LiveDataInFull>(fbKey, currency);
  /* Summary cards: one live highlight per section. They read the unfiltered
     defaults (same key as Data In Full on first load, so one request), so the
     reader's filters further down never change the headline numbers. */
  const { data: summaryFull } = useSWR<LiveDataInFull>(["/api/reports/gstvcr26/data-in-full", { fundingPeriod: "last5", maPeriod: "last5", fundingRegion: undefined, acquireeRegion: undefined, acquirerRegion: undefined, currency }]);
  /* By Year with the Overview Region filter: funding by the company's region, M&A by the
     acquired company's region (as in By Region). Fetched only when a region is picked. */
  const yearRegionKey = useMemo(() => (fundingRegion ? ["/api/reports/gstvcr26/data-in-full", { fundingPeriod: "last5", maPeriod: "last5", fundingRegion, acquireeRegion: fundingRegion, acquirerRegion: undefined, currency }] as const : null), [fundingRegion, currency]);
  const { data: yearRegionData } = useCurrencySWR<LiveDataInFull>(yearRegionKey, currency);
  /* By Year by region: keep the bars on screen while a new region loads (the
     previous region, or worldwide on the first switch), so the chart never blanks. */
  const yearRegionFull = fundingRegion ? (yearRegionData ?? summaryFull) : undefined;
  const { data: ecoLists } = useSWR<{ investors: unknown[]; initiatives: unknown[]; programs: unknown[] }>(["/api/reports/gstvcr26/ecosystem-map"]);
  const { data: unicornsList } = useUnicornsList();
  const summaryCards = useMemo(() => buildSummaryCards(
    summaryFull?.captionContext,
    TREND_DEEP_DIVES,
    ecoLists ? { investors: ecoLists.investors.length, initiatives: ecoLists.initiatives.length, programs: ecoLists.programs.length } : undefined,
    unicornsList?.summary,
  ), [summaryFull, TREND_DEEP_DIVES, ecoLists, unicornsList]);
  // The live API returns Atlas's current top-sector names (Athlete Tech / Fan Tech / Executive Tech);
  // this report keys its colours and "For …" labels on the names it was written with.
  const data = useMemo(() => (liveFull ? fixLiveNames(toReportSectorKeys(liveFull)) : undefined) as (ReportData & LiveDataInFull) | undefined, [liveFull]);
  /* Chart captions are written from the live numbers (see ./captions.ts), so they
     stay true for every period / region filter and explain 2026 = Jan–Oct. */
  const captions = useMemo(() => (data?.captionContext ? dataInFullCaptions({
    fundingPeriod: fundingYear, maPeriod: maYear,
    fundingRegion, acquireeRegion: maAcquireeRegion, acquirerRegion: maAcquirerRegion,
    fundingByYear: data.fundingByYear ?? [], regionSplit: data.regionSplit ?? [],
    topCountries: data.topCountries ?? [], sectorFunding: data.sectorFunding ?? [],
    topCompanies: data.topCompanies ?? [],
    periodGlobalFunding_m: data.periodGlobalFunding_m ?? 0, context: data.captionContext,
  }) : null), [data, fundingYear, maYear, fundingRegion, maAcquireeRegion, maAcquirerRegion]);
  const isLoading = dataInFullLoading;
  const dataFb = useMemo(() => (liveFb ? fixLiveNames(toReportSectorKeys(liveFb)) : undefined) as (ReportData & LiveDataInFull) | undefined, [liveFb]);
  const captionsFb = useMemo(() => (dataFb?.captionContext ? dataInFullCaptions({
    fundingPeriod: fbYear, maPeriod: maYear,
    fundingRegion: fbRegion, acquireeRegion: maAcquireeRegion, acquirerRegion: maAcquirerRegion,
    fundingByYear: dataFb.fundingByYear ?? [], regionSplit: dataFb.regionSplit ?? [],
    topCountries: dataFb.topCountries ?? [], sectorFunding: dataFb.sectorFunding ?? [],
    topCompanies: dataFb.topCompanies ?? [],
    periodGlobalFunding_m: dataFb.periodGlobalFunding_m ?? 0, context: dataFb.captionContext,
  }) : null), [dataFb, fbYear, maYear, fbRegion, maAcquireeRegion, maAcquirerRegion]);

  type WatchDBEntry = {
    company_name: string;
    company_website: string | null;
    description: string | null;
    city: string | null;
    country: string | null;
    sector: string | null;
  };
  // Atlas port: STX fetched these from /api/report/*. Here the watch lists fall
  // back to the component's committed hardcoded arrays, and the innovators come
  // from the committed Notion snapshot (gster26-innovators-data.ts).
  const watchData: { innovators: WatchDBEntry[]; peak: WatchDBEntry[]; stx: WatchDBEntry[] } | undefined = undefined;

  type NotionInnovator = {
    id: string; name: string; company: string; designation: string;
    q_innovators: string; q_investors: string; q_sports_orgs: string;
    logo_url: string; photo_url: string; country: string; continent: string; linkedin: string;
  };
  const notionData: { data: NotionInnovator[] } = { data: (Array.isArray(ov?.innovators) ? ov.innovators : []) as NotionInnovator[] };

  type MaDealLive = {
    acquiree_name: string; acquirer_name: string;
    acquisition_year: number; amount_m?: number;
    /** Deal after the report's cut-off (31 Oct 2026), listed on request; not in the totals. */
    acquiree_country: string | null; acquiree_city: string | null;
    acquirer_country: string | null; acquirer_city: string | null;
    acquiree_sector: string | null; acquisition_type: string | null;
    acquiree_website?: string | null; acquirer_website?: string | null;
    acquiree_logo_url?: string | null; acquirer_logo_url?: string | null;
  };
  /* Notable / undisclosed M&A — part of the live Data In Full payload. */
  const maDealsQuery = useMemo(() => ({
    data: data ? { topMaDeals: (data.topMaDeals || []) as MaDealLive[], undisclosedMaDeals: (data.undisclosedMaDeals || []) as MaDealLive[] } : undefined,
    isLoading: dataInFullLoading,
  }), [data, dataInFullLoading]);

  const mergeWatchCompanies = useMemo(() => {
    const sectorMap: Record<string, WatchCompany["sector"]> = {
      "activity & performance": "athletes",
      "fans & content": "fans",
      "management & organisation": "execs",
    };

    function merge(
      dbList: WatchDBEntry[] | undefined,
      hardcoded: WatchCompany[]
    ): WatchCompanyWithLink[] {
      if (!dbList || dbList.length === 0) {
        return hardcoded.map((c) => ({ ...c, website: `https://${c.domain}` }));
      }
      const hardcodedByName = new Map<string, WatchCompany>();
      const hardcodedByDomain = new Map<string, WatchCompany>();
      for (const c of hardcoded) {
        hardcodedByName.set(c.name.toLowerCase(), c);
        if (c.domain) hardcodedByDomain.set(c.domain.toLowerCase(), c);
      }

      return dbList.map((db) => {
        let domain = "";
        if (db.company_website) {
          try { domain = new URL(db.company_website).hostname.replace(/^www\./, ""); } catch {}
        }
        const match = hardcodedByName.get(db.company_name.toLowerCase()) || (domain ? hardcodedByDomain.get(domain.toLowerCase()) : undefined);
        const dbSector = db.sector ? sectorMap[db.sector.toLowerCase()] || "execs" : "execs";
        return {
          name: db.company_name,
          description: match?.description || db.description || "Placeholder",
          why: match?.why || "Placeholder",
          domain: domain || match?.domain || "",
          city: db.city || match?.city || "",
          country: db.country || match?.country || "",
          countryFlag: (db.country && db.country !== "TBC") ? getCountryFlag(db.country) : (match?.country && match.country !== "TBC" ? getCountryFlag(match.country) : ""),
          sector: dbSector,
          website: db.company_website || (match ? `https://${match.domain}` : null),
        };
      });
    }
    return {
      innovators: merge(watchData?.innovators, watchInnovators),
      peak: merge(watchData?.peak, watchPeak),
      stx: merge(watchData?.stx, watchStxRecommends),
    };
  }, [watchData, watchInnovators, watchPeak, watchStxRecommends]);

  const lenisRef        = useRef<Lenis | null>(null);
  const progressBarRef  = useRef<HTMLDivElement>(null);
  const heroContentRef  = useRef<HTMLDivElement>(null);
  const navRef          = useRef<HTMLElement>(null);
  /* Pinned filter bars sit just below the fixed report nav. */
  const [navH, setNavH] = useState(60);
  useEffect(() => {
    const el = navRef.current; if (!el) return;
    const update = () => setNavH(el.offsetHeight || 60);
    update();
    const ro = new ResizeObserver(update); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const filterPinTop = `calc(${navH + 3}px + var(--announce-vis, 0px))`;
  const skewWrapRef     = useRef<HTMLDivElement>(null);
  const [activeDot, setActiveDot] = useState(0);
  /* Stable randomised exit directions for hero + 6 sections (assigned once per page load) */
  const exitDirsRef = useRef<number[]>(Array.from({ length: 9 }, () => (Math.random() > 0.5 ? 1 : -1)));
  useReveal(`${isDark}-${currency}-${valueMode}-${watchTab}-${fundingRegion}-${maAcquireeRegion}-${maAcquirerRegion}-${fundingYear}-${maYear}-${isLoading}-${Object.keys(openCharts).filter(k => openCharts[k]).join(",")}`);

  /* Preview: the editor asks to jump to the part being edited. Uses Lenis like
     the nav does, so the smooth-scroll position stays in sync. */
  useEffect(() => {
    if (!preview) return;
    const onJump = (e: Event) => {
      let anchor = (e as CustomEvent<string>).detail;
      // Parts that live behind a tab or a closed card: open them first (raw
      // setters, so a preview doesn't log reader analytics).
      const trend = anchor.match(/^#trend-expanded-(.+)$/);
      if (trend) _setExpandedBlock(trend[1]);
      if (anchor === "#deep-dives") anchor = "#trends"; // the Deep Dives tab was removed
      const el = document.querySelector(anchor);
      if (!el) return;
      if (lenisRef.current) lenisRef.current.scrollTo(el as HTMLElement, { offset: -72, immediate: true });
      else (el as HTMLElement).scrollIntoView();
    };
    window.addEventListener("gstvcr26:jump", onJump);
    return () => window.removeEventListener("gstvcr26:jump", onJump);
  }, [preview]);

  /* Resize Lenis when accordion content changes + auto-scroll to expanded block */
  useEffect(() => {
    if (!expandedBlock) return;
    const timer = setTimeout(() => {
      lenisRef.current?.resize();
      const el = document.getElementById(`trend-expanded-${expandedBlock}`);
      if (el) {
        lenisRef.current?.scrollTo(el, { offset: -72, duration: 1.0, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [expandedBlock]);

  /* Show "Back to top" button when trend cards scroll out of view while an article is open */
  useEffect(() => {
    const el = trendCardsRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (!expandedBlock) { setShowBackToTop(false); return; }
      /* Only show if cards are out of view AND the expanded article is still in/below the viewport */
      const expandedEl = document.getElementById(`trend-expanded-${expandedBlock}`);
      if (!expandedEl) { setShowBackToTop(false); return; }
      const expandedRect = expandedEl.getBoundingClientRect();
      const isWithinExpanded = expandedRect.bottom > 0 && expandedRect.top < window.innerHeight;
      setShowBackToTop(!entry.isIntersecting && isWithinExpanded);
    }, { threshold: 0 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [expandedBlock]);

  /* Section anchors used for horizontal→vertical jump and dot nav */
  const SECTION_IDS = ["hero", "trends", "peak2026", "ecomap", "ngsc", "dealflow"];
  const SECTION_LABELS = ["Summary", "Trends", "Ecosystem", "Unicorns", "Data in Full"];

  /* Summary card click: open the trend's deep dive (the expanded-block effect
     scrolls to it), or smooth-scroll to the section. */
  const openSummaryTarget = (target: string) => {
    const trend = target.match(/^#trend-expanded-(.+)$/);
    if (trend && expandedBlock !== trend[1]) { setExpandedBlock(trend[1]); return; }
    const el = document.querySelector(target) as HTMLElement | null;
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -72 });
    else el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /* ── Lenis + GSAP ScrollTrigger: smooth scroll + scroll-driven effects ── */
  useEffect(() => {
    if (isPdf) return; // skip animations in PDF mode
    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
      touchMultiplier: 1.2,
      wheelMultiplier: 0.85,
      overscroll: false,
    });
    lenisRef.current = lenis;

    /* ── 1. Wire Lenis into GSAP ticker (official integration pattern) ── */
    const lenisRaf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(lenisRaf);
    gsap.ticker.lagSmoothing(0);

    /* ── 2. ScrollTrigger proxy so GSAP reads Lenis scroll position ────── */
    ScrollTrigger.scrollerProxy(document.body, {
      scrollTop(value?: number) {
        if (arguments.length && value !== undefined) lenis.scrollTo(value, { immediate: true });
        return lenis.animatedScroll;
      },
      getBoundingClientRect() {
        return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
      },
      pinType: "fixed",
    });
    const onSTRefresh = () => lenis.resize();
    ScrollTrigger.addEventListener("refresh", onSTRefresh);

    /* ── 3. Hero , no pin/fade on mobile; subtle parallax on desktop ── */
    const heroContent = heroContentRef.current;
    void heroContent; /* referenced by heroContentRef */

    /* Refresh after all setup */
    ScrollTrigger.refresh();

    /* ── 5. Lenis scroll → lightweight effects (no skew, no RAF conflict) ── */
    const getSections = () =>
      // Same order as the nav items below, so the highlighted link matches the section.
      ["#dealflow","#unicorns","#trends","#ecomap"]
        .map(id => document.querySelector(id) as HTMLElement | null)
        .filter(Boolean) as HTMLElement[];

    const getActiveIdx = (_scrollY: number) => {
      const sections = getSections();
      let idx = 0;
      for (let i = 0; i < sections.length; i++) {
        const rect = sections[i].getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.4) idx = i + 1;
      }
      return idx;
    };

    let lastDotIdx = -1;
    lenis.on("scroll", ({ scroll, progress, direction }: { scroll: number; progress: number; direction: number }) => {
      /* Reading progress bar */
      if (progressBarRef.current)
        progressBarRef.current.style.transform = `scaleX(${progress})`;

      /* Nav hide on scroll-down, reveal on scroll-up */
      if (navRef.current)
        navRef.current.style.transform = "translateY(0)";

      /* Active section dot */
      const dotIdx = getActiveIdx(scroll);
      if (dotIdx !== lastDotIdx) { lastDotIdx = dotIdx; setActiveDot(dotIdx); }

      /* Also notify ScrollTrigger of each scroll tick */
      ScrollTrigger.update();
    });

    /* ── 6. Horizontal swipe → vertical section jump ─────────────────── */
    let jumping = false;
    const jumpSection = (delta: number) => {
      if (jumping) return;
      jumping = true;
      const sections = getSections();
      const currentIdx = getActiveIdx(lenis.animatedScroll);
      const nextIdx = currentIdx + delta;
      if (nextIdx <= 0) {
        lenis.scrollTo(0, { duration: 1.4, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
      } else if (nextIdx <= sections.length) {
        lenis.scrollTo(sections[nextIdx - 1], { offset: -72, duration: 1.4, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
      }
      setTimeout(() => { jumping = false; }, 1100);
    };

    let hAccum = 0;
    const onWheel = (e: WheelEvent) => {
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      if (absX > absY && absX > 8) {
        e.preventDefault();
        hAccum += e.deltaX;
        if (Math.abs(hAccum) > 60) { jumpSection(hAccum > 0 ? 1 : -1); hAccum = 0; }
      } else { hAccum = 0; }
    };

    let touchX = 0, touchY = 0;
    const onTouchStart = (e: TouchEvent) => { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; };
    const onTouchEnd = (e: TouchEvent) => {
      const dx = touchX - e.changedTouches[0].clientX;
      const dy = touchY - e.changedTouches[0].clientY;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 48) jumpSection(dx > 0 ? 1 : -1);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      gsap.ticker.remove(lenisRaf);
      ScrollTrigger.removeEventListener("refresh", onSTRefresh);
      ScrollTrigger.getAll().forEach(st => st.kill());
      lenis.destroy();
      lenisRef.current = null;
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, []);


  /* Inject page-scoped animation styles */
  useEffect(() => {
    const style = document.createElement("style");
    style.id = "stx-report-styles";
    style.textContent = `
      .stx-reveal { opacity:1; transform:none; }
      .stx-visible { opacity:1!important; transform:none!important; }
      .stx-marquee { animation:stxMarquee 32s linear infinite; }
      @keyframes stxMarquee { from{transform:translateX(0)} to{transform:translateX(-50%)} }
      .stx-scroll-line { animation:stxPulse 2s infinite; }
      @keyframes stxPulse { 0%,100%{opacity:0.3} 50%{opacity:1} }
      .stx-trend-card:hover { border-color:${BRAND.pink}!important; transform:translateY(-6px)!important; }
      .stx-nav-link:hover { color:${BRAND.pink}!important; }
      .stx-toggle { cursor:pointer; user-select:none; transition: opacity 0.2s; } .stx-toggle:hover { opacity: 0.7; } .stx-toggle:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; border-radius: 6px; }
      @media (max-width: 639px) {
        .stx-dot-nav { display:none!important; }
        .stx-nav-links { display:none!important; }
        .stx-nav-hub { display:none!important; }
        .stx-trend-card:hover { transform:none!important; }
      }
    `;
    document.head.appendChild(style);
    return () => document.getElementById("stx-report-styles")?.remove();
  }, []);

  const s = data?.summary;
  const totalFundingB = s ? trimZero((s.total_funding_m / 1000).toFixed(1)) : "—";

  const regionLabels: Record<string, string> = { NA: "North America", EU: "Europe", APAC: "Asia-Pacific", ROW: "Rest of World" };


  const marqueeItems = data ? [
    `${currencySymbol()}${totalFundingB}B TOTAL DEALFLOW`, `${s?.total_companies?.toLocaleString()} COMPANIES TRACKED`,
    `${s?.total_deals?.toLocaleString()} FUNDING ROUNDS`, `${s?.total_ma} M&A DEALS`,
    `${s?.total_countries} COUNTRIES COVERED`, "SPORTSTECHX ATLAS",
    `${currencySymbol()}${totalFundingB}B TOTAL DEALFLOW`, `${s?.total_companies?.toLocaleString()} COMPANIES TRACKED`,
    `${s?.total_deals?.toLocaleString()} FUNDING ROUNDS`, `${s?.total_ma} M&A DEALS`,
    `${s?.total_countries} COUNTRIES COVERED`, "SPORTSTECHX ATLAS",
  ] : Array(12).fill("LOADING…");

  const sectionLabel = (text: string) => (
    <p
      style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 15, letterSpacing: 5, color: BRAND.pink, textTransform: "uppercase", marginBottom: 14 }}
      className="text-[20px]">{text}</p>
  );
  const sectionTitle = (text: string, size = "clamp(42px,6vw,88px)") => (
    <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: size, lineHeight: 0.92, color: t.titleColor }}>{text}</h2>
  );

  /** Period switch (2022–2026 / 2026) used in the group filter lines. */
  const PeriodToggle = ({ value, onChange }: { value: Period; onChange: (v: Period) => void }) => (
    <div role="tablist" aria-label="Period" style={{ display: "inline-flex", background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 20, padding: 3, gap: 2, flexShrink: 0 }}>
      {(["last5", "2026"] as const).map(yr => {
        const active = value === yr;
        return (
          <button key={yr} role="tab" aria-selected={active} onClick={() => onChange(yr)} style={{
            fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 1,
            padding: "5px 14px", borderRadius: 14, border: "none", cursor: "pointer",
            background: active ? BRAND.pink : "transparent",
            color: active ? "#fff" : t.textMuted,
            fontWeight: active ? 700 : 400,
            transition: "all 0.18s", outline: "none",
          }}>
            {yr === "last5" ? "2022–2026" : "2026"}
          </button>
        );
      })}
    </div>
  );

  /** One table style for every list in the report (brand v1.9: Navy header, CommitMono labels, 16px names). */
  const TBL = {
    wrap: { border: `1px solid ${t.border}`, borderRadius: 6, overflow: "hidden" } as React.CSSProperties,
    head: { display: "grid", gap: 16, padding: "12px 20px", background: BRAND.darkTitle, color: "#fff", fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase" } as React.CSSProperties,
    row: (i: number): React.CSSProperties => ({ display: "grid", gap: 16, alignItems: "center", padding: "14px 20px", borderTop: i === 0 ? "none" : `1px solid ${t.border}` }),
    rank: { fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: t.textMuted } as React.CSSProperties,
    name: { fontSize: 16, fontWeight: 600, color: t.titleColor } as React.CSSProperties,
    mono: { fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: t.text } as React.CSSProperties,
    value: { fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 14, fontWeight: 600, color: t.titleColor, textAlign: "right", whiteSpace: "nowrap" } as React.CSSProperties,
  };
  const tableLogo = (url: string | null | undefined, name: string) => (
    <div style={{ width: 28, height: 28, borderRadius: 4, overflow: "hidden", position: "relative", display: "flex", alignItems: "center", justifyContent: "center", background: BRAND.slate, color: "#fff", fontFamily: "'Bebas Neue',sans-serif", fontSize: 14 }}>
      {name.charAt(0)}
      {url && <img src={url} alt="" width={28} height={28} style={{ objectFit: "contain", position: "absolute", inset: 0, width: "100%", height: "100%", background: "#fff" }} onError={e => { e.currentTarget.style.display = "none"; }} />}
    </div>
  );

  const chartOpen = (key: string) => isPdf || !!openCharts[key];
  const chartTitle = (text: string, size: string) => (
    <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: size, lineHeight: 0.92, color: t.titleColor, margin: 0 }}>{text}</h2>
  );
  /**
   * Heading row of a collapsible chart: the whole row opens and closes it (except its own
   * toggles), and the chevron sits at the right edge so every chart's chevron lines up.
   */
  const chartRow = (key: string | undefined, label: string, row: React.ReactNode) => {
    if (!key || isPdf) return row;
    const open = chartOpen(key);
    const toggle = () => { setOpenCharts(o => ({ ...o, [key]: !open })); trackVCR26("tab_switch", { tab: "chart", value: `${key}:${open ? "close" : "open"}` }); };
    return (
      <div onClick={(e) => { if (!(e.target as HTMLElement).closest("button")) toggle(); }}
        style={{ display: "flex", alignItems: "center", gap: 16, cursor: "pointer" }}>
        <div style={{ flex: 1, minWidth: 0 }}>{row}</div>
        <button type="button" aria-expanded={open} aria-label={`${open ? "Close" : "Open"} ${label}`} onClick={toggle}
          className="stx-chart-toggle" style={{ flexShrink: 0, width: 40, height: 40, display: "inline-flex", alignItems: "center", justifyContent: "center", background: open ? "transparent" : t.bgCard, border: `1px solid ${t.border}`, borderRadius: "50%", padding: 0, cursor: "pointer", color: t.text }}>
          <ChevronDownIcon aria-hidden="true" strokeWidth={1.5} style={{ width: 24, height: 24, transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
        </button>
      </div>
    );
  };
  const fundingHeader = (text: string, size = "clamp(26px,3vw,40px)", extra?: React.ReactNode, key?: string) => chartRow(key, text,
    <div style={{ display: "flex", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 0 }}>
      {chartTitle(text, size)}
      {extra}
    </div>
  );
  const measureLabels: Record<ValueMode, string> = {
    total: DATA_HEADER.totalToggle,
    funding: DATA_HEADER.fundingToggle,
    ma: DATA_HEADER.maToggle,
  };
  /** Funding-only API builds have no breakdowns: show funding and no toggle. */
  const bd = data?.breakdowns;
  const regionRows = bd ? bd.regions[regionMode] : (data?.regionSplit ?? []);
  const regionDenom = bd ? bd.periodGlobal_m[regionMode] : (data?.periodGlobalFunding_m ?? 0);
  const countryRows = bd ? bd.countries[countryMode] : (data?.topCountries ?? []);
  const sectorRows = bd ? bd.sectors[sectorMode] : [];
  /** Byline for the Total and M&A views (the Funding view uses the live captions). */
  const mixCaption = (kind: "region" | "country" | "sector", mode: ValueMode): string => {
    if (!bd) return "";
    const what = mode === "ma" ? "disclosed M&A value" : "funding and disclosed M&A value";
    const period = fundingYear === "2026" ? "2026" : "2022–2026";
    const scope = fundingRegion ? ` in ${regionLabels[fundingRegion] ?? fundingRegion}` : "";
    const pct = (v: number, d: number) => (d > 0 ? trimZero(`${((v / d) * 100).toFixed(1)}%`) : "–");
    if (kind === "region") {
      const rows = [...bd.regions[mode]].sort((a, b) => b.total_m - a.total_m);
      const d = bd.periodGlobal_m[mode];
      if (fundingRegion) {
        const r = rows.find(x => x.region === fundingRegion);
        return r ? `${regionLabels[r.region] ?? r.region} accounts for ${pct(r.total_m, d)} of global ${what} in ${period} (${fmt(r.total_m)} across ${r.deals} deals).` : `No ${what} recorded${scope} in ${period}.`;
      }
      const [a, b] = rows;
      if (!a) return `No ${what} recorded in ${period}.`;
      return `${regionLabels[a.region] ?? a.region} leads with ${pct(a.total_m, d)} of ${what} in ${period} (${fmt(a.total_m)})` + (b ? `, ahead of ${regionLabels[b.region] ?? b.region} at ${pct(b.total_m, d)} (${fmt(b.total_m)}).` : ".");
    }
    if (kind === "country") {
      const rows = bd.countries[mode];
      const d = fundingRegion ? (bd.regions[mode].find(x => x.region === fundingRegion)?.total_m ?? 0) : bd.periodGlobal_m[mode];
      const [a, b] = rows;
      if (!a) return `No ${what} recorded${scope} in ${period}.`;
      return `${a.country} accounts for ${pct(a.total_m, d)} of ${what}${scope} in ${period} (${fmt(a.total_m)} across ${a.deals} deals)` + (b ? `; ${b.country} follows with ${pct(b.total_m, d)} (${fmt(b.total_m)}).` : ".");
    }
    const rows = [...bd.sectors[mode]].sort((a, b) => b.total_m - a.total_m);
    const d = rows.reduce((sum, r) => sum + r.total_m, 0);
    const name = (k: string) => (({ "Activity & Performance": "Athlete Tech", "Fans & Content": "Fan Tech", "Management & Organisation": "Executive Tech" } as Record<string, string>)[k] ?? k);
    const [a, b] = rows;
    if (!a) return `No ${what} recorded${scope} in ${period}.`;
    return `'${name(a.sector)}' accounts for ${pct(a.total_m, d)} of ${what}${scope} in ${period} (${fmt(a.total_m)})` + (b ? `, followed by '${name(b.sector)}' at ${pct(b.total_m, d)} (${fmt(b.total_m)}).` : ".");
  };
  /** Shown under a chart in Total or M&A view: how M&A is attributed there. */
  const maNote = (text: string) => (
    <p style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: t.textMuted, lineHeight: 1.6, margin: "16px 0 0", maxWidth: "none" }}>{text}</p>
  );

  const maHeader = (text: string, size = "clamp(26px,3vw,40px)", key?: string) => chartRow(key, text,
    <div style={{ display: "flex", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 0 }}>
      {chartTitle(text, size)}
    </div>
  );
  /* ── Chart groups: a header with one filter line for every chart in the group ── */
  const groupOpen = (key: string) => isPdf || !!openGroups[key];
  const groupHead = (key: string, num: string, title: string, note: string) => {
    const open = groupOpen(key);
    const toggle = () => { setOpenGroups(o => ({ ...o, [key]: !open })); trackVCR26("tab_switch", { tab: "chart_group", value: `${key}:${open ? "close" : "open"}` }); };
    return (
      <div style={{ marginTop: key === "overview" ? 48 : 104, borderTop: `2px solid ${BRAND.pink}`, paddingTop: 20, ...(isPdf && key !== "overview" ? { breakBefore: "page" as const } : {}) }}>
        <div onClick={(e) => { if (!isPdf && !(e.target as HTMLElement).closest("button")) toggle(); }}
          style={{ display: "flex", alignItems: "flex-start", gap: 16, cursor: isPdf ? "default" : "pointer" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 3, color: BRAND.pink, textTransform: "uppercase" }}>{num}</div>
            <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: "clamp(32px,3.6vw,52px)", lineHeight: 0.95, color: t.titleColor, margin: "6px 0 0" }}>{title}</h2>
            <p style={{ fontSize: 16, color: t.textMuted, lineHeight: 1.6, margin: "8px 0 0", maxWidth: "none" }}>{note}</p>
          </div>
          {!isPdf && (
            <button type="button" aria-expanded={open} aria-label={`${open ? "Close" : "Open"} ${title}`} onClick={toggle}
              className="stx-chart-toggle" style={{ flexShrink: 0, width: 40, height: 40, display: "inline-flex", alignItems: "center", justifyContent: "center", background: open ? "transparent" : t.bgCard, border: `1px solid ${t.border}`, borderRadius: "50%", padding: 0, cursor: "pointer", color: t.text }}>
              <ChevronDownIcon aria-hidden="true" strokeWidth={1.5} style={{ width: 24, height: 24, transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
            </button>
          )}
        </div>
      </div>
    );
  };
  const filterField = (label: string, control: React.ReactNode, hint?: string) => (
    <div style={{ minWidth: 0 }}>
      <div style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 2, color: t.textMuted, textTransform: "uppercase", marginBottom: 8 }}>{hint && !isPdf ? <HintLabel label={label} hint={hint} t={t} /> : label}</div>
      {control}
    </div>
  );
  /** The group's filter line: every chart below it follows these filters, unless the chart says otherwise. */
  /* Pinned below the site header while the reader scrolls the panel; it unpins at the
     end of the panel because the sticky bar's parent is the panel's own wrapper. */
  const filterLine = (fields: React.ReactNode, foot?: string, summary?: string) => {
    const row = <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: isMobile ? 16 : 32 }}>{fields}</div>;
    const note = foot && <p style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: t.textMuted, lineHeight: 1.6, margin: isMobile ? "10px 0 0" : "10px 0 0", maxWidth: "none" }}>{foot}</p>;
    if (isMobile && !isPdf && summary) return (<>
      <MobileFilterPin top={filterPinTop} summary={summary} t={t}>{row}</MobileFilterPin>
      {note}
    </>);
    return (<>
      <div style={{ marginTop: 24, padding: isMobile ? 16 : "18px 24px", background: t.bgSec, border: `1px solid ${t.border}`, borderRadius: 8, ...(isPdf ? {} : { position: "sticky" as const, top: filterPinTop, zIndex: 30, boxShadow: "0 6px 16px rgba(0,0,0,0.06)" }) }}>{row}</div>
      {note}
    </>);
  };
  const periodName = (p: Period) => (p === "last5" ? "2022–2026" : "2026");
  const regionName = (r: RegionCode | null) => (r ? (CONTINENT_REGIONS.find(x => x.code === r)?.label ?? r) : "All regions");

  // Page parts the admin can reorder (content.partOrder); each renders exactly as before.
  const PARTS: Record<string, React.ReactNode> = {
    trends: (<>
      {/* ── CHART-07: KEY TRENDS (THREE FORCES) ─────────────────────────── */}
      <div id="trends" style={{ background: t.bg, padding: isMobile ? "48px 0" : "88px 0" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: isMobile ? "0 16px" : "0 40px" }}>
          <div className="stx-reveal">
            {sectionLabel(TRENDS_HEADER.eyebrow)}
            {sectionTitle(TRENDS_HEADER.title)}
            <SourceBadge chartId="CHART-07" source="dm_test (Sector SUM) · sm_test (Sector COUNT) · ma_test_new (deal count 2024)" />
          </div>

          {/* ── Tab description ── */}
          <p style={{ margin: "16px 0 40px", fontSize: 16, lineHeight: 1.7, color: t.textMuted }}>
            {TRENDS_HEADER.trendsIntro}
          </p>

          {/* ── Trends: one card per trend (doc trends 2, 3, 14); each opens its deep dive ── */}
          <>
            <div ref={trendCardsRef} style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: 16 }}>
              {TREND_DEEP_DIVES.map((trend, i) => {
                const isOpen = isPdf || expandedBlock === trend.id;
                return (
                  <button
                    key={trend.id}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setExpandedBlock(isOpen ? null : trend.id)}
                    style={{ ...(trend.bonus && !isMobile ? { gridColumn: "1 / -1" } : {}), background: isOpen ? t.bgSec : `${BRAND.darkTitle}08`, border: `1px solid ${isOpen ? BRAND.darkTitle + "44" : BRAND.darkTitle + "18"}`, borderRadius: 10, cursor: "pointer", padding: isMobile ? "24px 20px" : "28px 24px", textAlign: "left", outline: "none", display: "flex", flexDirection: "column", gap: 14, transition: "all 0.3s", fontFamily: "inherit" }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 48, height: 48, borderRadius: 12, background: `${BRAND.darkTitle}10`, display: "flex", alignItems: "center", justifyContent: "center", color: BRAND.darkTitle, flexShrink: 0 }}>
                        {TREND_ICONS[trend.icon]}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 2, color: BRAND.pink }}>
                          {trend.bonus && <span style={{ fontSize: 10, letterSpacing: 1.6, fontWeight: 700, color: "#fff", background: BRAND.pink, borderRadius: 999, padding: "3px 8px 2px", marginRight: 10, verticalAlign: "middle", position: "relative", top: -1 }}>BONUS</span>}
                          {trend.tag}
                        </div>
                        <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: isMobile ? 22 : 28, lineHeight: 1.1, color: t.titleColor }}>{trend.title}</div>
                      </div>
                      <div style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 2, color: t.textMuted, flexShrink: 0 }}>{trend.bonus ? "" : String(i + 1).padStart(2, "0")}</div>
                    </div>
                    <div style={{ fontSize: 15, lineHeight: 1.6, color: t.textMuted, flex: 1 }}>{trend.summary}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 14, borderTop: `1px solid ${t.border}` }}>
                      <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 40, lineHeight: 1, color: BRAND.pink, flexShrink: 0 }}>{trend.stat}</div>
                      <div style={{ fontSize: 13, lineHeight: 1.4, color: t.textMuted }}>{trend.statLabel}</div>
                    </div>
                    {!isPdf && <div style={{ fontSize: 12, fontFamily: "'CommitMono','DM Mono',monospace", letterSpacing: 1, color: isOpen ? BRAND.darkTitle : t.textMuted }}>{isOpen ? "CLOSE ✕" : "DEEP DIVE →"}</div>}
                  </button>
                );
              })}
            </div>
            {TREND_DEEP_DIVES.map(trend => {
              const isOpen = isPdf || expandedBlock === trend.id;
              return (
                <div key={trend.id} id={`trend-expanded-${trend.id}`} style={{ ...(isPdf ? pdfBreak : {}), borderRadius: 10, overflow: "hidden", marginTop: isOpen ? 28 : 0, background: isOpen ? t.bgSec : "transparent", border: isOpen ? `1px solid ${BRAND.darkTitle}18` : "1px solid transparent" }}>
                  {/* PDF: render the deep dive as-is; the accordion's measured max-height clips it in print. */}
                  {isPdf ? (
                    <div style={{ padding: "28px 32px" }}>
                      <TrendDeepDiveBody trend={withExtras(trend)} t={t} isMobile={false} gate={trendGate(trend)} />
                    </div>
                  ) : (
                    <AccordionBody isOpen={isOpen} windowWidth={windowWidth}>
                      <div style={{ padding: isMobile ? "20px 16px" : "28px 32px" }}>
                        <TrendDeepDiveBody trend={withExtras(trend)} t={t} isMobile={isMobile} gate={trendGate(trend)} />
                      </div>
                    </AccordionBody>
                  )}
                </div>
              );
            })}
          </>
        </div>
      </div>

    </>),
    peak: (<>
      <div style={{ height: 1, background: `linear-gradient(to right,transparent,${BRAND.pink}55,transparent)` }} />

      {/* ── PEAK 2026 FEATURED SECTION ─────────────────────────────────── */}
      <div style={{ background: `linear-gradient(135deg, transparent, #170c4944, #170c4966, #170c4944, transparent)`, padding: 2, margin: isMobile ? "0 8px" : "0 20px", borderRadius: 20 }}>
      <div id="peak2026" style={{ background: `linear-gradient(135deg, #0e0830, #170c49, #0e0830)`, padding: isMobile ? "28px 16px" : "32px 40px", borderRadius: 18, position: "relative", overflow: "hidden" }}>
        {/* Subtle radial glow */}
        <div style={{ position: "absolute", top: "-30%", right: "-10%", width: "60%", height: "160%", background: "radial-gradient(ellipse, rgba(23,12,73,0.5) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 1280, margin: "0 auto", position: "relative", zIndex: 1 }}>

          {/* ── Row 1: Header + Stats ── */}
          <div className="stx-reveal" style={{ display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "flex-start" : "center", justifyContent: "space-between", gap: 16, marginBottom: isMobile ? 16 : 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <img src="/peak-logo.jpeg" alt="PEAK" style={{ height: isMobile ? 40 : 48, borderRadius: 10, flexShrink: 0 }} />
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: isMobile ? 28 : 38, lineHeight: 1, color: "#fff", margin: 0 }}>{PEAK_COPY.title}</h2>
                </div>
                <p style={{ fontSize: isMobile ? 12 : 12, letterSpacing: 1.5, color: "#c9a0e8", margin: "2px 0 0", textTransform: "uppercase" }}>{PEAK_COPY.subtitle}</p>
              </div>
            </div>
            {!isMobile && (
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
{PEAK_COPY.stats.map((stat, i) => (
                  <span key={stat} style={{ fontSize: 12, letterSpacing: 1, color: "#fff", whiteSpace: "nowrap" }}>
                    <span style={{ color: "#fff", fontWeight: 700 }}>{stat.split(" ")[0]}</span>{" " + stat.split(" ").slice(1).join(" ")}
                    {i < PEAK_COPY.stats.length - 1 && <span style={{ color: "rgba(255,255,255,0.3)", margin: "0 6px" }}>|</span>}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* ── Row 2: Video + About + Tracks (3 columns) ── */}
          <div className="stx-reveal" style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.2fr 1.8fr", gap: isMobile ? 16 : 16, marginBottom: isMobile ? 12 : 12 }}>
            {/* Video */}
            <div style={{ borderRadius: 10, overflow: "hidden", boxShadow: "0 4px 24px rgba(0,0,0,0.3)" }}>
              <div style={{ position: "relative", paddingBottom: "56.25%", height: 0 }}>
                <iframe
                  src={PEAK_COPY.videoUrl}
                  title="PEAK 2026"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: "none" }}
                />
              </div>
            </div>
            {/* About + Tracks + CTA */}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 0.8fr", gap: isMobile ? 12 : 24, flex: 1 }}>
                {/* Text */}
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {PEAK_COPY.about.map((text, i, all) => (
                    <p key={i} style={{ fontSize: 12, color: "#fff", fontFamily: "'new-frank','Open Sans',sans-serif", fontWeight: i === all.length - 1 ? 700 : 400, letterSpacing: i === all.length - 1 ? 0.5 : 0, lineHeight: 1.7, margin: 0 }}>{text}</p>
                  ))}
                </div>
                {/* Tracks */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, alignContent: "start" }}>
                  {PEAK_TRACKS.map(({ label, Icon }) => (
                    <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 0" }}>
                      <div style={{ width: 28, height: 28, borderRadius: "50%", border: "1px solid rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.08)", flexShrink: 0 }}>
                        <Icon size={13} color="#e8d5f5" strokeWidth={1.5} />
                      </div>
                      <span style={{ fontSize: 12, color: "#fff", fontWeight: 600, lineHeight: 1.2 }}>{label.replace("\n", " ")}</span>
                    </div>
                  ))}
                </div>
              </div>
              {/* CTA box spanning full width below */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff", borderRadius: 8, padding: isMobile ? "10px 14px" : "10px 20px", gap: 16, marginTop: 8 }}>
                <div>
                  <p style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: isMobile ? 14 : 16, color: BRAND.darkTitle, margin: 0, lineHeight: 1.2 }}>{PEAK_COPY.ctaTitle}</p>
                  <p style={{ fontSize: isMobile ? 12 : 12, color: BRAND.slate, margin: "2px 0 0", fontStyle: "italic" }}>{PEAK_COPY.ctaSubtitle}</p>
                </div>
                <a href={PEAK_COPY.ctaUrl} target="_blank" rel="noopener noreferrer"
                  style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 13, letterSpacing: 2, color: "#fff", background: BRAND.pink, padding: "8px 28px", borderRadius: 50, textDecoration: "none", whiteSpace: "nowrap", flexShrink: 0 }}>
                  {PEAK_COPY.ctaLabel}
                </a>
              </div>
            </div>
          </div>

          {/* ── Row 3: Startup Competitions (side by side, compact) ── */}
          <div className="stx-reveal" style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 10, marginBottom: isMobile ? 10 : 10 }}>
            {/* SWC */}
            <div style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderLeft: "3px solid #c9a0e8", borderRadius: 8, padding: isMobile ? "14px 14px" : "16px 20px" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 6 }}>
                <h4 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 16, color: "#fff", margin: 0, letterSpacing: 1 }}>{PEAK_COPY.swcTitle}</h4>
                <span style={{ fontSize: 12, color: "#c9a0e8", letterSpacing: 1.5, textTransform: "uppercase", whiteSpace: "nowrap" }}>{PEAK_COPY.swcBadge}</span>
              </div>
              <p style={{ fontSize: 12, color: "#fff", lineHeight: 1.5, margin: "0 0 10px" }}>{PEAK_COPY.swcIntro}</p>
              {(() => {
                const sectors = ["athletes", "fans", "executives"] as const;
                const sectorLabels = { athletes: "Athlete Tech", fans: "Fan Tech", executives: "Executive Tech" };
                return (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px 12px" }}>
                    {sectors.map(sector => (
                      <span key={sector} style={{ fontSize: 12, letterSpacing: 1.5, color: "#c9a0e8", textTransform: "uppercase", fontWeight: 600 }}>{sectorLabels[sector]}</span>
                    ))}
                    {[0, 1, 2].map(row => (
                      sectors.map(sector => {
                        const c = PEAK_SWC_FINALISTS[sector][row];
                        if (!c) return <div key={`${sector}-${row}`} />;
                        const lUrl = c.domain ? `https://www.google.com/s2/favicons?sz=128&domain=${c.domain}` : null;
                        return (
                          <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            {lUrl && <img src={lUrl} alt="" style={{ width: 18, height: 18, borderRadius: 3, objectFit: "contain" }} onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />}
                            <span style={{ fontSize: 13, color: "#fff", fontWeight: 600 }}>{c.name}</span>
                          </div>
                        );
                      })
                    ))}
                  </div>
                );
              })()}
            </div>
            {/* Groundbreakers */}
            <div style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderLeft: "3px solid #c9a0e8", borderRadius: 8, padding: isMobile ? "14px 14px" : "16px 20px" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 6 }}>
                <h4 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 16, color: "#fff", margin: 0, letterSpacing: 1 }}>{PEAK_COPY.groundbreakersTitle}</h4>
                <span style={{ fontSize: 12, color: "#c9a0e8", letterSpacing: 1.5, textTransform: "uppercase", whiteSpace: "nowrap" }}>{PEAK_COPY.groundbreakersBadge}</span>
              </div>
              <p style={{ fontSize: 12, color: "#fff", lineHeight: 1.5, margin: "0 0 10px" }}>{PEAK_COPY.groundbreakersIntro}</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px 12px" }}>
                {GROUNDBREAKERS_ORGS.map(org => {
                  const lUrl = org.domain ? `https://www.google.com/s2/favicons?sz=128&domain=${org.domain}` : null;
                  return (
                    <div key={org.name} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      {lUrl && <img src={lUrl} alt="" style={{ width: 18, height: 18, borderRadius: 3, objectFit: "contain" }} onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />}
                      <span style={{ fontSize: 13, color: "#fff", fontWeight: 600 }}>{org.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ── Row 4: Partners bar ── */}
          <div className="stx-reveal" style={{ padding: "8px 20px" }}>
            <p style={{ fontSize: 12, letterSpacing: 2.5, color: "#c9a0e8", textTransform: "uppercase", margin: "0 0 6px", textAlign: "center" }}>{PEAK_COPY.partnersTitle}</p>
            {(() => {
              const allPartners = [...PEAK_PARTNERS_TIER1, ...PEAK_PARTNERS_TIER2, ...PEAK_PARTNERS_TIER3];
              const row1 = allPartners.slice(0, 12);
              const row2 = allPartners.slice(12);
              return (
                <div style={{ display: "flex", flexDirection: "column", gap: isMobile ? 6 : 6, alignItems: "center" }}>
                {[row1, row2].map((row, ri) => (
                <div key={ri} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: isMobile ? 10 : 10 }}>
                  {row.map(p => (
                    <div key={p.name} title={p.name} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: isMobile ? 44 : 52, height: isMobile ? 44 : 52 }}>
                      <img src={p.logo} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                    </div>
                  ))}
                </div>
                ))}
                </div>
              );
            })()}
          </div>

        </div>
      </div>
      </div>

    </>),
    innovators: (<>
      <div style={{ height: 1, background: `linear-gradient(to right,transparent,${BRAND.pink}55,transparent)` }} />

      {/* ── GSTVCR26 INNOVATORS ────────────────────────────────────────────── */}
      {(() => {
        const innovators = [...(notionData?.data || [])].sort((a, b) => a.name.localeCompare(b.name));
        const continentColor = (continent: string) => {
          const c = continent.toLowerCase();
          if (c.includes("europe"))        return "#5B7FFF";
          if (c.includes("north america")) return "#E08B35";
          if (c.includes("asia") || c.includes("apac") || c.includes("oceania") || c.includes("india") || c.includes("middle east") || c.includes("pacific")) return "#4D9B6F";
          if (c.includes("africa"))        return "#4D9B6F";
          if (c.includes("south america") || c.includes("latin")) return "#E08B35";
          return "#4D9B6F";
        };

        return (
          <div id="innovators" style={{ background: t.bgSec, padding: isMobile ? "48px 0" : "88px 0", position: "relative" }}>
            <div style={{ maxWidth: 1280, margin: "0 auto", padding: isMobile ? "0 16px" : "0 40px" }}>
              <div className="stx-reveal">
                {sectionLabel(INNOVATORS_HEADER.eyebrow)}
                {sectionTitle(INNOVATORS_HEADER.title)}
                <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 16, color: t.textMuted, marginTop: 16, lineHeight: 1.65 }}>
                  {INNOVATORS_HEADER.intro}
                </p>
              </div>

              {/* Region legend */}
              <div style={{ display: "flex", gap: 20, flexWrap: "wrap", marginTop: 32, marginBottom: 48 }}>
                {[
                  { label: "Europe",        color: "#5B7FFF" },
                  { label: "North America", color: "#E08B35" },
                  { label: "APAC",          color: "#4D9B6F" },
                ].map(r => (
                  <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: r.color }} />
                    <span style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 2, color: t.textMuted, textTransform: "uppercase" }}>{r.label}</span>
                  </div>
                ))}
              </div>

              {/* Card grid */}
              {innovators.length === 0 ? (
                <div style={{ textAlign: "center", padding: "60px 0", color: t.textMuted, fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 2 }}>
                  LOADING INNOVATORS…
                </div>
              ) : (
                <div style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "repeat(2,1fr)" : "repeat(6,1fr)",
                  gap: isMobile ? 24 : 36,
                }}>
                  {innovators.map(person => {
                    const ringColor = continentColor(person.continent);
                    return (
                      <div
                        key={person.id}
                        onClick={() => setSelectedInnovator(person)}
                        style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, cursor: "pointer", textAlign: "center" }}
                      >
                        {/* Profile circle */}
                        <div style={{
                          width: isMobile ? 80 : 108,
                          height: isMobile ? 80 : 108,
                          borderRadius: "50%",
                          border: `3px solid ${ringColor}`,
                          padding: 3,
                          boxShadow: `0 0 18px ${ringColor}44`,
                          transition: "box-shadow 0.2s, transform 0.2s",
                          flexShrink: 0,
                          position: "relative",
                        }}
                          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = `0 0 30px ${ringColor}88`; (e.currentTarget as HTMLElement).style.transform = "scale(1.06)"; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = `0 0 18px ${ringColor}44`; (e.currentTarget as HTMLElement).style.transform = "scale(1)"; }}
                        >
                          {/* Initials sit behind; the photo covers them and reveals them on
                              error — the Notion-hosted innovator photos can expire. */}
                          <div style={{ position: "absolute", inset: 3, borderRadius: "50%", background: t.bgCard, display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 28, color: ringColor }}>
                              {person.name.charAt(0)}
                            </span>
                          </div>
                          {person.photo_url && (
                            <img
                              src={person.photo_url}
                              alt={person.name}
                              style={{ position: "absolute", inset: 3, width: "calc(100% - 6px)", height: "calc(100% - 6px)", borderRadius: "50%", objectFit: "cover", objectPosition: "top", filter: "grayscale(20%)" }}
                              onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                            />
                          )}
                        </div>

                        {/* Name + Company */}
                        <div>
                          <p style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: isMobile ? 13 : 15, color: t.text, lineHeight: 1.1, marginBottom: 3 }}>{person.name}</p>
                          <p style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 1, color: ringColor, lineHeight: 1.3, textTransform: "uppercase" }}>{person.company}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            {/* ── Detail sliding panel ── */}
            {selectedInnovator && createPortal((() => {
              const p = selectedInnovator;
              const accent = continentColor(p.continent);
              const cardRef = { current: null as HTMLDivElement | null };
              const contentRef = { current: null as HTMLDivElement | null };
              const handleDownload = async () => {
                trackVCR26("innovator_download", { name: p.name });
                setIsGeneratingCard(true);
                try {
                  const dataUrl = cardImageData || await generateCardImage(p, accent);
                  if (!cardImageData) setCardImageData(dataUrl);
                  const link = document.createElement("a");
                  link.download = `${p.name.replace(/\s+/g, "-")}-GSTVCR26.png`;
                  link.href = dataUrl;
                  link.click();
                } catch (err) {
                  console.error("Card generation failed:", err);
                } finally {
                  setIsGeneratingCard(false);
                }
              };
              const hardcoded = INNOVATOR_RESPONSES[p.name] || {};
              const questions = [
                { label: INNOVATORS_HEADER.questionInnovators, answer: hardcoded.q_innovators || p.q_innovators || "" },
                { label: INNOVATORS_HEADER.questionInvestors, answer: hardcoded.q_investors || p.q_investors || "" },
                { label: INNOVATORS_HEADER.questionSportsOrgs, answer: hardcoded.q_sports_orgs || p.q_sports_orgs || "" },
              ].filter(q => q.answer.trim().length > 0);

              return (
                <>
                  {/* Backdrop */}
                  <div
                    onClick={() => setSelectedInnovator(null)}
                    style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 8999, backdropFilter: "blur(2px)" }}
                  />
                  {/* Sliding panel from right */}
                  <div
                    ref={(el) => { cardRef.current = el; }}
                    className="animate-slide-in-right"
                    style={{
                      position: "fixed",
                      top: 0,
                      right: 0,
                      bottom: 0,
                      width: isMobile ? "100%" : 480,
                      zIndex: 9000,
                      background: isDark
                        ? `linear-gradient(135deg, #12141B 0%, #202531 100%)`
                        : `linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)`,
                      boxShadow: `-8px 0 40px rgba(0,0,0,0.3), 0 0 0 1px ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"}`,
                      display: "flex",
                      flexDirection: "column",
                      borderLeft: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"}`,
                    }}
                  >
                    {/* Top accent bar */}
                    <div style={{ height: 4, flexShrink: 0, background: `linear-gradient(90deg, ${BRAND.pink}, ${accent}, ${BRAND.pink}88)` }} />

                    {/* Top toolbar: branding, download, share, close */}
                    <div style={{
                      flexShrink: 0,
                      padding: "10px 16px",
                      display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10,
                      borderBottom: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
                      background: isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.015)",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 0 }}>
                        <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 14, letterSpacing: 2, color: BRAND.pink, flexShrink: 0 }}>SportsTechX</div>
                        <div style={{ height: 3, flex: 1, borderRadius: 2, background: `linear-gradient(90deg, ${BRAND.pink}44, ${accent}44, transparent)` }} />
                        <span style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 1.5, color: t.textMuted, textTransform: "uppercase", whiteSpace: "nowrap" }}>GSTVCR 2026</span>
                      </div>
                      <div style={{ display: "flex", gap: 6, flexShrink: 0, alignItems: "center" }}>
                        {/* Download PNG */}
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleDownload(); }}
                          title="Download card as image"
                          disabled={isGeneratingCard}
                          style={{
                            width: 30, height: 30, borderRadius: "50%",
                            background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)",
                            border: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"}`,
                            cursor: isGeneratingCard ? "wait" : "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                            color: t.textMuted, transition: "all 0.2s", opacity: isGeneratingCard ? 0.5 : 1,
                          }}
                          onMouseEnter={e => { if (!isGeneratingCard) { e.currentTarget.style.background = BRAND.pink; e.currentTarget.style.color = "#fff"; } }}
                          onMouseLeave={e => { e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)"; e.currentTarget.style.color = t.textMuted; }}
                        >
                          {isGeneratingCard
                            ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2" strokeLinecap="round"/></svg>
                            : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                          }
                        </button>
                        {/* Close */}
                        <button
                          onClick={() => setSelectedInnovator(null)}
                          style={{
                            width: 30, height: 30, borderRadius: "50%",
                            background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)",
                            border: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}`,
                            cursor: "pointer",
                            color: t.textMuted, fontSize: 14, lineHeight: 1,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            transition: "all 0.2s",
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)"; }}
                          onMouseLeave={e => { e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)"; }}
                        >✕</button>
                      </div>
                    </div>

                    {/* Scrollable content area */}
                    <div ref={(el) => { contentRef.current = el; }} style={{ flex: 1, overflowY: "auto", minHeight: 0 }}>
                      {/* Header: details left, photo right */}
                      <div style={{
                        padding: isMobile ? "20px 16px" : "24px 24px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 16,
                      }}>
                        {/* Photo with country flag badge */}
                        <div style={{ flexShrink: 0, position: "relative" }}>
                          <div style={{
                            width: 100, height: 100,
                            borderRadius: "50%", border: `3px solid ${accent}`, padding: 3,
                            boxShadow: `0 0 32px ${accent}33, 0 0 0 8px ${accent}10`,
                            background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
                          }}>
                            {p.photo_url ? (
                              <img src={p.photo_url} alt={p.name} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover", objectPosition: "top" }} />
                            ) : (
                              <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: t.bgCard, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 40, color: accent }}>{p.name.charAt(0)}</span>
                              </div>
                            )}
                          </div>
                          {p.country && (
                            <div style={{
                              position: "absolute", bottom: 2, right: 2,
                              width: 28, height: 28, borderRadius: "50%",
                              background: isDark ? "#1a1f2e" : "#fff",
                              border: `2px solid ${isDark ? "#1a1f2e" : "#fff"}`,
                              display: "flex", alignItems: "center", justifyContent: "center",
                              fontSize: 14, boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                            }}>
                              {getCountryFlag(p.country)}
                            </div>
                          )}
                        </div>

                        {/* Name + details */}
                        <div style={{ textAlign: "center", minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6, justifyContent: "center", flexWrap: "wrap" }}>
                            <h3 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 28, color: t.text, lineHeight: 1, letterSpacing: 1 }}>{p.name}</h3>
                            {p.logo_url && (
                              <img src={p.logo_url} alt={`${p.company} logo`} style={{ height: 20, maxWidth: 60, objectFit: "contain", opacity: 0.75 }}
                                onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                              />
                            )}
                          </div>
                          <p style={{ fontSize: 12, fontWeight: 600, color: accent, marginBottom: 12 }}>{p.designation} · {p.company}</p>
                          {p.linkedin && (
                            <a href={p.linkedin.startsWith("http") ? p.linkedin : `https://${p.linkedin}`} target="_blank" rel="noopener noreferrer"
                              style={{
                                display: "inline-flex", alignItems: "center", justifyContent: "center",
                                width: 30, height: 30, borderRadius: "50%",
                                background: "#0A66C2", color: "#fff", textDecoration: "none",
                                fontSize: 14, fontWeight: 700,
                              }}>
                              in
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Divider */}
                      <div style={{ margin: "0 24px", height: 1, background: `linear-gradient(90deg, ${accent}33, ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}, transparent)` }} />

                      {/* Q&A section */}
                      <div style={{ padding: "20px 24px 24px" }}>
                        {questions.length > 0 ? (
                          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                            {questions.map((q, i) => (
                              <div key={i} style={{
                                background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
                                borderRadius: 14,
                                padding: "14px 16px",
                                border: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)"}`,
                                borderLeftWidth: 3,
                                borderLeftColor: accent,
                                borderLeftStyle: "solid" as const,
                              }}>
                                <p style={{ fontSize: 12, fontWeight: 700, color: accent, marginBottom: 10 }}>{q.label}</p>
                                <p style={{ fontSize: 16, color: t.text, lineHeight: 1.85 }}>
                                  {q.answer}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p style={{ fontSize: 12, color: t.textMuted, textAlign: "center", padding: "20px 0", fontStyle: "italic" }}>No responses yet</p>
                        )}
                      </div>
                    </div>

                  </div>

                </>
              );
            })(), document.body)}
          </div>
        );
      })()}

    </>),
    startups: (<>
      <div style={{ height: 1, background: `linear-gradient(to right,transparent,${BRAND.pink}55,transparent)` }} />

      {/* ── CHART-10 + CHART-11: ECOSYSTEM SNAPSHOT ─────────────────────── */}
      <div id="ecosystem" style={{ background: t.bg, padding: isMobile ? "48px 0" : "88px 0" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: isMobile ? "0 16px" : "0 40px" }}>
          <div className="stx-reveal">
            {sectionLabel(STARTUPS_HEADER.eyebrow)}
            {sectionTitle(STARTUPS_HEADER.title)}
          </div>
          {/* ── Tab Switcher + Sector Legend ── */}
          <div style={{ display: "flex", alignItems: "flex-end", marginTop: 32, marginBottom: 16, borderBottom: `2px solid ${t.border}`, flexWrap: "wrap" }}>
            <div style={{ display: "flex" }}>
              {([["Innovators", "innovators"], ["PEAK", "peak"], ["Our Picks", "stx"]] as const).map(([label, key]) => {
                const active = watchTab === key;
                return (
                  <button key={key}
                    onClick={() => setWatchTab(key as "innovators" | "peak" | "stx")}
                    style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: isMobile ? 16 : 26, letterSpacing: 2, padding: isMobile ? "8px 14px 10px" : "10px 36px 13px", background: "none", border: "none", borderBottom: active ? `3px solid ${BRAND.pink}` : "3px solid transparent", color: active ? BRAND.pink : t.textMuted, cursor: "pointer", transition: "color 0.2s, border-color 0.2s", marginBottom: -2, outline: "none" }}>
                    {label}
                  </button>
                );
              })}
            </div>
            <div style={{ display: isMobile ? "none" : "flex", gap: 14, marginLeft: "auto", marginBottom: 10, flexShrink: 0 }}>
              {([["Athlete Tech", BRAND.athletes], ["Executive Tech", BRAND.execs], ["Fan Tech", BRAND.fans]] as const).map(([label, color]) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ color, fontSize: 12, lineHeight: 1 }}>●</span>
                  <span style={{ fontSize: 12, fontFamily: "'CommitMono','DM Mono',monospace", color: t.textMuted, letterSpacing: 0.5 }}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Tab description ── */}
          <p style={{ margin: "0 0 32px", fontSize: 16, lineHeight: 1.7, color: t.text, }}>
            {watchTab === "innovators"
              ? STARTUPS_HEADER.innovatorsIntro
              : watchTab === "peak"
              ? STARTUPS_HEADER.peakIntro
              : STARTUPS_HEADER.picksIntro}
          </p>

          {/* ── Card Grid ── */}
          {(() => {
            const companies = mergeWatchCompanies[watchTab];
            const sectorColorMap: Record<WatchCompany["sector"], string> = { athletes: BRAND.athletes, execs: BRAND.execs, fans: BRAND.fans };
            const sectorLabelMap: Record<WatchCompany["sector"], string> = { athletes: "Athlete Tech", execs: "Executive Tech", fans: "Fan Tech" };
            return (
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: isMobile ? 16 : 20 }}>
                {companies.map((c, idx) => {
                  const sectorColor = sectorColorMap[c.sector];
                  const logoUrl = c.domain ? `https://www.google.com/s2/favicons?sz=128&domain=${c.domain}` : null;
                  const CardWrapper = c.website ? "a" : "div";
                  const cardLinkProps = c.website ? { href: c.website, target: "_blank", rel: "noopener noreferrer" } : {};
                  return (
                    <CardWrapper key={c.name} {...cardLinkProps} className="stx-reveal" style={{
                      background: t.bgCard,
                      border: `1px solid ${t.border}`,
                      borderRadius: 14,
                      padding: 0,
                      display: "flex", flexDirection: "column",
                      overflow: "hidden",
                      transition: "transform 0.25s ease, box-shadow 0.25s ease",
                      position: "relative",
                      textDecoration: "none",
                      color: "inherit",
                      cursor: c.website ? "pointer" : "default",
                    }}
                    onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = `0 12px 40px ${isDark ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.1)"}, 0 0 0 1px ${sectorColor}33`; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
                    >
                      {/* Top accent gradient */}
                      <div style={{ height: 3, background: `linear-gradient(90deg, ${sectorColor}, ${sectorColor}44)` }} />

                      <div style={{ padding: isMobile ? "18px 16px 20px" : "22px 24px 24px", display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
                        {/* Header: logo + name + sector tag */}
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div style={{
                            width: 40, height: 40, borderRadius: 10,
                            background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.03)",
                            border: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"}`,
                            position: "relative", flexShrink: 0, overflow: "hidden",
                            display: "flex", alignItems: "center", justifyContent: "center",
                          }}>
                            {logoUrl ? (
                              <img src={logoUrl} alt={c.name} style={{ width: 28, height: 28, objectFit: "contain", position: "relative", zIndex: 1 }} onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                            ) : (
                              <span style={{ fontSize: 16, fontWeight: 700, color: sectorColor, fontFamily: "'Bebas Neue',sans-serif" }}>{c.name.charAt(0)}</span>
                            )}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <span style={{ fontSize: 16, fontWeight: 700, color: t.text, fontFamily: "'new-frank','Open Sans',sans-serif", display: "block" }}>{c.name}</span>
                            <span style={{ fontSize: 12, color: t.textMuted, fontFamily: "'CommitMono','DM Mono',monospace" }}>{c.countryFlag} {c.city}</span>
                          </div>
                        </div>

                        {/* Description */}
                        <p style={{ fontSize: 16, color: t.textMuted, lineHeight: 1.6, margin: 0, fontFamily: "'new-frank','Open Sans',sans-serif" }}>{c.description}</p>

                      </div>
                    </CardWrapper>
                  );
                })}
              </div>
            );
          })()}

          {/* Add / Verify Company CTA Banner */}
          <div style={{
            marginTop: 56,
            padding: isMobile ? "32px 20px" : "40px 48px",
            background: isDark ? BRAND.night : BRAND.darkTitle,
            display: "flex", flexDirection: isMobile ? "column" : "row",
            alignItems: "center", justifyContent: "center", gap: isMobile ? 16 : 32,
            borderRadius: 12, position: "relative", overflow: "hidden",
          }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, transparent, ${BRAND.pink}, transparent)` }} />
            <div style={{ position: "absolute", inset: 0, background: isDark ? "radial-gradient(ellipse at 25% 50%,transparent 0%,rgba(12,15,26,0.6) 100%)" : "radial-gradient(ellipse at 25% 50%,transparent 0%,rgba(45,59,73,0.5) 100%)" }} />
            <div style={{ position: "absolute", top: "-30%", right: "-5%", width: "clamp(200px,30vw,350px)", height: "clamp(200px,30vw,350px)", borderRadius: "50%", border: "2px solid rgba(237,26,94,0.12)", pointerEvents: "none" }} />
            <div style={{ position: "absolute", top: "-15%", right: "5%", width: "clamp(120px,20vw,220px)", height: "clamp(120px,20vw,220px)", borderRadius: "50%", border: "2px solid rgba(237,26,94,0.2)", pointerEvents: "none" }} />
            <div style={{ position: "absolute", top: 0, left: "30%", width: 1, height: "140%", background: "linear-gradient(to bottom, transparent 10%, rgba(237,26,94,0.1) 50%, transparent 90%)", transform: "rotate(15deg)", transformOrigin: "top center", pointerEvents: "none" }} />
            <div style={{ position: "absolute", inset: 0, opacity: isDark ? 0.06 : 0.08, backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1px)", backgroundSize: "24px 24px", color: "#fff", pointerEvents: "none" }} />
            <img src="/landing/atlas-wordmark-white.svg" alt="SportsTechX Atlas" style={{ width: isMobile ? 120 : 160, opacity: 0.9, position: "relative", zIndex: 1, flexShrink: 0, objectFit: "contain" }} />
            <div style={{ position: "relative", zIndex: 1, textAlign: isMobile ? "center" : "left" }}>
              <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: isMobile ? 20 : 26, color: "#fff", lineHeight: 1.2, marginBottom: 4 }}>{STARTUPS_HEADER.ctaTitle}</div>
              <div style={{ fontSize: isMobile ? 12 : 12, color: "rgba(255,255,255,0.6)" }}>{STARTUPS_HEADER.ctaText}</div>
            </div>
            <a href={STARTUPS_HEADER.ctaUrl} target="_blank" rel="noopener noreferrer" style={{
              position: "relative", zIndex: 1,
              display: "inline-block", fontFamily: "'Bebas Neue',sans-serif", fontSize: 14, letterSpacing: 2,
              color: "#fff", background: BRAND.pink, textDecoration: "none",
              padding: "11px 32px", borderRadius: 50, whiteSpace: "nowrap",
              boxShadow: `0 4px 16px ${BRAND.pink}44`,
              transition: "transform 0.2s, box-shadow 0.2s",
            }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 24px ${BRAND.pink}55`; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLElement).style.boxShadow = `0 4px 16px ${BRAND.pink}44`; }}
            >{STARTUPS_HEADER.ctaLabel}</a>
          </div>

        </div>
      </div>

    </>),
    ecomap: (<>
      <div style={{ height: 1, background: `linear-gradient(to right,transparent,${BRAND.pink}55,transparent)` }} />

      {/* ── ECOSYSTEM MAP: INVESTORS, INNOVATION & PROGRAMS ──────────────── */}
      <div id="ecomap">
        <Suspense fallback={<div style={{ height: 500, background: t.bg, display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: t.textMuted, letterSpacing: 2 }}>LOADING ECOSYSTEM MAP…</span></div>}>
          <EcosystemMapSection t={t} isDark={isDark} isMobile={isMobile} eyebrow={ECOMAP.eyebrow} title={ECOMAP.title} intro={ECOMAP.intro || undefined} ctaTitle={ECOMAP.ctaTitle || undefined} ctaFallback={ECOMAP.ctaFallback || undefined} />
        </Suspense>
      </div>

    </>),
    unicorns: (<>
      <div style={{ height: 1, background: `linear-gradient(to right,transparent,${BRAND.pink}55,transparent)` }} />
      {/* ── UNICORNS: list from the Unicorns 2026 sheet, linked to Atlas companies ── */}
      <div id="unicorns" style={pdfBreak}>
        <UnicornsSection copy={UNICORNS_HEADER} t={t} isDark={isDark} isMobile={isMobile} isPdf={isPdf} />
      </div>
    </>),
    ngsc: (<>
      <div style={{ height: 1, background: `linear-gradient(to right,transparent,${BRAND.pink}55,transparent)`, margin: isMobile ? "24px 0" : "40px 0" }} />

      {/* ── NGSC FEATURED SECTION ────────────────────────────────────────── */}
      <div style={{ background: `linear-gradient(135deg, transparent, ${BRAND.ngsc}, ${BRAND.ngsc}88, ${BRAND.ngsc}, transparent)`, padding: 2, margin: isMobile ? "0 8px" : "0 20px", borderRadius: 20 }}>
      <div id="ngsc" style={{ background: "#0a0a0a", padding: isMobile ? "28px 16px" : "32px 40px", borderRadius: 18 }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>

          {/* ── Row 1: Header + date inline ── */}
          <div className="stx-reveal" style={{ display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "flex-start" : "center", justifyContent: "space-between", gap: 16, marginBottom: isMobile ? 20 : 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <img src={NGSC.logoUrl} alt="Esports World Cup Foundation" style={{ height: isMobile ? 32 : 40, flexShrink: 0 }} onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: isMobile ? 26 : 36, lineHeight: 1, color: "#fff", margin: 0 }}>{NGSC.title}</h2>
                </div>
                <p style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: isMobile ? 12 : 12, letterSpacing: 2, color: BRAND.ngsc, margin: "2px 0 0", textTransform: "uppercase" }}>{NGSC.dateLine}</p>
              </div>
            </div>
            {!isMobile && (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <a href={NGSC.registerUrl} target="_blank" rel="noopener noreferrer"
                  style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 13, letterSpacing: 2, color: "#0a0a0a", background: BRAND.ngsc, padding: "7px 20px", borderRadius: 50, textDecoration: "none", boxShadow: `0 3px 12px ${BRAND.ngsc}55` }}>
                  {NGSC.registerLabel}
                </a>
                {[
                  { href: "https://newglobalsportconference.com", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg> },
                  { href: "https://www.linkedin.com/company/nextwrldsa/", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg> },
                  { href: "https://www.instagram.com/ngsc_sa", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg> },
                  { href: "https://x.com/ngsc_sa", icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg> },
                  { href: "https://www.youtube.com/channel/UC-OFimRLY7Jxdn_SvAsCzWg", icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg> },
                ].map((s, i) => (
                  <a key={i} href={s.href} target="_blank" rel="noopener noreferrer"
                    style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, borderRadius: "50%", color: `${BRAND.ngsc}`, textDecoration: "none", border: `1px solid ${BRAND.ngsc}33`, transition: "all 0.2s" }}
                    onMouseEnter={e => { e.currentTarget.style.background = `${BRAND.ngsc}22`; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* ── Row 2: Images + About (3 columns) ── */}
          <div className="stx-reveal" style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.2fr 1fr 1.2fr", gap: isMobile ? 16 : 20, marginBottom: isMobile ? 16 : 24 }}>
            {/* Stage photo */}
            <div style={{ borderRadius: 10, overflow: "hidden", border: `1px solid ${BRAND.ngsc}20`, minHeight: isMobile ? 180 : 340 }}>
              <img
                src={NGSC.stageImage}
                alt="Panel discussion at NGSC with global sports and esports leaders on stage in Riyadh"
                style={{ width: "100%", height: "100%", display: "block", objectFit: "cover", objectPosition: "center center" }}
              />
            </div>
            {/* About text */}
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <p style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 3, color: BRAND.ngsc, textTransform: "uppercase", margin: "0 0 8px" }}>{NGSC.aboutLabel}</p>
              <p style={{ fontSize: 12, color: "#c8c8c8", lineHeight: 1.7, margin: "0 0 8px" }}>
                {NGSC.about1}
              </p>
              <p style={{ fontSize: 12, color: "#c8c8c8", lineHeight: 1.7, margin: "0 0 8px" }}>
                {NGSC.about2}
              </p>
              <p style={{ fontSize: 12, color: "#c8c8c8", lineHeight: 1.7, margin: 0 }}>
                NGSC 2025 official theme, <em style={{ color: "#fff" }}>"The Next Game,"</em> reflects the accelerating convergence of competitive gaming and global sports.
              </p>
            </div>
            {/* Crowd photo */}
            <div style={{ borderRadius: 10, overflow: "hidden", border: `1px solid ${BRAND.ngsc}20`, minHeight: isMobile ? 180 : 340 }}>
              <img
                src={NGSC.crowdImage}
                alt="Attendees of NGSC sharing a selfie moment during the esports and sports networking session in Riyadh"
                style={{ width: "100%", height: "100%", display: "block", objectFit: "cover", objectPosition: "center center" }}
              />
            </div>
          </div>

          {/* ── Row 3: Competitive play heading + pillars + program ── */}
          <div className="stx-reveal" style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr 1fr", gap: isMobile ? 16 : 24, padding: "28px 0 0", borderTop: `1px solid ${BRAND.ngsc}18` }}>
            {/* Left: theme heading */}
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <h3 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: isMobile ? 22 : 26, lineHeight: 1.05, color: "#fff", margin: "0 0 12px" }}>
                {NGSC.themeHeading}
              </h3>
              {isMobile && (
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 10 }}>
                  <a href={NGSC.registerUrl} target="_blank" rel="noopener noreferrer"
                    style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 13, letterSpacing: 2, color: "#0a0a0a", background: BRAND.ngsc, padding: "7px 20px", borderRadius: 50, textDecoration: "none" }}>
                    {NGSC.registerLabel}
                  </a>
                  <a href={NGSC.websiteUrl} target="_blank" rel="noopener noreferrer"
                    style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 1.5, color: BRAND.ngsc, border: `1px solid ${BRAND.ngsc}55`, padding: "7px 14px", borderRadius: 50, textDecoration: "none" }}>
                    {NGSC.websiteLabel}
                  </a>
                </div>
              )}
            </div>
            {/* Middle: three pillars */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14, justifyContent: "center" }}>
              {NGSC.pillars.map((text, i) => ({ n: String(i + 1).padStart(2, "0"), text })).map(p => (
                <div key={p.n} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 24, color: BRAND.ngsc, lineHeight: 1, flexShrink: 0 }}>{p.n}</span>
                  <p style={{ fontSize: 12, color: "#c8c8c8", lineHeight: 1.5, margin: 0, fontWeight: 600 }}>{p.text}</p>
                </div>
              ))}
            </div>
            {/* Right: program highlights */}
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <p style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 3, color: BRAND.ngsc, textTransform: "uppercase", margin: "0 0 8px" }}>{NGSC.programLabel}</p>
              <p style={{ fontSize: 12, color: "#c8c8c8", lineHeight: 1.7, margin: 0 }}>
                {NGSC.program}
              </p>
            </div>
          </div>

        </div>
      </div>
      </div>

    </>),
    peakConf: (<>
      {/* ── PEAKCONF PARTNER FEATURE (their one-pager, in the GP Bullhound panel) ── */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: isMobile ? "0 16px" : "0 40px" }}>
        <div className="stx-report gstvcr26-partner">
          {ov?.peakConf && <PeakFeature id="partner-peakconf" light={!isDark || isPdf} content={ov.peakConf as PeakFeatureContent} />}
        </div>
      </div>
    </>),
    gpBullhound: (<>
      {/* ── GP BULLHOUND PARTNER FEATURE (same component and copy as the VC Benchmark report) ── */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: isMobile ? "0 16px" : "0 40px" }}>
        <div className="stx-report gstvcr26-partner">
          {ov?.gpBullhound && <PartnerFeature id="partner-gp-bullhound" content={withAmounts(ov.gpBullhound)} />}
        </div>
      </div>
    </>),
    data: (<>
      <div style={{ height: 1, background: `linear-gradient(to right,transparent,${BRAND.pink}55,transparent)`, margin: isMobile ? "24px 0" : "40px 0" }} />

      {/* ── FACTS & FIGURES: FUNDING + M&A TABS ─────────────────────────── */}
      <div id="dealflow" style={{ background: t.bg, padding: isMobile ? "48px 0" : "88px 0" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: isMobile ? "0 16px" : "0 40px" }}>

          <div className="stx-reveal">
            {sectionLabel(DATA_HEADER.eyebrow)}
            {sectionTitle(DATA_HEADER.title)}
            <p style={{ fontSize: 16, color: t.textMuted, lineHeight: 1.7, maxWidth: "none", marginTop: 16 }}>
              {DATA_HEADER.intro}
            </p>
            {!isPdf && (
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
                <span style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", color: t.textMuted }}>Currency</span>
                <CurrencyToggle value={currency} onChange={setCurrency} t={t} />
              </div>
            )}
          </div>
          {dataInFullError && (
            <p role="status" style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 1, color: BRAND.pink, marginTop: 16 }}>
              Couldn't load the live data for this section. Please refresh the page.
            </p>
          )}

          {/* ════ GROUP 1: OVERVIEW (By Year, By Region, Top Countries, By Sector) ════ */}
          {groupHead("overview", "01 / 03", "Overview", "Funding and M&A by year, region, country and sector.")}
          {groupOpen("overview") && (<div>
          {filterLine(<>
            {filterField("Show", <MeasureToggle value={valueMode} onChange={setValueMode} labels={measureLabels} t={t} />)}
            {filterField("Period", <PeriodToggle value={fundingYear} onChange={setFundingYear} />, "Applies to By Region, By Country and By Sector. By Year always shows every year.")}
            {filterField("Region", <ContinentFilterBar value={fundingRegion} onChange={setFundingRegion} t={t} flush />)}
          </>, undefined, `${measureLabels[valueMode]} · ${periodName(fundingYear)} · ${regionName(fundingRegion)}`)}

          {/* ── Lead chart: Total / Funding / M&A by year, 2022 to Oct 2026, global ── */}
          <div style={{ marginTop: 40 }} className="stx-reveal">
            {chartRow("valueByYear", DATA_HEADER.valueByYear,
              chartTitle(DATA_HEADER.valueByYear, "clamp(26px,3vw,40px)")
            )}
            {chartOpen("valueByYear") && (<>
            <SourceBadge chartId="CHART-02" source="deals (equity, excl. debt) + M&A · GROUP BY year · 1 Jan 2022 – 31 Oct 2026 · global" />
            {(() => {
              const bars = valueYearBars(fundingRegion ? yearRegionFull?.captionContext : summaryFull?.captionContext, valueMode);
              return (<>
                <p style={{ fontSize: isMobile ? 14 : 16, color: t.textMuted, maxWidth: "none", lineHeight: 1.8, marginBottom: 56, minHeight: isMobile ? "3.6em" : "1.8em" }}>
                  {yearOutlook(bars)}
                </p>
                {bars.length ? <YearBarChart data={bars} t={t} isPdf={isPdf} countUnit={valueMode === "funding" ? "rounds" : "deals"} /> : (
                  <div style={{ height: 260, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 4 }} />
                )}
                <p style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 0.5, color: t.textMuted, lineHeight: 1.6, marginTop: 12 }}>
                  {DATA_HEADER.projectionNote}
                </p>
              </>);
            })()}
            </>)}
          </div>

          {/* ════════════════════════════════════════
              FUNDING BREAKDOWNS
          ════════════════════════════════════════ */}
              {/* CHART-06: Regional Share */}
              <div style={{ marginTop: 72 }} className="stx-reveal">
                {fundingHeader(DATA_HEADER.regionalShare, undefined, undefined, "regionalShare")}
                {chartOpen("regionalShare") && (<>
                <SourceBadge chartId="CHART-06" source="dm_test · SUM(Round_Amount_USD) GROUP BY VC_Report_Region" />
                <p style={{ fontSize: 16, color: t.textMuted, maxWidth: "none", lineHeight: 1.8, margin: "16px 0 16px" }}>
                  {regionMode === "funding" || !bd ? (captions?.regionalShare ?? "") : mixCaption("region", regionMode)}
                </p>
                <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2,1fr)" : "repeat(4,1fr)", gap: 2, marginTop: 20 }}>
                  {regionRows.map(r => (
                    <div key={r.region} style={{ background: t.bgCard, padding: "24px 28px", border: `1px solid ${t.border}` }}>
                      <div style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 3, color: t.textMuted, textTransform: "uppercase", marginBottom: 10 }}>{regionLabels[r.region] || r.region}</div>
                      <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 38, color: t.titleColor, lineHeight: 1 }}>{fmt(r.total_m)}</div>
                      <div style={{ fontSize: 12, color: t.textMuted, marginTop: 6, fontFamily: "'CommitMono','DM Mono',monospace" }}>
                        {regionDenom ? pctText(pctOf(r.total_m, regionDenom)) : "—"} global · {r.deals} deals
                      </div>
                    </div>
                  ))}
                </div>
                </>)}
              </div>

              {/* CHART-03: Top Countries */}
              <div style={{ marginTop: 72 }} className="stx-reveal">
                {fundingHeader(DATA_HEADER.topCountries, undefined, undefined, "topCountries")}
                {chartOpen("topCountries") && (<>
                <SourceBadge chartId="CHART-03" source="dm_test · SUM(Round_Amount_USD) GROUP BY Country · VC_Date 2022–Oct 2026" />
                <p style={{ fontSize: 16, color: t.textMuted, maxWidth: "none", lineHeight: 1.8, margin: "16px 0 16px" }}>
                  {countryMode === "funding" || !bd ? (captions?.topCountries ?? "") : mixCaption("country", countryMode)}
                </p>
                {countryRows.length > 0 && (() => {
                  const top = countryRows.slice(0, 10);
                  const maxC = Math.max(1, ...top.map(c => c.total_m));
                  const cols = isMobile ? "28px minmax(0,1fr) auto" : "40px 220px 1fr 150px 90px";
                  return (
                    <div role="table" aria-label="Top countries" style={TBL.wrap}>
                      <div role="row" style={{ ...TBL.head, gridTemplateColumns: cols }}>
                        <span role="columnheader">#</span><span role="columnheader">Country</span>{!isMobile && <span role="columnheader">Share of total</span>}<span role="columnheader" style={{ textAlign: "right" }}>Amount</span>{!isMobile && <span role="columnheader" style={{ textAlign: "right" }}>Deals</span>}
                      </div>
                      {top.map((c, i) => (
                        <div key={c.country} role="row" style={{ ...TBL.row(i), gridTemplateColumns: cols }}>
                          <span role="cell" style={TBL.rank}>{String(i + 1).padStart(2, "0")}</span>
                          <span role="cell" style={{ ...TBL.name, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{flagImg(c.country, 18)}{c.country}</span>
                          {!isMobile && (
                            <div role="cell" style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <div style={{ flex: 1, height: 10, background: t.bgCard, borderRadius: 2 }}>
                                <div style={{ width: `${(c.total_m / maxC) * 100}%`, height: "100%", background: BRAND.pink, borderRadius: 2 }} />
                              </div>
                              <span style={{ ...TBL.mono, minWidth: 44, textAlign: "right" }}>{regionDenom ? pctText(pctOf(c.total_m, regionDenom)) : ""}</span>
                            </div>
                          )}
                          <span role="cell" style={TBL.value}>{fmt(c.total_m)}</span>
                          {!isMobile && <span role="cell" style={{ ...TBL.mono, textAlign: "right" }}>{c.deals}</span>}
                        </div>
                      ))}
                    </div>
                  );
                })()}
                {maNote("M&A counted by the acquired company's region and country.")}
                </>)}
              </div>

              {/* CHART-04: Sector Split */}
              <div style={{ marginTop: 72 }} className="stx-reveal">
                {fundingHeader(DATA_HEADER.sectorSplit, undefined, undefined, "sectorSplit")}
                {chartOpen("sectorSplit") && (<>
                <SourceBadge chartId="CHART-04" source="dm_test · SUM(Round_Amount_USD) GROUP BY Sector → Sub-Sector → Sub-Sub-Sector · VC_Date 2022–Oct 2026" />
                <p style={{ fontSize: 16, color: t.textMuted, maxWidth: "none", lineHeight: 1.8, margin: "16px 0 16px" }}>
                  {sectorMode === "funding" || !bd ? (captions?.sectorSplit ?? "") : mixCaption("sector", sectorMode)}
                </p>
                {bd && sectorMode !== "funding" ? (
                  <Suspense fallback={<div style={{ height: 260, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 6 }} />}>
                    <SectorBubbleChart frameworkLabel={DATA_HEADER.frameworkLink || undefined}
                      data={sectorRows.map(r => ({ sector: r.sector, sub_sector: null, sub_sub_sector: null, total_m: r.total_m, deals: r.deals }))}
                      drill={false}
                      theme={{ bg: t.bgSec, text: t.text, textMuted: t.textMuted, border: t.border, bgCard: t.bgCard, titleColor: t.titleColor }}
                      brandColors={{ pink: BRAND.pink, teal: BRAND.teal, tealBright: BRAND.tealBright, navy: BRAND.navy, lightBlue: BRAND.lightBlue, slate: BRAND.slate }}
                      sectorColors={{ "Activity & Performance": BRAND.athletes, "Fans & Content": BRAND.fans, "Management & Organisation": BRAND.execs }}
                      sectorSecondaryColors={{ "Activity & Performance": BRAND.athletesSec, "Fans & Content": BRAND.fansSec, "Management & Organisation": BRAND.execsSec }}
                      sectorLabels={{ "Activity & Performance": "Athlete Tech", "Fans & Content": "Fan Tech", "Management & Organisation": "Executive Tech" }}
                      isPdf={isPdf}
                      isMobile={isMobile}
                    />
                  </Suspense>
                ) : data?.sectorDrilldown && data.sectorDrilldown.length > 0 ? (
                  <Suspense fallback={<div style={{ height: 460, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 6 }} />}>
                    <SectorBubbleChart frameworkLabel={DATA_HEADER.frameworkLink || undefined}
                      data={data.sectorDrilldown}
                      theme={{ bg: t.bgSec, text: t.text, textMuted: t.textMuted, border: t.border, bgCard: t.bgCard, titleColor: t.titleColor }}
                      brandColors={{ pink: BRAND.pink, teal: BRAND.teal, tealBright: BRAND.tealBright, navy: BRAND.navy, lightBlue: BRAND.lightBlue, slate: BRAND.slate }}
                      sectorColors={{ "Activity & Performance": BRAND.athletes, "Fans & Content": BRAND.fans, "Management & Organisation": BRAND.execs }}
                      sectorSecondaryColors={{ "Activity & Performance": BRAND.athletesSec, "Fans & Content": BRAND.fansSec, "Management & Organisation": BRAND.execsSec }}
                      sectorLabels={{ "Activity & Performance": "Athlete Tech", "Fans & Content": "Fan Tech", "Management & Organisation": "Executive Tech" }}
                      isPdf={isPdf}
                      isMobile={isMobile}
                    />
                  </Suspense>
                ) : (
                  <div style={{ height: 460, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 6 }} />
                )}
                {maNote(DATA_HEADER.maAttribution)}
                </>)}
              </div>

          </div>)}

          {/* ════ GROUP 2: FUNDING BREAKDOWN (Inside the Sectors, Funding Round Sizes, Top Funded Companies) ════ */}
          {groupHead("funding", "02 / 03", "Funding Breakdown", "Equity funding by sector and sub-sector, round size and company.")}
          {groupOpen("funding") && (<div>
          {filterLine(<>
            {filterField("Period", <PeriodToggle value={fbYear} onChange={setFbYear} />)}
            {filterField("Region", <ContinentFilterBar value={fbRegion} onChange={setFbRegion} t={t} flush />)}
          </>, undefined, `${periodName(fbYear)} · ${regionName(fbRegion)}`)}

              {/* Inside the Sectors — live per sector and sub-sector (all of them in the PDF) */}
              <TierGate block="subSectorSnapshot" header={fundingHeader(DATA_HEADER.subSectorSnapshot, undefined, undefined, "subSectorSnapshot")} open={chartOpen("subSectorSnapshot")} t={t} isMobile={isMobile}>
                <SubSectorSnapshotSection
                  period={fbYear}
                  currency={currency}
                  region={fbRegion}
                  header={fundingHeader(DATA_HEADER.subSectorSnapshot, undefined, undefined, "subSectorSnapshot")}
                  open={chartOpen("subSectorSnapshot")}
                  t={t}
                  isMobile={isMobile}
                  isPdf={isPdf}
                />
              </TierGate>

              {/* Deal size bands — Raise / Scout only; follows the funding period and continent filter */}
              <TierGate block="dealSizeBands" header={fundingHeader(DATA_HEADER.dealSizeBands, undefined, undefined, "dealSizeBands")} open={chartOpen("dealSizeBands")} t={t} isMobile={isMobile}>
                <DealSizeBandsSection
                  period={fbYear}
                  currency={currency}
                  region={fbRegion}
                  header={fundingHeader(DATA_HEADER.dealSizeBands, undefined, undefined, "dealSizeBands")}
                  open={chartOpen("dealSizeBands")}
                  caption={DATA_HEADER.dealSizeBandsCaption}
                  t={t}
                  isMobile={isMobile}
                />
              </TierGate>

              {/* CHART-05: Top Funded Companies — one top-20 list; follows the Equity continent filter (all continents in the PDF) */}
              <div style={{ marginTop: 72 }} className="stx-reveal">
                {fundingHeader(DATA_HEADER.topFunded, undefined, undefined, "topFunded")}
                {chartOpen("topFunded") && (<>
                <SourceBadge chartId="CHART-05" source="dm_test · SUM(Round_Amount_USD) GROUP BY Name · top 20" />
                <p style={{ fontSize: 16, color: t.textMuted, maxWidth: "none", lineHeight: 1.8, margin: "16px 0 16px" }}>
                  {captionsFb?.topFunded ?? ""}
                </p>
                {(() => {
                  // The server sends Explore 1 to 10 only (`full` false); 11 to 20 is Raise / Scout.
                  const companies = (dataFb?.topCompanies ?? []).slice(0, topFundedOpen ? undefined : 10);
                  const gated = (dataFb?.full === false || !topFundedOpen) && !isPdf && companies.length >= 10;
                  if (companies.length === 0) {
                    return <div style={{ fontSize: 13, color: t.textMuted, marginTop: 24 }}>No funded companies for this selection.</div>;
                  }
                  const half = gated ? companies.length : Math.ceil(companies.length / 2);
                  const columns = isMobile || gated ? [companies] : [companies.slice(0, half), companies.slice(half)];
                  const cols = isMobile ? "28px minmax(0,1fr) auto" : "40px minmax(0,1fr) 96px";
                  return (
                    <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 16, marginTop: 24, alignItems: "start" }}>
                      {columns.map((col, ci) => (
                        <div key={ci} role="table" aria-label={`Top funded companies ${ci ? "11 to 20" : "1 to 10"}`} style={TBL.wrap}>
                          <div role="row" style={{ ...TBL.head, gridTemplateColumns: cols }}>
                            <span role="columnheader">#</span><span role="columnheader">Company</span><span role="columnheader" style={{ textAlign: "right" }}>Funding</span>
                          </div>
                          {col.map((co, j) => {
                            const rank = (isMobile ? 0 : ci * half) + j + 1;
                            const logoUrl = companyLogoSrc(co.logo_url, co.website);
                            const displayName = co.name.replace(/\s*\(formerly [^)]+\)/, "");
                            const href = websiteHref(co.website);
                            const place = co.city || co.country || "";
                            const flag = flagImg(co.country);
                            const logoEl = tableLogo(logoUrl, displayName);
                            return (
                              <div key={co.name} role="row" style={{ ...TBL.row(j), gridTemplateColumns: cols, breakInside: "avoid", padding: "12px 20px" }}>
                                <span role="cell" style={TBL.rank}>{String(rank).padStart(2, "0")}</span>
                                <div role="cell" style={{ display: "flex", gap: 12, minWidth: 0, alignItems: "center" }}>
                                  <div style={{ flexShrink: 0 }}>{href ? <a href={href} target="_blank" rel="noopener noreferrer">{logoEl}</a> : logoEl}</div>
                                  <div style={{ minWidth: 0, flex: 1 }}>
                                    <div style={{ display: "flex", alignItems: "baseline", gap: 10, minWidth: 0, whiteSpace: "nowrap" }}>
                                      <span style={{ ...TBL.name, overflow: "hidden", textOverflow: "ellipsis", flexShrink: 1, minWidth: 0 }}>{displayName}</span>
                                      {place && <span style={{ ...TBL.mono, color: t.textMuted, flexShrink: 0 }}>{flag}{place}</span>}
                                    </div>
                                    {co.description && <div title={co.description} style={{ fontSize: 14, color: t.textMuted, lineHeight: 1.5, marginTop: 2, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{co.description}</div>}
                                  </div>
                                </div>
                                <span role="cell" style={TBL.value}>{fmt(co.total_m)}</span>
                              </div>
                            );
                          })}
                        </div>
                      ))}
                      {gated && <GateCard block="topFunded11to20" t={t} isMobile={isMobile} compact style={{ marginTop: 0 }} />}
                    </div>
                  );
                })()}
                </>)}
              </div>
          </div>)}

          {/* ════ GROUP 3: M&A (Top Acquisitions) ════ */}
          {groupHead("ma", "03 / 03", "M&A Breakdown", "The largest acquisitions with a disclosed value.")}
          {groupOpen("ma") && (<div>
          {filterLine(<>
            {filterField("Period", <PeriodToggle value={maYear} onChange={setMaYear} />)}
            {filterField("Company bought", <ContinentFilterBar value={maAcquireeRegion} onChange={setMaAcquireeRegion} t={t} flush />)}
            {filterField("Buyer", <ContinentFilterBar value={maAcquirerRegion} onChange={setMaAcquirerRegion} t={t} flush />)}
          </>, undefined, (maAcquireeRegion || maAcquirerRegion ? `${periodName(maYear)} · Bought: ${maAcquireeRegion ? regionName(maAcquireeRegion) : "All"} · Buyer: ${maAcquirerRegion ? regionName(maAcquirerRegion) : "All"}` : `${periodName(maYear)} · All regions`))}
              {/* CHART-09: Top Acquisitions */}
              {(() => {
                const maDeals = (maDealsQuery.data?.topMaDeals || []).slice(0, notableMaOpen ? undefined : 10);
                const cols09 = isMobile ? "1fr auto" : "1.2fr 150px 1fr 150px 60px 96px";
                return (
                  <div style={{ marginTop: 40 }} className="stx-reveal">
                    {maHeader(DATA_HEADER.notableAcquisitions, undefined, "notableAcquisitions")}
                    {chartOpen("notableAcquisitions") && (<>
                    <SourceBadge chartId="CHART-09" source="ma_test_new · WHERE round_amount_usd > 0 · ORDER BY round_amount_usd DESC · date 2022–Oct 2026" />
                    <p style={{ fontSize: 16, color: t.textMuted, maxWidth: "none", lineHeight: 1.8, margin: "16px 0 16px" }}>
                      {captions?.notableAcquisitions ?? ""}
                    </p>
                    <div role="table" aria-label="Top acquisitions" style={{ ...TBL.wrap, marginTop: 24 }}>
                      <div role="row" style={{ ...TBL.head, gridTemplateColumns: cols09 }}>
                        <span role="columnheader">Company bought</span>{!isMobile && <span role="columnheader">Location</span>}{!isMobile && <span role="columnheader">Buyer</span>}{!isMobile && <span role="columnheader">Location</span>}{!isMobile && <span role="columnheader">Year</span>}<span role="columnheader" style={{ textAlign: "right" }}>Value</span>
                      </div>
                      {maDealsQuery.isLoading && (
                        <div style={{ padding: "24px 20px", fontSize: 16, color: t.textMuted, textAlign: "center" }}>Loading…</div>
                      )}
                      {!maDealsQuery.isLoading && maDeals.map((d, i) => {
                        const eeHref = websiteHref(d.acquiree_website);
                        const logoUrl = companyLogoSrc(d.acquiree_logo_url, d.acquiree_website);
                        const eeFlag = flagImg(d.acquiree_country);
                        const erFlag = flagImg(d.acquirer_country);
                        const erHref = websiteHref(d.acquirer_website);
                        const erLogoUrl = companyLogoSrc(d.acquirer_logo_url, d.acquirer_website);
                        return (
                          <div key={i} role="row" style={{ ...TBL.row(i), gridTemplateColumns: cols09 }}>
                            <div role="cell" style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                              <a href={eeHref} target="_blank" rel="noopener noreferrer" style={{ flexShrink: 0, textDecoration: "none" }}>{tableLogo(logoUrl, d.acquiree_name)}</a>
                              <span style={{ ...TBL.name, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: isMobile ? "normal" : "nowrap" }}>
                                {d.acquiree_name}
                                {isMobile && <span style={{ ...TBL.mono, display: "block", color: t.textMuted, fontWeight: 400, marginTop: 4 }}>{eeFlag}{d.acquiree_city || d.acquiree_country} · {d.acquirer_name} · {d.acquisition_year}</span>}
                              </span>
                            </div>
                            {!isMobile && <span role="cell" style={{ ...TBL.mono, color: t.textMuted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{eeFlag}{d.acquiree_city || d.acquiree_country || "—"}</span>}
                            {!isMobile && (
                              <div role="cell" style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                                <a href={erHref} target="_blank" rel="noopener noreferrer" style={{ flexShrink: 0, textDecoration: "none" }}>{tableLogo(erLogoUrl, d.acquirer_name)}</a>
                                <span style={{ fontSize: 16, color: t.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.acquirer_name}</span>
                              </div>
                            )}
                            {!isMobile && <span role="cell" style={{ ...TBL.mono, color: t.textMuted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{erFlag}{d.acquirer_city || d.acquirer_country || "—"}</span>}
                            {!isMobile && <span role="cell" style={{ ...TBL.mono, color: t.textMuted }}>{d.acquisition_year}</span>}
                            <span role="cell" style={TBL.value}>{fmt(d.amount_m ?? 0)}</span>
                          </div>
                        );
                      })}
                      {!maDealsQuery.isLoading && maDeals.length === 0 && (
                        <div style={{ padding: "24px 20px", fontSize: 16, color: t.textMuted, textAlign: "center" }}>No acquisitions found for the selected period.</div>
                      )}
                    </div>
                    {/* The server sends Explore the top 10 only; 11 to 20 is Raise / Scout. */}
                    {(data?.fullMa === false || !notableMaOpen) && !isPdf && maDeals.length >= 10 && <GateCard block="notableMa11to20" t={t} isMobile={isMobile} compact style={{ marginTop: 16 }} />}
                    </>)}
                  </div>
                );
              })()}
          </div>)}

          {/* Atlas CTA Banner , same style as ecosystem map */}
          <div style={{
            marginTop: 88,
            padding: isMobile ? "32px 20px" : "40px 48px",
            background: isDark ? BRAND.night : BRAND.darkTitle,
            display: "flex", flexDirection: isMobile ? "column" : "row",
            alignItems: "center", justifyContent: "center", gap: isMobile ? 16 : 32,
            borderRadius: 12, position: "relative", overflow: "hidden",
          }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, transparent, ${BRAND.pink}, transparent)` }} />
            <div style={{ position: "absolute", inset: 0, background: isDark ? "radial-gradient(ellipse at 25% 50%,transparent 0%,rgba(12,15,26,0.6) 100%)" : "radial-gradient(ellipse at 25% 50%,transparent 0%,rgba(45,59,73,0.5) 100%)" }} />
            <div style={{ position: "absolute", top: "-30%", right: "-5%", width: "clamp(200px,30vw,350px)", height: "clamp(200px,30vw,350px)", borderRadius: "50%", border: "2px solid rgba(237,26,94,0.12)", pointerEvents: "none" }} />
            <div style={{ position: "absolute", top: "-15%", right: "5%", width: "clamp(120px,20vw,220px)", height: "clamp(120px,20vw,220px)", borderRadius: "50%", border: "2px solid rgba(237,26,94,0.2)", pointerEvents: "none" }} />
            <div style={{ position: "absolute", top: 0, left: "30%", width: 1, height: "140%", background: "linear-gradient(to bottom, transparent 10%, rgba(237,26,94,0.1) 50%, transparent 90%)", transform: "rotate(15deg)", transformOrigin: "top center", pointerEvents: "none" }} />
            <div style={{ position: "absolute", inset: 0, opacity: isDark ? 0.06 : 0.08, backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1px)", backgroundSize: "24px 24px", color: "#fff", pointerEvents: "none" }} />
            <img src="/landing/atlas-wordmark-white.svg" alt="SportsTechX Atlas" style={{ width: isMobile ? 120 : 160, opacity: 0.9, position: "relative", zIndex: 1, flexShrink: 0, objectFit: "contain" }} />
            <div style={{ position: "relative", zIndex: 1, textAlign: isMobile ? "center" : "left", flex: isMobile ? "0 1 auto" : "1 1 260px", minWidth: 0, maxWidth: 520 }}>
              <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: isMobile ? 20 : 26, color: "#fff", lineHeight: 1.2, marginBottom: 4 }}>{DATA_HEADER.ctaTitle}</div>
              <div style={{ fontSize: isMobile ? 14 : 16, color: "rgba(255,255,255,0.75)", lineHeight: 1.5 }}>
                {paidAccess
                  ? <>{DATA_HEADER.ctaTextPaid}</>
                  : <>{DATA_HEADER.ctaTextExplore} <ProductMark tier="raise" /> and Atlas <ProductMark tier="scout" />.</>}
              </div>
            </div>
            <a href={paidAccess ? DATA_HEADER.ctaUrl : "/solutions"} target="_blank" rel="noopener noreferrer" onClick={() => trackVCR26("atlas_cta_click", { target: paidAccess ? "analytics" : "solutions" })} style={{
              position: "relative", zIndex: 1,
              display: "inline-block", fontFamily: "'Bebas Neue',sans-serif", fontSize: 14, letterSpacing: 2,
              color: "#fff", background: BRAND.pink, textDecoration: "none",
              padding: "11px 32px", borderRadius: 50, whiteSpace: "nowrap",
              boxShadow: `0 4px 16px ${BRAND.pink}44`,
              transition: "transform 0.2s, box-shadow 0.2s",
            }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 24px ${BRAND.pink}55`; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLElement).style.boxShadow = `0 4px 16px ${BRAND.pink}44`; }}
            >{paidAccess ? DATA_HEADER.ctaLabel : (DATA_HEADER.ctaLabelExplore)}</a>
          </div>

        </div>
      </div>

    </>),
  };
  // A saved order from before a part existed gets that part in its default slot
  // (after the part it follows by default), not tacked on at the end.
  const savedOrder: string[] = Array.isArray(ov?.partOrder) ? ov.partOrder : [];
  const withNewParts = GSTVCR26_PART_ORDER.reduce<string[]>((order, id, i) => {
    if (order.includes(id)) return order;
    const prev = GSTVCR26_PART_ORDER[i - 1];
    const at = prev && order.includes(prev) ? order.indexOf(prev) + 1 : order.length;
    return [...order.slice(0, at), id, ...order.slice(at)];
  }, savedOrder);
  const partOrder = [...new Set(withNewParts)]
    .filter((id) => id in PARTS && !GSTVCR26_HIDDEN_PARTS.includes(id))
    .filter((id) => id !== "gpBullhound");
  partOrder.splice(partOrder.includes("unicorns") ? partOrder.indexOf("unicorns") : partOrder.length, 0, "gpBullhound");

  return (
    <GateMessages.Provider value={GATE_MESSAGES}><LockedBlocks.Provider value={lockedParts}>
    <div ref={reportContainerRef} data-report-root style={{ background: t.bg, color: t.text, fontFamily: "'new-frank','Open Sans',system-ui,sans-serif", overflowX: "clip", minHeight: "100vh", transition: "background 0.35s, color 0.35s" }}>
      {/* ── NAV (shared with every custom report — only the section links differ) ── */}
      <ReportNav ref={navRef}
        items={[{ href: "#dealflow", label: NAV.data }, { href: "#trends", label: NAV.insights }, { href: "#unicorns", label: NAV.unicorns ?? "Unicorns" }, { href: "#ecomap", label: NAV.ecosystem }]}
        activeIndex={activeDot} isDark={isDark} isMobile={isMobile} hidden={authGateActive || isPdf} theme={t}
        pdf={{ slug, label: NAV.downloadPdf }}
        byline
        brandType
        mobileOpen={mobileMenuOpen} onToggleMobile={() => setMobileMenuOpen(o => !o)} onToggleDark={(e) => sweepTheme(e?.currentTarget ?? null, () => setIsDark((d: boolean) => !d))}
        onNavigate={(href, label, mobile) => {
          trackVCR26("nav_click", mobile ? { section: label, mobile: true } : { section: label });
          if (mobile) setMobileMenuOpen(false);
          const target = document.querySelector(href);
          if (target) lenisRef.current?.scrollTo(target as HTMLElement, { offset: -72, duration: 1.6, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
        }}
        onDownload={(mobile) => { trackVCR26("nav_click", mobile ? { section: "pdf_download", mobile: true } : { section: "pdf_download" }); if (mobile) setMobileMenuOpen(false); }}
      />
      {/* ── Back to Top button for trends/explained articles ── */}
      {!isPdf && <button
        onClick={() => {
          trackVCR26("back_to_top");
          const target = document.querySelector("#trends");
          if (target) lenisRef.current?.scrollTo(target as HTMLElement, { offset: -72, duration: 1.0, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
        }}
        style={{
          position: "fixed", bottom: isMobile ? 20 : 32, right: isMobile ? 20 : 32, zIndex: 140,
          background: BRAND.pink, color: "#fff", border: "none", borderRadius: 50,
          padding: isMobile ? "10px 16px" : "10px 20px",
          fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, letterSpacing: 2, textTransform: "uppercase",
          cursor: "pointer", boxShadow: "0 4px 20px rgba(237,26,94,0.4)",
          opacity: showBackToTop ? 1 : 0, pointerEvents: showBackToTop ? "auto" : "none",
          transform: showBackToTop ? "translateY(0)" : "translateY(12px)",
          transition: "opacity 0.3s ease, transform 0.3s ease",
          display: "flex", alignItems: "center", gap: 6,
        }}
      >
        <span style={{ fontSize: 14, lineHeight: 1 }}>↑</span> BACK TO TOP
      </button>}
      {/* ── HERO ────────────────────────────────────────────────────────── */}
      <section id="stx-hero" style={{ minHeight: isPdf ? "auto" : "100vh", height: isPdf ? "auto" : (isMobile ? "100svh" : "100vh"), position: "relative", display: "flex", alignItems: "center", overflow: "hidden", background: `linear-gradient(110deg, ${BRAND.night} 0%, ${BRAND.darkTitle} 55%, #31384C 100%)`, margin: 0, padding: isPdf ? "60px 0" : 0, width: "100%" }}>
        <ParticleCanvas dark />
        {/* Grid dot pattern */}
        <div style={{ position: "absolute", inset: 0, opacity: 0.05, backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1px)", backgroundSize: "32px 32px", color: "#fff", pointerEvents: "none" }} />

        <div ref={heroContentRef} style={{
          position: "relative", zIndex: 2, width: "100%", maxWidth: 1360, margin: "0 auto",
          padding: isMobile ? "0px 20px" : "120px 48px 80px",
          display: "flex", alignItems: "center", gap: isMobile ? 0 : 64,
          flexDirection: isMobile ? "column" : "row", willChange: "transform",
        }}>
          {/* Left , Title (on mobile this is the only thing in the hero) */}
          <div style={{ flex: isMobile ? "none" : "1 1 auto", maxWidth: isMobile ? "100%" : "50%", color: "#fff" }}>
            <h1 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: isMobile ? 64 : "clamp(64px,7vw,96px)", lineHeight: 0.92, margin: 0, fontWeight: 400 }}>
              <span style={{ display: "block" }}>{HERO.titleLine1}</span>
              <span style={{ display: "block", color: BRAND.pink }}>{HERO.titleLine2}</span>
              <span style={{ display: "block" }}>{HERO.titleLine3}</span>
              <span style={{ display: "block" }}>{HERO.titleLine4}{" "}<span style={{ color: BRAND.pink }}>{HERO.titleYear}</span></span>
            </h1>
            {/* Accent bar */}
            <div style={{ width: 48, height: 4, background: BRAND.pink, borderRadius: 1, marginTop: 24 }} />
            <p style={{ fontSize: isMobile ? 19 : 16, lineHeight: isMobile ? 1.5 : 1.6, color: "rgba(255,255,255,0.85)", marginTop: 16, maxWidth: 560 }}>{HERO.intro}</p>
            {/* Logos */}
            <div style={{ display: "flex", alignItems: "center", gap: isMobile ? 10 : 14, flexWrap: "wrap", marginTop: 28, opacity: 0.9 }}>
              <span style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: "rgba(255,255,255,0.6)", letterSpacing: "0.08em", textTransform: "uppercase" }}>{HERO.presentedBy}</span>
              <img src="/landing/atlas-wordmark-white.svg" alt="Atlas" style={{ height: isMobile ? 24 : 30 }} />
              <span className="stx-byline" style={{ fontSize: isMobile ? 13 : 15, color: "rgba(255,255,255,0.75)" }}>by</span>
              <a href="https://sportstechx.com" target="_blank" rel="noopener noreferrer" aria-label="SportsTechX" style={{ display: "inline-flex" }}>
                <img src="/stx_white_horizontal.png" alt="SportsTechX" style={{ height: isMobile ? 26 : 32, width: "auto" }} />
              </a>
            </div>
          </div>

          {/* Right , Summary cards (desktop only , on mobile these are in a separate section below) */}
          {!isMobile && <div style={{ flex: "0 1 580px", display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12, minWidth: 0 }}>
            {summaryCards.map((card) => (
              <SummaryCardView key={card.id} card={card} icon={STAT_ICONS[card.icon](DARK.textMuted)} t={DARK} isDark compact={false} isPdf={isPdf} onOpen={openSummaryTarget} />
            ))}
          </div>}
        </div>

      </section>
      {/* ── Mobile Summary Cards (separate section , horizontal rows) ── */}
      {isMobile && (
        <section style={{ minHeight: "100svh", display: "flex", alignItems: "center", justifyContent: "center", background: BRAND.night, padding: "40px 16px", position: "relative", overflow: "hidden" }}>
          {/* Subtle background pattern */}
          <div style={{ position: "absolute", inset: 0, opacity: isDark ? 0.04 : 0.06, backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1px)", backgroundSize: "32px 32px", color: "#fff", pointerEvents: "none" }} />
          <div style={{ position: "relative", zIndex: 1, width: "100%", minHeight: "calc(100svh - 140px)", display: "flex", flexDirection: "column", gap: 10 }}>
            {summaryCards.map((card) => (
              <SummaryCardView key={card.id} card={card} icon={STAT_ICONS[card.icon](DARK.textMuted)} t={DARK} isDark compact isPdf={isPdf} onOpen={openSummaryTarget} />
            ))}
          </div>
        </section>
      )}
      {/* ── SKEW WRAPPER: velocity-based tilt applied to all content below hero ── */}
      <div ref={skewWrapRef} style={{ willChange: "transform", transformOrigin: "center top", position: "relative", zIndex: 1 }}>

      {/* ── CHART-01: EXECUTIVE SUMMARY STATS ──────────────────────────── */}
      {/* Executive Summary section , commented out
      <div id="facts" style={{ background: t.bgSec, padding: isMobile ? "48px 0" : "88px 0" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: isMobile ? "0 16px" : "0 40px" }}>
          <div className="stx-reveal">
            {sectionLabel("Executive Summary")}
            {sectionTitle(DATA_HEADER.title)}
            <SourceBadge chartId="CHART-01" source="sm_test · dm_test · ma_test_new (COUNT / SUM aggregates)" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3,1fr)", gap: 16, marginTop: 40 }}>
            {isLoading ? Array(6).fill(0).map((_,i) => (
              <div key={i} style={{ background: t.bgCard, height: 156, opacity: 0.35, border: `1px solid ${t.border}`, borderRadius: 14 }} />
            )) : (
              <>
                <StatCard t={t} icon="funding" num="$35.8B" label="Invested in SportsTech 2021–25, with $8.7B deployed in 2025 alone" />
                <StatCard t={t} icon="unicorn" num="46" label="SportsTech unicorns with a combined $210.2B valuation" />
                <StatCard t={t} icon="investors" num="58" label="New investors & initiatives in the sports ecosystem in the last 12 months" />
                <StatCard t={t} icon="globe" num="51%" label="Europe's share of 2025 funding, overtaking North America for the first time ($4.5B vs $4.0B)" />
                <StatCard t={t} icon="trending" num="$43.6M" label="Average deal value in 2025, up from $28.1M in 2024 despite a similar number of rounds (200 vs 194)" />
                <StatCard t={t} icon="ma" num="87%" label="Of all 2025 acquisitions made by SportsTech companies, up from 47% in 2020" />
              </>
            )}
          </div>
        </div>
      </div>
      */}


      {/* ── ABOUT THIS REPORT + REPORT PARTNERS (shared report template, above the first charts) ── */}
      <ReportAbout content={ABOUT} theme={t} isDark={isDark} isMobile={isMobile}
        onAnchor={(href) => { const el = document.querySelector(href); if (el) lenisRef.current?.scrollTo(el as HTMLElement, { offset: -72, duration: 1.4 }); }} />

      {partOrder.map((id) => <React.Fragment key={id}>{PARTS[id]}</React.Fragment>)}

      {/* ── METHODOLOGY (shared report template) ── */}
      <ReportMethodologyNote content={METHODOLOGY} theme={t} isMobile={isMobile} collapsible forceOpen={isPdf} />

      {/* ── CLOSING QUOTE ───────────────────────────────────────────────── */}
      <div id="closing" style={{ background: isDark ? BRAND.darkTitle : BRAND.grey, padding: isMobile ? "48px 0 32px" : "88px 0 40px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: isMobile ? "0 16px" : "0 40px" }}>
          <p style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: "clamp(28px,4vw,52px)", lineHeight: 1.1, maxWidth: "none", margin: 0, color: isDark ? BRAND.white : BRAND.darkTitle }}>
            {(() => {
              /* Last sentence on its own line ("It is the infrastructure of modern sport.") */
              const parts = String(CLOSING.quote).split(/(?<=[.!?])\s+/);
              if (parts.length < 2) return CLOSING.quote;
              return <>{parts.slice(0, -1).join(" ")}<br />{parts[parts.length - 1]}</>;
            })()}
          </p>
        </div>
      </div>

      {/* ── CREDITS + IMPRINT (shared report template), continuing the closing block ── */}
      <ReportCredits content={CREDITS} theme={{ ...t, text: isDark ? BRAND.white : BRAND.darkTitle, textMuted: isDark ? "rgba(255,255,255,0.65)" : t.textMuted }} isMobile={isMobile} background={isDark ? BRAND.darkTitle : BRAND.grey} compactTop />

      {/* ── FOOTER (the exact Atlas landing footer) ─────────────────────── */}
      <div className="lp"><LandingFooter /></div>

      </div>
      <style>{`
        html, body { overflow-x: hidden; }
        .stx-chart-toggle:focus { outline: none; }
        .stx-chart-toggle:focus-visible { outline: 2px solid ${BRAND.pink}; outline-offset: 2px; }
        @keyframes fadeIn { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:none} }
        @keyframes slideInRight { from{transform:translateX(100%)} to{transform:translateX(0)} }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(237,26,94,0.3); border-radius: 3px; }
        .stx-trend-card { transition: border-color 0.3s, transform 0.3s; }
      `}</style>
      {/* ── GSTVCR26 AUTH GATE ─────────────────────────────────────────────── */}
      {isThisReport && !isPdf && (
        <AuthModal
          isOpen={showAuthModal}
          onClose={isAuthenticated ? () => setShowAuthModal(false) : undefined}
          withBlur={true}
        />
      )}
    </div>
    </LockedBlocks.Provider></GateMessages.Provider>
  );
}
