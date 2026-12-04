"use client";

/**
 * GSTVCR26 · Unicorns.
 * List, valuations and every figure: GET /api/reports/gstvcr26/unicorns-list.
 * The server cuts it per the admin's locks: "unicornRank11plus" sends Explore only
 * the top 10 (and their valuation moves), "unicornDetail" withholds Joined / Added /
 * Left, On the cusp and the other valuations, so locked rows are never in the page.
 * Links, logos and equity raised: live from Atlas (GET /api/reports/gstvcr26/unicorns),
 * matched by website. The section renders fully without them; rows just lose their links.
 * Web and PDF share this component; in PDF nothing depends on hover or clicks.
 */
import React, { useMemo, useState } from "react";
import useSWR from "swr";
import { BRAND } from "./brand";
import { useGstvcr26BlockAccess } from "./tier-gate";
import { getCountryFlag } from "./flags";
import { companyLogoSrc } from "./logos";
import { qk } from "@/lib/query-keys";
import { money, trimZero } from "./format";
import { SECTOR_LABEL } from "./sector-labels";
import {
  SECTOR_COLORS, STATUS_LABELS,
  type Mover, type Share, type Unicorn, type UnicornContinent, type UnicornsListPayload, type ValuationMark,
} from "./unicorns-data";
import { billions, pct } from "./unicorns-stats";
import { UnicornsMap } from "./unicorns-map";
import { GateCard } from "./tier-gate";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

type SectionTheme = { bg: string; bgSec: string; bgCard: string; text: string; textMuted: string; border: string; titleColor: string };
type CompanyLink = { domain: string; slug: string | null; logo_url: string | null; total_raised_m: number; rounds: number };

const MONO = "'CommitMono','DM Mono',monospace";
const DISPLAY = "'Bebas Neue',sans-serif";
const UP = BRAND.teal;
const DOWN = BRAND.pink;
const STATUS_COLORS = { private: BRAND.darkTitle, public: BRAND.tealBright, owned: BRAND.lightBlue } as const;
const MODEL_COLORS = { B2C: BRAND.b2c, B2B: BRAND.b2b, B2B2C: BRAND.slate } as const;

export interface UnicornsCopy { eyebrow: string; title: string; intro: string; changesTitle?: string }

const eyebrow = (text: string, color: string = BRAND.teal): React.ReactNode => (
  <div style={{ fontFamily: MONO, fontSize: 12, letterSpacing: 3, color, textTransform: "uppercase", marginBottom: 14 }}>{text}</div>
);
const card = (t: SectionTheme): React.CSSProperties => ({ background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 10, padding: 20, breakInside: "avoid" });
const companyHref = (link: CompanyLink | undefined): string | undefined => (link?.slug ? `/companies/${link.slug}` : undefined);

/** The unicorn payload for this reader (also read by the hero card; SWR shares the request). */
export function useUnicornsList() {
  return useSWR<UnicornsListPayload>(qk.reports.gstvcr26UnicornsList());
}

function useCompanyLinks(list: UnicornsListPayload | undefined): Map<string, CompanyLink> {
  const domains = useMemo(() => {
    if (!list) return "";
    const all = [...list.ranking, ...(list.joined ?? []), ...(list.added ?? []), ...(list.left ?? []), ...(list.cusp ?? []), ...(list.others ?? [])].map((x) => x.domain);
    return [...new Set(all)].sort().join(",");
  }, [list]);
  const { data } = useSWR<{ companies: CompanyLink[] }>(domains ? ["/api/reports/gstvcr26/unicorns", { domains }] : null);
  return useMemo(() => new Map((data?.companies ?? []).map((c) => [c.domain, c])), [data]);
}

