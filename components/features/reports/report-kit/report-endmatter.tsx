'use client';

/**
 * Shared report template blocks: About This Report (with partner logos),
 * Methodology note and Credits + Imprint. Every web report uses the same
 * structure (first seen in the Football Tech & Business Report 2026):
 *   About      → above the first charts
 *   Methodology, Credits + Imprint → at the very end, before the site footer
 * Copy comes from each report's content; only the look lives here.
 * Brand v1.9: CommitMono labels (12px), body 16px, Red accent, tokens via `theme`.
 */
import React from 'react';

export interface EndmatterTheme {
	bg: string;
	bgSec: string;
	text: string;
	textMuted: string;
	border: string;
	titleColor: string;
}

const MONO = "'CommitMono','DM Mono',monospace";
const DISPLAY = "'Bebas Neue',sans-serif";
const RED = '#ED1A5E';

const label = (text: string, color: string): React.ReactNode => (
	<div style={{ fontFamily: MONO, fontSize: 12, letterSpacing: '0.2em', color, textTransform: 'uppercase' }}>{text}</div>
);

const wrap = (isMobile: boolean, children: React.ReactNode, maxWidth = 1280) => (
	<div style={{ maxWidth, margin: '0 auto', padding: isMobile ? '0 16px' : '0 40px' }}>{children}</div>
);

// ── About This Report ───────────────────────────────────────────────────────

export interface ReportPartner {
	name: string;
	/** In-page anchor (#partner-…) or external URL. */
	href: string;
	/** Logo artwork; shown black in light mode, white in dark mode so partners read equally. */
	src: string;
	/** Optional size tweak inside the shared logo box (1 = fill). */
	scale?: number;
}

export interface AboutContent {
	label: string;
	/** Paragraphs; the last one renders bold when there is more than one. */
	paragraphs: string[];
	partnersLabel?: string;
	partners?: ReportPartner[];
}

export function ReportAbout({ content, theme: t, isDark, isMobile, onAnchor, id = 'about' }: {
	content: AboutContent;
	theme: EndmatterTheme;
	isDark: boolean;
	isMobile: boolean;
	/** Smooth-scroll handler for in-page partner anchors. */
	onAnchor?: (href: string) => void;
	id?: string;
}) {
	const paras = (content.paragraphs ?? []).filter(Boolean);
	if (paras.length === 0) return null;
	const partners = content.partners ?? [];
	return (
		<div id={id} style={{ background: t.bg, padding: isMobile ? '48px 0 0' : '88px 0 0' }}>
			{wrap(isMobile, <>
				<div className="stx-reveal" style={{ maxWidth: 900 }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
						<span aria-hidden style={{ width: 36, height: 4, background: RED, borderRadius: 2 }} />
						{label(content.label, RED)}
					</div>
					{paras.map((p, i) => (
						<p key={i} style={{ fontSize: 16, color: t.text, lineHeight: 1.8, margin: i === 0 ? '24px 0 0' : '16px 0 0', fontWeight: i === paras.length - 1 && paras.length > 1 ? 700 : 400 }}>{p}</p>
					))}
				</div>
				{partners.length > 0 && (
					<div className="stx-reveal" style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 18 : 28, flexWrap: 'wrap', marginTop: 40, paddingTop: 24, borderTop: `1px solid ${t.border}` }}>
						{label(content.partnersLabel ?? 'Report Partners', t.textMuted)}
						{partners.map((pt, i) => (
							<React.Fragment key={pt.name}>
								{i > 0 && <span aria-hidden style={{ color: t.textMuted }}>·</span>}
								<a
									href={pt.href}
									aria-label={`${pt.name}, report partner`}
									target={pt.href.startsWith('#') ? undefined : '_blank'}
									rel={pt.href.startsWith('#') ? undefined : 'noopener noreferrer'}
									onClick={(e) => { if (pt.href.startsWith('#') && onAnchor) { e.preventDefault(); onAnchor(pt.href); } }}
									style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: isMobile ? 120 : 150, height: isMobile ? 22 : 26 }}
								>
									<img src={pt.src} alt={pt.name} style={{ maxWidth: `${(pt.scale ?? 1) * 100}%`, maxHeight: `${(pt.scale ?? 1) * 100}%`, width: 'auto', height: 'auto', objectFit: 'contain', filter: isDark ? 'brightness(0) invert(1)' : 'brightness(0)' }} />
								</a>
							</React.Fragment>
						))}
					</div>
				)}
			</>)}
		</div>
	);
}

// ── Methodology note ────────────────────────────────────────────────────────

export interface MethodologyContent {
	heading: string;
	intro: string;
	/** When set, shown as a bulleted list in place of `intro`. */
	points?: string[];
	/** Definition boxes shown side by side (e.g. Funding / M&A, Football Only / Football Also). */
	categories?: { name: string; description: string; examples?: string; color?: string }[];
	examplesPrefix?: string;
	fullHref?: string;
	fullLink?: string;
}

