import type React from 'react';

/**
 * What each solution includes: the one source for the in-app Solutions page
 * (/solutions) and the landing page's Pricing section (Solutions page and
 * table, 30 Nov 2026, sections 2 and 3). Edit here and both update.
 *
 * Cells: `true` is full access (a tick), `false` not included (a dash), and a
 * string is a short grey word for partial access ("Limited", "Free sections").
 * A row that isn't part of a solution is a dash too (5.7: no N/A); the group
 * headings say whose tools they are. Rows marked `plain`
 * (price, credits) show their words in the normal text colour. Prices and
 * credits are not here: they come from the plan rows (lib/plan-prices.ts).
 *
 * This is copy, not access control: what a tier can open is still decided by
 * the API's entitlement matrix (`GET /api/features`) and the tier gates.
 */

export type SolutionKey = 'explore' | 'raise' | 'scout';
export const SOLUTION_ORDER: SolutionKey[] = ['explore', 'raise', 'scout'];
export const SOLUTION_NAME: Record<SolutionKey, string> = { explore: 'Explore', raise: 'Raise', scout: 'Scout' };

export type SolutionCell = boolean | string;
export interface SolutionRow {
	label: string;
	cells: Record<SolutionKey, SolutionCell>;
	/** Price and credits: words in the normal text colour, not grey. */
	plain?: boolean;
}
export interface SolutionGroup {
	/** Heading row; the first group (price and credits) has none. */
	heading?: string;
	rows: SolutionRow[];
}

const row = (label: string, explore: SolutionCell, raise: SolutionCell, scout: SolutionCell): SolutionRow =>
	({ label, cells: { explore, raise, scout } });

export const SOLUTIONS_TABLE: SolutionGroup[] = [
	{ heading: 'Data', rows: [
		row('Companies', 'Limited', true, true),
		row('Investors', 'Limited', true, true),
		row('Funding rounds', false, true, true),
		row('M&A', false, true, true),
		row('Programs', 'Limited', true, true),
		row('Events', true, true, true),
	] },
	{ heading: 'Research', rows: [
		row('Reports', 'Free sections', true, true),
		row('VC Benchmark 2026', 'Free sections', true, true),
		row('Analytics', 'Overview only', true, true),
		row('Monthly Roundup', true, true, true),
		row('Newsletter archive', true, true, true),
		row('SportsTechX framework', true, true, true),
	] },
	{ heading: 'Tools', rows: [
		row('Ask Atlas (uses credits)', true, true, true),
		row('CSV export (uses credits)', false, true, true),
		row('Watchlists', true, true, true),
		row('Preferences', true, true, true),
		// Raise is recommended investors, Scout recommended companies (one switch on Investors / Companies).
		row('Recommendations', false, true, true),
	] },
	{ heading: 'Fundraising', rows: [
		row('Deck analysis', false, true, false),
		row('Investor Watchlist', false, true, false),
		row('List your raise as a Verified Raise', false, true, false),
		row('Fundraising Guide', false, true, false),
		row('Quarterly strategy session', false, true, false),
	] },
	{ heading: 'Deal Flow', rows: [
		row('Verified and Featured Raises', false, false, true),
		row('Request introduction', false, false, true),
		row('Deck Screener', false, false, 'Coming soon'),
		row('From Boardroom', false, false, 'Boardroom members'),
	] },
];

/** Book a demo with the SportsTechX team (Scout card, landing page). */
export const BOOK_DEMO_URL = 'https://cal.com/khyati/sportstechx';
/** Explore's button for a signed-out visitor, in the app and on the landing page. */
export const EXPLORE_SIGNUP_CTA = 'Sign up for free';

/**
 * Card text per solution, the same in the app and on the landing page (section 4). `extra` is the
 * line under the button: Raise's guarantee, Scout's demo link.
 */
export const SOLUTION_COPY: Record<SolutionKey, { audience: string; description: string; points: string[]; extra?: { label: string; href?: string } }> = {
	explore: {
		audience: 'For everyone',
		description: 'Free access to SportsTechX research and a first look at the sports tech market.',
		points: [
			'Free sections of 30+ industry reports and the weekly newsletter',
			'Monthly Investment Roundup and the Analytics overview',
			'Events calendar and the SportsTechX framework',
			'Limited access to 13k+ companies, investors and programs',
		],
	},
	raise: {
		audience: 'For founders',
		description: 'Find investors who back companies like yours, and run your raise to close.',
		points: [
			// First: report upgrade buttons send readers here (VC Report launch, 4 Dec).
			'Every SportsTechX report in full, including the Global SportsTech VC Report 2026',
			'Quarterly strategy session with the SportsTechX team',
			'Pitch deck analysis, Fundraising Guide and checklists',
			'Investor Watchlist to track every investor from target to close',
			'List your round as a Verified Raise, in front of investors on Scout',
			'Full access to 13k+ companies, investors, funding rounds and M&A deals',
		],
		extra: { label: '30-day money-back guarantee' },
	},
	scout: {
		// One line, so the Scout logo and description line up with the others (5.1).
		audience: 'For investors and accelerators',
		description: 'Live raises verified by SportsTechX, matched to what you invest in.',
		// Nothing "coming soon" on a card; Deck Screener stays in the table (5.4).
		points: [
			'Every SportsTechX report in full, including the Global SportsTech VC Report 2026',
			'Verified and Featured Raises, checked by SportsTechX before they go live',
			'Startups matched to your preferences: sector, sport, geography, stage and cheque size',
			'Introductions to founders, made by SportsTechX',
			'Startup Watchlist to track companies from identified to invested',
			'Full access to 13k+ companies, investors, funding rounds and M&A deals',
		],
		extra: { label: 'or book a demo →', href: BOOK_DEMO_URL },
	},
};

/** In-app page intro (4.1). */
export const SOLUTIONS_INTRO = 'Explore is free for everyone. Raise is for founders raising a round. Scout is for investors and accelerators looking for deals.';
/** Landing page Pricing subline (4.7). */
export const PRICING_SUBLINE = 'Explore is free. Raise and Scout are paid solutions with full data and their own tools.';
/** The line under the cards, in both places (4.6, covers 3.11 EUR only). */
export const CARDS_NOTE = 'Credits pay for Ask Atlas, CSV exports (Raise and Scout) and deck analysis (Raise). Monthly credits don’t roll over; top up anytime. Prices in EUR.';

/**
 * "Get Atlas Raise" / "Get Atlas Scout" are filled in their solution colour, in
 * the app, on the landing page and in the switch-solution dialog (7.1, 7.2).
 * Scout's teal takes near-black text: white on it is about 2:1. Hover is one
 * step darker. Explore's button stays outlined.
 */
export const SOLUTION_CTA: Record<'raise' | 'scout', { bg: string; fg: string; hover: string }> = {
	raise: { bg: '#4580EC', fg: '#ffffff', hover: '#2C5FC9' },
	scout: { bg: '#1CC3A4', fg: '#0B0D12', hover: '#17A68B' },
};

/** The CTA colours as CSS custom properties, for a `style` prop. */
export const ctaVars = (tier: 'raise' | 'scout') => ({
	'--cta-bg': SOLUTION_CTA[tier].bg,
	'--cta-fg': SOLUTION_CTA[tier].fg,
	'--cta-hover': SOLUTION_CTA[tier].hover,
}) as React.CSSProperties;
