/**
 * The three Atlas solutions, shared by everything on the landing page that
 * names or selects one: the header dropdown, the hero lines, the Solutions
 * section, pricing, the closing CTA and the footer.
 *
 * Selecting a solution from anywhere dispatches `atlas:solution` (see
 * `selectSolution`); the Solutions section listens and opens that card, and the
 * link's own `#solutions` href does the scrolling.
 */
import { BOOK_DEMO_URL } from '@/lib/solutions';

export type SolutionId = 'explore' | 'raise' | 'scout';

/**
 * Every outbound destination in one place. Entries marked TBC are stand-ins
 * until the real URLs exist (dev brief, "Buttons and destinations").
 */
export const ATLAS_LINKS = {
	bookDemo: BOOK_DEMO_URL,
	signup: '/signup', // Explore sign-up
	login: '/login',
	founderSandbox: 'https://www.sandbox.sportstechx.com/preview/raise',
	investorSandbox: 'https://www.sandbox.sportstechx.com/preview/scout',
	// Straight to payment (Solutions doc 6.7): sign-up remembers the choice and the plan step opens
	// that checkout; a signed-in visitor is sent on to /solutions?checkout= (lib/supabase/middleware).
	raiseCheckout: '/signup?plan=raise',
	scoutCheckout: '/signup?plan=scout',
	stxHome: 'https://www.sportstechx.com',
} as const;

export type Cta = { label: string; href: string; external?: boolean };

export type Step = {
	label: string;
	headline: string;
	bullets: string[];
};

export type Solution = {
	id: SolutionId;
	/** Italic product name in the lockup. */
	name: string;
	/** Product colour, as on the current site. */
	colour: string;
	/** The card's background tint, toward the bottom-right corner. */
	tint: string;
	/** Darker fill for white-text buttons and the active pill (contrast-safe). */
	fill: string;
	/** Lighter shade for text and dots on the dark card. */
	accent: string;
	/** Small label at the top of the card. */
	audience: string;
	/** Selector pill text ("I WANT TO …"). */
	pill: string;
	/** Grey hint under the pill. */
	hint: string;
	/** Header dropdown: audience line and one-line promise. */
	menuAudience: string;
	menuPromise: string;
	/** Hero headline line for this solution (its full stop takes `colour`). */
	heroLine: string;
	/** Closing CTA button. */
	closingCta: string;
	intro: string;
	ctas: Cta[];
	/** Small line under the CTAs (Raise's money-back guarantee). */
	note?: string;
	/** Raise only: the "Experts in your corner" strip. */
	experts?: boolean;
	steps: Step[];
	/**
	 * CMS testimonials for this card, by the person's name. The testimonials are
	 * built but switched off while the product relaunches (TESTIMONIALS_ENABLED).
	 */
	testimonialNames: string[];
};

/** Off for the relaunch; flip on to show each card's testimonials. */
export const TESTIMONIALS_ENABLED = false;