function Logo({ name, domain, link, size = 28 }: { name: string; domain: string; link?: CompanyLink; size?: number }) {
  const [failed, setFailed] = useState(false);
  const src = companyLogoSrc(link?.logo_url, `https://${domain}`);
  return (
    <div style={{ width: size, height: size, borderRadius: 6, background: "#fff", border: "1px solid #e5e7eb", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0, fontFamily: MONO, fontSize: 12, color: BRAND.darkTitle }}>
      {/* Favicons from many external hosts; next/image would need each host allow-listed. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && !failed ? <img src={src} alt="" width={size - 8} height={size - 8} onError={() => setFailed(true)} style={{ objectFit: "contain" }} /> : name.slice(0, 2).toUpperCase()}
    </div>
  );
}

function CompanyName({ name, link, t }: { name: string; link?: CompanyLink; t: SectionTheme }) {
  const href = companyHref(link);
  const style: React.CSSProperties = { fontSize: 13, fontWeight: 600, color: t.titleColor, textDecoration: "none" };
  return href ? <a href={href} target="_blank" rel="noopener noreferrer" style={style}>{name} <span style={{ color: BRAND.pink, fontSize: 12 }}>↗</span></a> : <span style={style}>{name}</span>;
}

/** 100%-wide stacked bar with a legend underneath. */
function MixBar<K extends string>({ title, parts, colors, labels, by, t }: {
  title: string; parts: Share<K>[]; colors: Record<K, string>; labels: Record<K, string>; by: "count" | "value"; t: SectionTheme;
}) {
  const total = parts.reduce((s, p) => s + p[by], 0);
  return (
    <div>
      <div style={{ fontFamily: MONO, fontSize: 12, letterSpacing: 2, color: t.textMuted, textTransform: "uppercase", marginBottom: 8 }}>{title}</div>
      <div style={{ display: "flex", height: 14, borderRadius: 3, overflow: "hidden" }}>
        {parts.filter((p) => p[by] > 0).map((p) => <div key={p.key} style={{ width: pct(p[by], total), background: colors[p.key] }} />)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 14px", marginTop: 8 }}>
        {parts.filter((p) => p[by] > 0).map((p) => (
          <span key={p.key} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: t.text }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: colors[p.key] }} />
            {labels[p.key]} <span style={{ fontFamily: MONO, color: t.textMuted }}>{by === "count" ? p.count : billions(p.value)} · {pct(p[by], total)}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function MoversChart({ list, t }: { list: Mover[]; t: SectionTheme }) {
  const max = Math.max(...list.map((m) => Math.abs(m.delta)), 1);
  return (
    <div style={card(t)}>
      {eyebrow("Valuation moves since the 2025 list ($B)")}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {list.map((m) => {
          // Bars fill each half of the axis minus 36px kept for the value label at the outer edge.
          const w = `calc((50% - 36px) * ${(Math.abs(m.delta) / max).toFixed(3)})`;
          const up = m.delta > 0;
          return (
            <div key={m.name} style={{ display: "grid", gridTemplateColumns: "34% 1fr", alignItems: "center", gap: 10 }}>
              <div style={{ fontSize: 12, lineHeight: 1.3, color: t.text, overflowWrap: "anywhere" }} title={`${m.name}: ${billions(m.from)} → ${billions(m.to)}`}>{m.name}</div>
              <div style={{ position: "relative", height: 16 }}>
                <div style={{ position: "absolute", left: "50%", top: -2, bottom: -2, width: 1, background: t.border }} />
                <div style={{ position: "absolute", top: 2, height: 12, borderRadius: 2, background: up ? UP : DOWN, width: w, ...(up ? { left: "50%" } : { right: "50%" }) }} />
                <div style={{ position: "absolute", top: 0, fontFamily: MONO, fontSize: 12, color: up ? UP : DOWN, ...(up ? { right: 0 } : { left: 0 }) }}>{up ? "+" : ""}{trimZero(m.delta.toFixed(1))}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 12, lineHeight: 1.5, color: t.textMuted, marginTop: 12 }}>
        Listed companies are marked to market; private ones move only on a new round or deal. DAZN and Topgolf are left out: their 2025 figures were corrected, not revalued.
      </div>
    </div>
  );
}

type InOutGroup = { title: string; color: string; items: { name: string; domain: string; value: string; short: string; note: string }[] };

const markItems = (rows: ValuationMark[]) =>
  rows.map((x) => ({ name: x.name, domain: x.domain, value: x.display ?? (x.value < 1 ? `$${Math.round(x.value * 1000)}M` : billions(x.value)), short: x.short, note: x.basis }));

/** Joined / added / left, or on the cusp / other valuations (all Raise / Scout): one card, one line per company. */
function InOut({ groups: all, links, t, isMobile }: { groups: InOutGroup[]; links: Map<string, CompanyLink>; t: SectionTheme; isMobile: boolean }) {
  const groups = all.filter((g) => g.items.length > 0);
  return (
    <div style={{ ...card(t), display: "grid", gridTemplateColumns: isMobile ? "minmax(0,1fr)" : `repeat(${groups.length}, minmax(0,1fr))`, gap: isMobile ? 18 : 28 }}>
      {groups.map((g) => (
        <div key={g.title} style={{ minWidth: 0 }}>
          {eyebrow(`${g.title} · ${g.items.length}`, g.color)}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {g.items.map((x) => (
              <div key={x.name} title={x.note} style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                <Logo name={x.name} domain={x.domain} link={links.get(x.domain)} size={20} />
                <div style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  <CompanyName name={x.name} link={links.get(x.domain)} t={t} />
                  <span style={{ fontSize: 12, color: t.textMuted, marginLeft: 6 }}>{x.short}</span>
                </div>
                <span style={{ fontFamily: MONO, fontSize: 12, color: g.color, flexShrink: 0 }}>{x.value}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const LIST_PREVIEW = 10;
type Tab = UnicornContinent | "All";

/** Ranked unicorns for one continent tab: compact rows (overall rank), the basis on hover. */
function UnicornList({ rows, links, t, showAll, isPdf }: { rows: (Unicorn & { rank: number })[]; links: Map<string, CompanyLink>; t: SectionTheme; showAll: boolean; isPdf: boolean }) {
  const list = rows;
  const visible = isPdf || showAll ? list : list.slice(0, LIST_PREVIEW);
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {visible.map((r) => {
        const link = links.get(r.domain);
        const delta = r.val2025 === null ? null : Math.round((r.val2026 - r.val2025) * 10) / 10;
        const deltaText = delta === null ? "NEW" : r.prevCorrected || delta === 0 ? "" : `${delta > 0 ? "+" : ""}${trimZero(delta.toFixed(1))}`;
        const raised = link && link.total_raised_m > 0 ? ` · ${money(link.total_raised_m, "USD")} raised` : "";
        return (
          <div key={r.name} title={`${r.basis}${raised}`} style={{ display: "grid", gridTemplateColumns: "22px 28px 1fr auto 44px", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: `1px solid ${t.border}`, breakInside: "avoid" }}>
            <span style={{ fontFamily: MONO, fontSize: 12, color: t.textMuted }}>{r.rank}</span>
            <Logo name={r.name} domain={r.domain} link={link} />
            <div style={{ minWidth: 0 }}>
              <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}><CompanyName name={r.name} link={link} t={t} /></div>
              <div style={{ fontSize: 12, color: t.textMuted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                <span style={{ display: "inline-block", width: 7, height: 7, borderRadius: "50%", background: SECTOR_COLORS[r.sector], marginRight: 5 }} />
                {getCountryFlag(r.country)} {r.city} · {STATUS_LABELS[r.status]}
              </div>
            </div>
            <a href={r.source} target="_blank" rel="noopener noreferrer" style={{ fontFamily: DISPLAY, fontSize: 20, color: t.titleColor, textDecoration: "none", textAlign: "right" }}>{billions(r.val2026)}</a>
            <span style={{ fontFamily: MONO, fontSize: 12, textAlign: "right", color: delta === null ? BRAND.pink : delta > 0 ? UP : DOWN }}>{deltaText}</span>
          </div>
        );
      })}
    </div>
  );
}

export function UnicornsSection({ copy, t, isDark, isMobile, isPdf }: { copy: UnicornsCopy; t: SectionTheme; isDark: boolean; isMobile: boolean; isPdf: boolean }) {
  const { data: list, error } = useUnicornsList();
  const links = useCompanyLinks(list);
  const [tab, setTab] = useState<Tab>("All");
  const [showAll, setShowAll] = useState(false);
  const [changesOpen, setChangesOpen] = useState(false);
  const detailOpen = useGstvcr26BlockAccess("unicornDetail");
  const rankOpen = useGstvcr26BlockAccess("unicornRank11plus");
  const pick = (next: Tab) => { setTab(next); setShowAll(false); };

  const header = (
    <div className="stx-reveal">
      <p style={{ fontFamily: MONO, fontSize: 12, letterSpacing: 4, color: BRAND.pink, textTransform: "uppercase", marginBottom: 14 }}>{copy.eyebrow}</p>
      <h2 style={{ fontFamily: DISPLAY, fontSize: "clamp(42px,6vw,88px)", lineHeight: 0.92, color: t.titleColor, margin: 0 }}>{copy.title.replace(/\s*\n\s*/g, " ")}</h2>
      <p style={{ fontSize: 16, color: t.textMuted, lineHeight: 1.8, margin: "16px 0 0" }}>{copy.intro}</p>
    </div>
  );
  const wrap = (body: React.ReactNode) => (
    <div style={{ padding: isMobile ? "48px 0" : "88px 0", background: t.bg }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: isMobile ? "0 16px" : "0 40px", display: "flex", flexDirection: "column", gap: 24 }}>
        {header}
        {body}
      </div>
    </div>
  );
  if (!list && error) return wrap(<div style={{ ...card(t), padding: 24, color: t.textMuted, fontSize: 15 }}>The unicorn list could not be loaded. Refresh the page to try again.</div>);
  if (!list) return wrap(<div style={{ ...card(t), height: 420 }} aria-busy="true" />);

  const { summary } = list;
  // Also closed in the admin preview's "View as Explore" (the admin's own data is complete).
  const full = list.full && detailOpen;
  // Top 10 only: the server's cut, or the admin preview's "View as Explore" (the admin's own data is complete).
  const rankCut = list.rankingFull === false || !rankOpen;
  const ranking = rankCut ? list.ranking.slice(0, LIST_PREVIEW) : list.ranking;
  const rankedDomains = new Set(ranking.map((r) => r.domain));
  const movers = rankCut ? list.movers.filter((m) => rankedDomains.has(m.domain)) : list.movers;
  const shown = tab === "All" || isPdf ? ranking : ranking.filter((r) => r.continent === tab);
  const na = summary.byContinent.find((c) => c.key === "North America");
  const sectorLabels = { fans: SECTOR_LABEL.fans, athletes: SECTOR_LABEL.athletes, execs: SECTOR_LABEL.execs };
  const tabs: { key: Tab; count: number }[] = [
    { key: "All", count: summary.count },
    ...summary.byContinent.filter((c) => c.count > 0).map((c) => ({ key: c.key as Tab, count: c.count })),
  ];
  const figures = [
    { value: billions(summary.value), label: `combined valuation of ${summary.count} sports tech unicorns, vs ${billions(list.baseline2025.value)} across ${list.baseline2025.count} in 2025 on a narrower definition` },
    { value: billions(summary.largest.value), label: `largest: ${summary.largest.names.join(" and ")}` },
    { value: na ? pct(na.count, summary.count) : "–", label: `of unicorns are in North America, holding ${na ? pct(na.value, summary.value) : "–"} of the value` },
    { value: String(summary.staleCount), label: `private unicorns still carry a valuation set in ${summary.staleYear} or earlier` },
  ];
  const tabStyle = (active: boolean): React.CSSProperties => ({
    fontFamily: MONO, fontSize: 12, letterSpacing: 0, textTransform: "uppercase", whiteSpace: "nowrap",
    padding: "5px 7px", borderRadius: 14, cursor: "pointer", flexShrink: 0,
    border: `1px solid ${active ? BRAND.pink : t.border}`, background: active ? `${BRAND.pink}12` : "transparent", color: active ? BRAND.pink : t.textMuted,
  });
  const pieces: Share<"fans" | "athletes" | "execs">[] = summary.bySector;

  return wrap(<>
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)", gap: 12 }}>
          {figures.map((f) => (
            <div key={f.label} style={{ ...card(t), padding: "18px 16px" }}>
              <div style={{ fontFamily: DISPLAY, fontSize: isMobile ? 34 : 46, lineHeight: 1, color: BRAND.pink }}>{f.value}</div>
              <div style={{ fontSize: 12, lineHeight: 1.5, color: t.textMuted, marginTop: 8 }}>{f.label}</div>
            </div>
          ))}
        </div>

        {/* Map + ranked list side by side: the list is visible straight away,
            one click on a tab (or a map bubble) filters it, no scrolling jumps. */}
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.35fr 1fr", gap: 16, alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <UnicornsMap continents={summary.byContinent} selected={tab === "All" || isPdf ? null : tab} onSelect={(c) => pick(c ?? "All")} t={t} isDark={isDark} isPdf={isPdf} />
            <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
              {pieces.map((s) => (
                <span key={s.key} style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: MONO, fontSize: 12, letterSpacing: 2, color: t.textMuted, textTransform: "uppercase" }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: SECTOR_COLORS[s.key] }} />{sectorLabels[s.key]}
                  <span style={{ color: SECTOR_COLORS[s.key], background: `${SECTOR_COLORS[s.key]}15`, padding: "1px 7px", borderRadius: 8 }}>{s.count}</span>
                </span>
              ))}
            </div>
          </div>
          <div style={card(t)}>
            {!isPdf && (
              <div role="tablist" aria-label="Filter by region" style={{ display: "flex", gap: 4, flexWrap: isMobile ? "wrap" : "nowrap", marginBottom: 8 }}>
                {tabs.map((x) => (
                  <button key={x.key} type="button" role="tab" aria-selected={tab === x.key} onClick={() => pick(x.key)} style={tabStyle(tab === x.key)}>
                    {x.key === "North America" ? "N. America" : x.key === "South America" ? "S. America" : x.key} {x.count}
                  </button>
                ))}
              </div>
            )}
            <UnicornList rows={shown} links={links} t={t} showAll={showAll} isPdf={isPdf} />
            {!isPdf && rankCut && <GateCard block="unicornRank11plus" t={t} isMobile={isMobile} compact style={{ marginTop: 10 }} />}
            {!isPdf && !rankCut && shown.length > LIST_PREVIEW && (
              <button type="button" onClick={() => setShowAll((v) => !v)} style={{ marginTop: 10, fontFamily: MONO, fontSize: 12, letterSpacing: 1, color: BRAND.pink, background: "none", border: "none", cursor: "pointer", padding: 0 }}>
                {showAll ? "SHOW TOP 10 ▲" : `SHOW ALL ${shown.length} ▼`}
              </button>
            )}
            <div style={{ fontSize: 12, lineHeight: 1.5, color: t.textMuted, marginTop: 10 }}>
              $B: market cap at 14 Oct 2026 if listed, else the last priced round or deal. Hover a row for its basis; names open the Atlas profile. Kalshi and Polymarket are valued as whole companies; both also list markets outside sport.
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.2fr 1fr", gap: 16 }}>
          <MoversChart list={movers} t={t} />
          <div style={{ ...card(t), display: "flex", flexDirection: "column", gap: 20 }}>
            {eyebrow("What the club is made of")}
            <MixBar title="Sector, by count" parts={summary.bySector} colors={SECTOR_COLORS} labels={sectorLabels} by="count" t={t} />
            <MixBar title="Sector, by value" parts={summary.bySector} colors={SECTOR_COLORS} labels={sectorLabels} by="value" t={t} />
            <MixBar title="Business model" parts={summary.byModel} colors={MODEL_COLORS} labels={{ B2C: "B2C", B2B: "B2B", B2B2C: "B2B2C" }} by="count" t={t} />
            <MixBar title="Ownership" parts={summary.byStatus} colors={STATUS_COLORS} labels={STATUS_LABELS} by="count" t={t} />
          </div>
        </div>

        {/* Changes to the list and the next unicorns: one collapsible block, closed by
            default. Raise / Scout get the boxes; Explore opens it onto the gate (the
            server sends Explore no rows for these). */}
        <div style={card(t)}>
          <div
            onClick={(e) => { if (!isPdf && !(e.target as HTMLElement).closest("button")) setChangesOpen((v) => !v); }}
            style={{ display: "flex", alignItems: "center", gap: 16, cursor: isPdf ? "default" : "pointer" }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <h3 style={{ fontFamily: DISPLAY, fontSize: "clamp(26px,3vw,40px)", lineHeight: 1, color: t.titleColor, margin: 0 }}>{copy.changesTitle || "Who joined, who left and who is next"}</h3>
              <p style={{ fontSize: 14, lineHeight: 1.6, color: t.textMuted, margin: "8px 0 0" }}>
                {full
                  ? `${list.joined?.length ?? 0} joined, ${list.added?.length ?? 0} added to coverage, ${list.left?.length ?? 0} left, ${list.cusp?.length ?? 0} on the cusp of $1B and ${list.others?.length ?? 0} other valuations.`
                  : "Joined, added to coverage, left the list, on the cusp of $1B and other valuations."}
              </p>
            </div>
            {!isPdf && (
              <button type="button" aria-expanded={changesOpen} aria-label={`${changesOpen ? "Close" : "Open"} list changes`} onClick={() => setChangesOpen((v) => !v)}
                style={{ flexShrink: 0, width: 40, height: 40, display: "inline-flex", alignItems: "center", justifyContent: "center", background: changesOpen ? "transparent" : t.bgCard, border: `1px solid ${t.border}`, borderRadius: "50%", padding: 0, cursor: "pointer", color: t.text }}>
                <ChevronDownIcon aria-hidden="true" strokeWidth={1.5} style={{ width: 24, height: 24, transform: changesOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
              </button>
            )}
          </div>
          {(changesOpen || isPdf) && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 20 }}>
              {full && list.joined && list.added && list.left ? (<>
                <InOut t={t} isMobile={isMobile} links={links} groups={[
                  { title: "Joined", color: UP, items: list.joined.map((x) => ({ name: x.name, domain: x.domain, value: billions(x.val2026), short: x.short ?? "", note: x.basis })) },
                  { title: "Added to coverage", color: BRAND.teal, items: list.added.map((x) => ({ name: x.name, domain: x.domain, value: billions(x.val2026), short: x.short ?? "", note: x.basis })) },
                  { title: "Left the list", color: DOWN, items: list.left.map((x) => ({ name: x.name, domain: x.domain, value: billions(x.val2025), short: x.short, note: x.reason })) },
                ]} />
                <InOut t={t} isMobile={isMobile} links={links} groups={[
                  { title: "On the cusp, $800M to $1B", color: BRAND.slate, items: markItems(list.cusp ?? []) },
                  { title: "Other valuations", color: BRAND.slate, items: markItems(list.others ?? []) },
                ]} />
              </>) : (
                <GateCard block="unicornDetail" t={t} isMobile={isMobile} rows={5} style={{ marginTop: 0 }} />
              )}
            </div>
          )}
        </div>
  </>);
}
