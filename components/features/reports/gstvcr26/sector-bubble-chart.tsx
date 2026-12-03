// @ts-nocheck
/* eslint-disable */
'use client';

import { useState, useRef, useEffect } from 'react';
import { money, trimZero } from './format';

interface SectorNode {
  sector: string;
  sub_sector: string | null;
  sub_sub_sector: string | null;
  total_m: number;
  deals: number;
}

interface SubSubItem {
  label: string;
  value: number;
  deals: number;
}

interface SubItem {
  label: string;
  value: number;
  deals: number;
  subSubs: SubSubItem[];
}

interface SectorItem {
  label: string;
  value: number;
  deals: number;
  subs: SubItem[];
}

const LEVEL_COLORS = {
  0: '#ED1A5E',
  1: '#6A9DA9',
  2: '#BED0E3',
};

/** One decimal for every amount (see ./format). */
const fmt = money;

function buildHierarchy(data: SectorNode[]): SectorItem[] {
  const map = new Map<string, { value: number; deals: number; subs: Map<string, { value: number; deals: number; subSubs: Map<string, { value: number; deals: number }> }> }>();

  for (const row of data) {
    if (!map.has(row.sector)) map.set(row.sector, { value: 0, deals: 0, subs: new Map() });
    const sec = map.get(row.sector)!;
    sec.value += row.total_m;
    sec.deals += row.deals;

    const subKey = row.sub_sector || 'Other';
    if (!sec.subs.has(subKey)) sec.subs.set(subKey, { value: 0, deals: 0, subSubs: new Map() });
    const sub = sec.subs.get(subKey)!;
    sub.value += row.total_m;
    sub.deals += row.deals;

    const ssKey = row.sub_sub_sector || 'Other';
    if (!sub.subSubs.has(ssKey)) sub.subSubs.set(ssKey, { value: 0, deals: 0 });
    const ss = sub.subSubs.get(ssKey)!;
    ss.value += row.total_m;
    ss.deals += row.deals;
  }

  const result: SectorItem[] = [];
  map.forEach((sec, label) => {
    const subs: SubItem[] = [];
    sec.subs.forEach((sub, subLabel) => {
      const subSubs: SubSubItem[] = [];
      sub.subSubs.forEach((ss, ssLabel) => {
        subSubs.push({ label: ssLabel, value: ss.value, deals: ss.deals });
      });
      subs.push({ label: subLabel, value: sub.value, deals: sub.deals, subSubs: subSubs.sort((a, b) => b.value - a.value) });
    });
    result.push({ label, value: sec.value, deals: sec.deals, subs: subs.sort((a, b) => b.value - a.value) });
  });

  return result.sort((a, b) => b.value - a.value);
}

interface AnimBarProps {
  pct: number;
  color: string;
  trackColor: string;
  height?: number;
  delay?: number;
  isPdf?: boolean;
}