export const SOLUTIONS: Solution[] = [
	{
		id: 'explore',
		name: 'EXPLORE',
		colour: '#ff3373',
		tint: '#7a1236',
		fill: '#f32163',
		accent: '#ff6f9a',
		audience: 'FREE · FOR EVERYONE',
		pill: 'MAP THE MARKET',
		hint: 'Atlas Explore · Free',
		menuAudience: 'Free · For everyone',
		menuPromise: 'Map the sports tech market',
		heroLine: 'Map the market',
		closingCta: 'Explore for free',
		intro: 'Free access to SportsTechX research and a first look at the sports tech market.',
		ctas: [{ label: 'Sign up for free', href: ATLAS_LINKS.signup }],
		steps: [
			{
				label: 'MAP',
				headline: 'Understand the sports tech landscape',
				bullets: [
					'Navigate sectors, sub-sectors and technology layers',
					'Research company profiles across categories',
					'Refine searches with filters tailored to your interests',
				],
			},
			{
				// Draft copy: the current page has no Track step text.
				label: 'TRACK',
				headline: 'Follow funding and deals',
				bullets: [
					'Follow the month’s deals in the Monthly Investment Roundup',
					'See the market at a glance on the Analytics overview',
					'Set your preferences and save companies to watchlists',
				],
			},
			{
				// Draft copy: the current page has no Connect step text.
				label: 'CONNECT',
				headline: 'Plug into the ecosystem',
				bullets: [
					'Find accelerators, programs and events',
					'Read 30+ SportsTechX industry reports',
					'Stay current with the SportsTechX newsletter',
				],
			},
		],
		testimonialNames: ['Jan Alessie', 'David Hernando'],
	},
	{
		id: 'raise',
		name: 'RAISE',
		colour: '#4580ec',
		tint: '#1c55be',
		fill: '#2c5fc9',
		accent: '#8db0f7',
		audience: 'FOR FOUNDERS',
		pill: 'RAISE A ROUND',
		hint: 'Atlas Raise · For founders',
		menuAudience: 'For founders',
		menuPromise: 'Raise your next round',
		heroLine: 'Raise your round',
		closingCta: "I'm raising",
		intro: 'Find investors who back companies like yours, and run your raise to close.',
		// The same button as the Pricing card; the guarantee stays underneath.
		ctas: [{ label: 'Get Atlas Raise', href: ATLAS_LINKS.raiseCheckout }],
		note: '30-day money-back guarantee',
		experts: true,
		steps: [
			{
				label: 'PREPARE',
				headline: 'Build your case',
				bullets: [
					'Analyse your pitch deck to assess investor readiness',
					'Perform competitor benchmarking and market sizing',
					'Improve your pitch with expert feedback and iterative refinement',
				],
			},
			{
				label: 'CONNECT',
				headline: 'Identify the right investors',
				bullets: [
					'Access detailed profiles of verified sports tech investors',
					'Get matched with investors who back companies like yours',
					'Track every investor in your Investor Watchlist, from target to close',
				],
			},
			{
				label: 'CLOSE',
				headline: 'Close the deal',
				bullets: [
					// Atlas has no data room or model documents; the Fundraising Guide has checklists (Rohn, 30 Nov).
					'Organise your data room with the Fundraising Guide’s checklist',
					'Prepare for due diligence, term sheets and closing with the Guide’s checklists',
					'Monitor fundraising progress and keep your raise on track',
					'List your round as a Verified Raise, in front of investors on Scout',
				],
			},
		],
		testimonialNames: ['Mitch Heath'],
	},
	{
		id: 'scout',
		name: 'SCOUT',
		colour: '#1cc3a4',
		tint: '#1d6b55',
		fill: '#1f7a5b',
		accent: '#6fd6ad',
		audience: 'FOR INVESTORS AND ACCELERATORS',
		pill: 'FIND COMPANIES AND DEALS',
		hint: 'Atlas Scout · For investors and accelerators',
		menuAudience: 'For investors and accelerators',
		menuPromise: 'Find your next deal',
		heroLine: 'Find your next deal',
		closingCta: "I'm investing",
		intro: 'Live raises verified by SportsTechX, matched to what you invest in.',
		ctas: [
			{ label: 'Book a demo', href: ATLAS_LINKS.bookDemo, external: true },
			{ label: 'Take a look', href: ATLAS_LINKS.investorSandbox, external: true },
		],
		steps: [
			{
				label: 'DISCOVER',
				headline: 'Source the right deals',
				bullets: [
					'Search sports tech companies by sector, stage and geography',
					'Get startups matched to your preferences',
					'Discover verified raises from the SportsTechX network',
				],
			},
			{
				label: 'SOURCE',
				headline: 'Strengthen your due diligence',
				bullets: [
					'Review company traction, teams and funding history',
					'Assess opportunities using market data and funding trends',
					'Access round details and fundraising documents',
				],
			},
			{
				label: 'CONNECT',
				headline: 'Build founder relationships',
				bullets: [
					'Create watchlists of shortlisted companies',
					'Move companies through your watchlist stages, from identified to invested',
					'Request introductions to founders through SportsTechX',
				],
			},
		],
		testimonialNames: ['Lance Dietz', 'Vasu Kulkarni'],
	},
];

export const SOLUTION_EVENT = 'atlas:solution';

/** A product's link: `/#explore`, `/#raise`, `/#scout`. The URL alone picks the
 *  card, so it works from any page and when shared; no stored state. */
export const solutionHref = (id: SolutionId) => `/#${id}`;

/** The product named by a URL hash (`#raise`), if any. */
export const solutionFromHash = (hash: string): SolutionId | undefined =>
	SOLUTIONS.find((s) => `#${s.id}` === hash)?.id;

/**
 * Open a solution's card and scroll to it. Use as a link's click handler next
 * to `href={solutionHref(id)}`: on the landing page it takes over (a link to
 * the hash already in the URL would not scroll again); on any other page, where
 * the section is absent, the link navigates and the hash opens the card.
 */
export function selectSolution(id: SolutionId, e?: { preventDefault(): void }) {
	window.dispatchEvent(new CustomEvent<SolutionId>(SOLUTION_EVENT, { detail: id }));
	const section = document.getElementById('solutions');
	if (!section) return;
	e?.preventDefault();
	history.replaceState(null, '', `#${id}`);
	const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
	section.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
}
