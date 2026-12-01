/**
 * What each solution includes: the one source for the in-app Solutions page
 * (/solutions) and the landing page's Pricing section (Solutions page and
 * table, 30 Nov 2026, sections 2 and 3). Edit here and both update.
 *
 * Cells: `true` is full access (a tick), `false` not included (a dash), and a
 * string is a short grey word for partial access ("Limited", "Free sections")
 * or "N/A" where a row doesn't apply to that solution. Rows marked `plain`
 * (price, credits) show their words in the normal text colour.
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

const row = (label: string, explore: SolutionCell, raise: SolutionCell, scout: SolutionCell, plain = false): SolutionRow =>
	({ label, cells: { explore, raise, scout }, plain });

export const SOLUTIONS_TABLE: SolutionGroup[] = [
	{ rows: [
		row('Price', '€0, free forever', '€720 per 6 months', '€2,500 per year', true),
		row('Credits', '300 on sign-up', '2,000 a month', '5,000 a month', true),
	] },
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
		row('Deck analysis', false, true, 'N/A'),
		row('Investor Watchlist', false, true, 'N/A'),
		row('List your raise as a Verified Raise', false, true, 'N/A'),
		row('Fundraising Guide', false, true, 'N/A'),
		row('Strategy Session', false, true, 'N/A'),
	] },
	{ heading: 'Deal Flow', rows: [
		row('Verified and Featured Raises', false, 'N/A', true),
		row('Request introduction', false, 'N/A', true),
		row('Deck Screener', false, 'N/A', 'Coming soon'),
		row('From Boardroom', false, 'N/A', 'Boardroom members'),
	] },
];

/** Card text per solution, the same in the app and on the landing page (section 4). */
export const SOLUTION_COPY: Record<SolutionKey, { audience: string; description: string; points: string[] }> = {
	explore: {
		audience: 'For everyone',
		description: 'Free access to SportsTechX research and a first look at the sports tech market.',
		points: [
			'30+ industry reports and the weekly newsletter',
			'Monthly Investment Roundup and the Analytics overview',
			'Events calendar and the SportsTechX framework',
			'Limited access to 13k+ companies, investors and programs',
		],
	},
	raise: {
		audience: 'For founders',
		description: 'Find the investors who back companies like yours, and run your raise from first target to close.',
		points: [
			'Full access to 13k+ companies, investors, funding rounds and M&A deals',
			'Pitch deck analysis',
			'Investor Watchlist to track every investor from target to close',
			'List your round as a Verified Raise, in front of investors on Scout',
			'Fundraising Guide and a quarterly strategy session with SportsTechX',
		],
	},
	scout: {
		audience: 'For investors, accelerators and corporates',
		description: 'Live raises verified by SportsTechX, matched to what you invest in.',
		points: [
			'Verified and Featured Raises, checked by SportsTechX before they go live',
			'Startups matched to your preferences: sector, sport, geography, stage and cheque size',
			'Introductions to founders, made by SportsTechX',
			'Full access to 13k+ companies, investors, funding rounds and M&A deals',
			'Deck screening (coming soon)',
		],
	},
};

/** In-app page intro (4.1). */
export const SOLUTIONS_INTRO = 'Explore is free for everyone. Raise is for founders raising a round. Scout is for investors, accelerators and corporates looking for deals.';
/** Landing page Pricing subline (4.7). */
export const PRICING_SUBLINE = 'Explore is free. Raise and Scout are paid solutions with full data and their own tools.';
/** The line under the cards, in both places (4.6, covers 3.11 EUR only). */
export const CARDS_NOTE = 'Credits pay for Ask Atlas, CSV exports (Raise and Scout) and deck analysis (Raise). Monthly credits don’t roll over; top up anytime. Prices in EUR.';