function AnimBar({ pct, color, trackColor, height = 3, delay = 0, isPdf = false }: AnimBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [go, setGo] = useState(isPdf);
  useEffect(() => {
    if (isPdf) return;
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setGo(true); }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [isPdf]);
  return (
    <div ref={ref} style={{ width: '100%', height, background: trackColor, borderRadius: 2, overflow: 'hidden', marginTop: 6 }}>
      <div style={{
        height: '100%',
        width: go ? `${pct}%` : '0%',
        background: color,
        borderRadius: 2,
        transition: isPdf ? 'none' : `width 0.85s cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
      }} />
    </div>
  );
}

interface CollapsibleProps {
  open: boolean;
  children: React.ReactNode;
}

function Collapsible({ open, children }: CollapsibleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (!ref.current) return;
    if (open) {
      setHeight(ref.current.scrollHeight);
      const id = setTimeout(() => setHeight(99999), 600);
      return () => clearTimeout(id);
    } else {
      setHeight(ref.current.scrollHeight);
      requestAnimationFrame(() => setHeight(0));
    }
  }, [open]);

  return (
    <div style={{
      overflow: 'hidden',
      height: open && height === 99999 ? 'auto' : height,
      transition: 'height 0.4s cubic-bezier(0.16,1,0.3,1)',
    }}>
      <div ref={ref}>{children}</div>
    </div>
  );
}

interface Props {
  data: SectorNode[];
  theme: { bg: string; text: string; textMuted: string; border: string; bgCard: string; titleColor: string };
  brandColors: { pink: string; teal: string; tealBright: string; navy: string; lightBlue: string; slate: string };
  sectorColors?: Record<string, string>;
  sectorSecondaryColors?: Record<string, string>;
  sectorLabels?: Record<string, string>;
  formatValue?: (v: number) => string;
  dealLabel?: string;
  isPdf?: boolean;
  /** false: sector rows only (Total and M&A views have no sub-sector data). */
  drill?: boolean;
  isMobile?: boolean;
}

export default function SectorDrilldownChart({ data, theme, brandColors, sectorColors, sectorSecondaryColors, sectorLabels, formatValue, dealLabel, isPdf = false, drill = true, isMobile = false, frameworkLabel = 'Understand the Framework →' }: Props & { frameworkLabel?: string }) {
  const fmtVal = formatValue ?? fmt;
  const secLabel = dealLabel ?? 'deals';
  const hierarchy = buildHierarchy(data);
  const totalSector = Math.max(hierarchy.reduce((sum, s) => sum + s.value, 0), 1);
  const getSectorColor = (label: string) => sectorColors?.[label] || LEVEL_COLORS[0];
  const getSectorSecColor = (label: string) => sectorSecondaryColors?.[label] || LEVEL_COLORS[1];
  const getSectorLabel = (label: string) => sectorLabels?.[label] || label;

  const [openSectors, setOpenSectors] = useState<Set<string>>(new Set());
  const [openSubs, setOpenSubs] = useState<Set<string>>(new Set());

  const toggleSector = (label: string) => {
    setOpenSectors(prev => {
      const next = new Set(prev);
      if (next.has(label)) { next.delete(label); } else { next.add(label); }
      return next;
    });
  };

  const toggleSub = (key: string) => {
    setOpenSubs(prev => {
      const next = new Set(prev);
      if (next.has(key)) { next.delete(key); } else { next.add(key); }
      return next;
    });
  };

  const caret = (open: boolean, color: string) => (
    <span aria-hidden style={{
      fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color,
      display: 'inline-block', width: 14, transition: 'transform 0.25s',
      transform: open ? 'rotate(90deg)' : 'rotate(0deg)',
    }}>▶</span>
  );
  const pctOf = (v: number) => trimZero(`${((v / totalSector) * 100).toFixed(1)}%`);
  const numbers = (v: number, deals: number, color: string, size: number) => (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, flexShrink: 0 }}>
      {!isMobile && <span style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: 12, color: theme.textMuted }}>{deals} {secLabel} · {pctOf(v)}</span>}
      <span style={{ fontFamily: "'CommitMono','DM Mono',monospace", fontSize: size, color, fontWeight: 700, minWidth: isMobile ? 0 : 72, textAlign: 'right' }}>{fmtVal(v)}</span>
    </div>
  );

  /* One box per sector. Sub-sectors and sub-sub-sectors open inside the same box,
     as indented rows without their own borders. `drill={false}` shows sectors only. */
  return (
    <div style={{ width: '100%', display: 'grid', gap: 10 }}>
      {hierarchy.map((sector, si) => {
        const canOpen = drill && sector.subs.some(sub => sub.label !== 'Other' || sub.subSubs.length > 1);
        const isOpen = canOpen && openSectors.has(sector.label);
        const secColor = getSectorColor(sector.label);
        const subColor = getSectorSecColor(sector.label);
        return (
          <div key={sector.label} style={{ border: `1px solid ${isOpen ? secColor + '55' : theme.border}`, borderRadius: 6, transition: 'border-color 0.2s' }}>
            <div
              role={canOpen ? 'button' : undefined}
              tabIndex={canOpen ? 0 : undefined}
              aria-expanded={canOpen ? isOpen : undefined}
              onClick={() => canOpen && toggleSector(sector.label)}
              onKeyDown={(e) => { if (canOpen && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggleSector(sector.label); } }}
              style={{ padding: isMobile ? '14px 14px' : '16px 20px', cursor: canOpen ? 'pointer' : 'default', userSelect: 'none' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  {canOpen && caret(isOpen, isOpen ? secColor : theme.textMuted)}
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: secColor, flexShrink: 0 }} />
                  <span style={{ fontSize: 16, fontWeight: 600, color: theme.titleColor }}>{getSectorLabel(sector.label)}</span>
                </div>
                {numbers(sector.value, sector.deals, secColor, 14)}
              </div>
              <AnimBar pct={(sector.value / totalSector) * 100} color={secColor} trackColor={theme.border} height={6} delay={si * 60} isPdf={isPdf} />
            </div>

            {canOpen && (
              <Collapsible open={isOpen}>
                <div style={{ padding: isMobile ? '0 14px 12px 20px' : '0 20px 14px 44px', display: 'grid', gap: 2 }}>
                  {sector.subs.map((sub, subi) => {
                    const subKey = `${sector.label}::${sub.label}`;
                    const subCanOpen = sub.subSubs.length > 0 && !(sub.subSubs.length === 1 && sub.subSubs[0].label === 'Other');
                    const isSubOpen = subCanOpen && openSubs.has(subKey);
                    return (
                      <div key={sub.label}>
                        <div
                          role={subCanOpen ? 'button' : undefined}
                          tabIndex={subCanOpen ? 0 : undefined}
                          aria-expanded={subCanOpen ? isSubOpen : undefined}
                          onClick={(e) => { e.stopPropagation(); if (subCanOpen) toggleSub(subKey); }}
                          onKeyDown={(e) => { if (subCanOpen && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggleSub(subKey); } }}
                          style={{ padding: '8px 0', cursor: subCanOpen ? 'pointer' : 'default', userSelect: 'none' }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                              {subCanOpen ? caret(isSubOpen, isSubOpen ? subColor : theme.textMuted) : <span style={{ width: 14 }} />}
                              <span style={{ fontSize: 16, color: theme.text }}>{sub.label}</span>
                            </div>
                            {numbers(sub.value, sub.deals, theme.text, 12)}
                          </div>
                          <div style={{ paddingLeft: 22 }}>
                            <AnimBar pct={(sub.value / totalSector) * 100} color={subColor} trackColor={theme.border} height={3} delay={subi * 45} isPdf={isPdf} />
                          </div>
                        </div>
                        {subCanOpen && (
                          <Collapsible open={isSubOpen}>
                            <div style={{ paddingLeft: isMobile ? 22 : 22, paddingBottom: 6, display: 'grid', gap: 2 }}>
                              {sub.subSubs.map((ss, ssi) => (
                                <div key={ss.label} style={{ padding: '6px 0' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                                    <span style={{ fontSize: 14, color: theme.textMuted, paddingLeft: isMobile ? 0 : 22 }}>{ss.label}</span>
                                    {numbers(ss.value, ss.deals, theme.textMuted, 12)}
                                  </div>
                                  <div style={{ paddingLeft: 22 }}>
                                    <AnimBar pct={(ss.value / totalSector) * 100} color={`${subColor}99`} trackColor={theme.border} height={2} delay={ssi * 30} isPdf={isPdf} />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </Collapsible>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Collapsible>
            )}
          </div>
        );
      })}

      <div style={{ marginTop: 14, fontSize: 12, color: theme.textMuted, display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        <a href="https://www.atlas.sportstechx.com/framework" target="_blank" rel="noopener noreferrer" style={{ color: brandColors.pink, textDecoration: "none" }}>{frameworkLabel}</a>
      </div>
    </div>
  );
}