export function ReportMethodologyNote({ content, theme: t, isMobile, id = 'methodology', collapsible = false, forceOpen = false }: {
	content: MethodologyContent;
	theme: EndmatterTheme;
	isMobile: boolean;
	id?: string;
	/** Heading row toggles the body; closed by default. */
	collapsible?: boolean;
	/** Always open (PDF export). */
	forceOpen?: boolean;
}) {
	const [openState, setOpen] = React.useState(false);
	if (!content?.intro && !content?.points?.length) return null;
	const cats = content.categories ?? [];
	const open = !collapsible || forceOpen || openState;
	const bodyId = `${id}-body`;
	return (
		<div id={id} style={{ background: t.bg, padding: isMobile ? '48px 0' : '72px 0' }}>
			{wrap(isMobile, (
				<div style={{ border: `1px solid ${t.border}`, borderRadius: 8, padding: isMobile ? '24px 20px' : '32px 36px' }}>
					{collapsible && !forceOpen ? (
						<button type="button" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen((o) => !o)}
							style={{ display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between', gap: 16, background: 'none', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left' }}>
							{label(content.heading, RED)}
							<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={t.textMuted} strokeWidth="1.5" aria-hidden="true" style={{ flexShrink: 0, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
								<path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
							</svg>
						</button>
					) : label(content.heading, RED)}
					{open && (<div id={bodyId}>
					{content.points?.length ? (
						<ul style={{ margin: '16px 0 0', paddingLeft: 20, display: 'grid', gap: 10, listStyle: 'disc' }}>
							{content.points.map((pt) => (
								<li key={pt} style={{ fontSize: 16, lineHeight: 1.7, color: t.textMuted, display: 'list-item', paddingLeft: 4 }}>{pt}</li>
							))}
						</ul>
					) : (
						<p style={{ fontSize: 16, lineHeight: 1.8, color: t.textMuted, margin: '14px 0 0' }}>{content.intro}</p>
					)}
					{cats.length > 0 && (
						<div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : `repeat(${Math.min(cats.length, 3)}, 1fr)`, gap: isMobile ? 20 : 32, marginTop: 24 }}>
							{cats.map((c) => (
								<div key={c.name} style={{ borderLeft: `3px solid ${c.color ?? RED}`, paddingLeft: 16 }}>
									<div style={{ fontFamily: DISPLAY, fontSize: 24, lineHeight: 1, color: t.titleColor }}>{c.name}</div>
									<p style={{ fontSize: 16, lineHeight: 1.7, color: t.textMuted, margin: '8px 0 0' }}>{c.description}</p>
									{c.examples && <div style={{ fontFamily: MONO, fontSize: 12, color: t.textMuted, marginTop: 6 }}>{content.examplesPrefix ?? 'e.g. '}{c.examples}</div>}
								</div>
							))}
						</div>
					)}
					{content.fullHref && (
						<a href={content.fullHref} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', marginTop: 24, fontFamily: MONO, fontSize: 12, letterSpacing: '0.2em', color: RED, textDecoration: 'none', textTransform: 'uppercase', borderBottom: `1px solid ${RED}55`, paddingBottom: 2 }}>
							{content.fullLink ?? 'Full methodology ↗'}
						</a>
					)}
					</div>)}
				</div>
			))}
		</div>
	);
}

// ── Credits + Imprint ───────────────────────────────────────────────────────

export interface CreditsContent {
	thanks?: string;
	imprintHeading?: string;
	imprint: {
		publisher: string;
		contact: string;
		website: string;
		legalNotice: { href: string; label: string };
		copyright: string;
	};
}

export function ReportCredits({ content, theme: t, isMobile, id = 'credits', background, compactTop = false }: {
	content: CreditsContent;
	theme: EndmatterTheme;
	isMobile: boolean;
	id?: string;
	/** Defaults to theme.bgSec; pass a block's colour to continue it (e.g. a closing quote). */
	background?: string;
	/** Drop the top padding when continuing the block above. */
	compactTop?: boolean;
}) {
	const im = content.imprint;
	const site = String(im.website).replace(/^https?:\/\//, '');
	const link = { color: t.textMuted };
	return (
		<div id={id} style={{ background: background ?? t.bgSec, padding: isMobile ? `${compactTop ? 0 : 40}px 0 40px` : `${compactTop ? 0 : 56}px 0 56px` }}>
			{wrap(isMobile, <>
				{content.thanks && <p style={{ fontSize: 16, lineHeight: 1.8, color: t.text, margin: '0 0 24px', maxWidth: 900 }}>{content.thanks}</p>}
				{label(content.imprintHeading ?? 'Imprint', t.textMuted)}
				<p style={{ fontSize: 14, lineHeight: 1.8, color: t.textMuted, margin: '10px 0 0' }}>
					Published by {im.publisher} · <a href={`mailto:${im.contact}`} style={link}>{im.contact}</a>
					{' · '}<a href={`https://${site}`} target="_blank" rel="noopener noreferrer" style={link}>{site}</a>
					{' · '}<a href={im.legalNotice.href} target="_blank" rel="noopener noreferrer" style={link}>{im.legalNotice.label}</a>
				</p>
				<p style={{ fontSize: 14, lineHeight: 1.8, color: t.textMuted, margin: '2px 0 0' }}>{im.copyright}</p>
			</>)}
		</div>
	);
}
