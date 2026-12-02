import type { SolutionKey } from '@/lib/solutions';

/**
 * Prices and monthly credits, from the one source: the plan rows behind
 * `GET /api/billing/plans` (what Stripe charges; admins edit them on the
 * admin Plans page). The app cards, the comparison table, the landing page
 * cards and its FAQ all format them with the helpers below, so they can't drift.
 */
export interface PlanRow {
	slug: string;
	name: string;
	tier: string;
	billing_interval: string | null;
	price_amount: number;
	currency_code: string;
	stripe_price_id: string | null;
	stx_credits_monthly: number;
	/** Explore's one-time welcome grant (the server's SIGNUP_GRANT); 0 on paid plans. */
	signup_credits?: number;
}
export type PlanPrices = Partial<Record<SolutionKey, PlanRow>>;

const TIERS: readonly string[] = ['explore', 'raise', 'scout'];
/** The API lists only plans on sale, one per solution. */
export const toPlanPrices = (rows: PlanRow[] | undefined): PlanPrices => {
	const out: PlanPrices = {};
	for (const r of rows ?? []) if (TIERS.includes(r.tier) && !out[r.tier as SolutionKey]) out[r.tier as SolutionKey] = r;
	return out;
};

/** Prices are EUR only, whatever the user's currency setting (3.11). "€720". */
export const priceText = (p: PlanRow) =>
	new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format((p.price_amount ?? 0) / 100);

const INTERVAL: Record<string, string> = { yearly: 'Per year', semiannual: 'Per 6 months', monthly: 'Per month' };
/** "Free forever" / "Per 6 months". */
export const periodText = (p: PlanRow) => (p.price_amount === 0 ? 'Free forever' : INTERVAL[p.billing_interval ?? ''] ?? '');

/**
 * The card's credits block: "2,000" · "credits / month" · note. Explore shows its welcome grant;
 * null when a plan has neither (nothing to show rather than a made-up number).
 */
export const creditsText = (p: PlanRow) =>
	p.stx_credits_monthly > 0
		? { n: p.stx_credits_monthly.toLocaleString('en-IE'), unit: 'credits / month', note: 'Reloaded to your account each month' }
		: p.signup_credits
			? { n: p.signup_credits.toLocaleString('en-IE'), unit: 'welcome credits', note: 'One-time on sign-up · Top up anytime' }
			: null;

/** Table cells: "€720 per 6 months", "€0, free forever"; "2,000 a month", "300 on sign-up". */
export const tablePrice = (p: PlanRow) => (p.price_amount === 0 ? `${priceText(p)}, free forever` : `${priceText(p)} ${periodText(p).toLowerCase()}`);
export const tableCredits = (p: PlanRow) =>
	p.stx_credits_monthly > 0 ? `${p.stx_credits_monthly.toLocaleString('en-IE')} a month`
		: p.signup_credits ? `${p.signup_credits.toLocaleString('en-IE')} on sign-up` : '—';

/**
 * Server-side read for server-rendered pages (landing, /solutions), cached for 5 minutes like the
 * endpoint. Builds without the API get null (the first refresh fills it in); a failed read at run
 * time throws, so Next keeps serving the last good page instead of one without prices.
 */
export async function fetchPlans(): Promise<PlanRow[] | null> {
	const base = process.env.BACKEND_URL;
	if (!base) return null;
	try {
		// Short timeout: /solutions renders per request and must not wait on a slow API (the cards fill in client-side).
		const res = await fetch(`${base}/api/billing/plans`, { next: { revalidate: 300 }, signal: AbortSignal.timeout(3000) });
		if (!res.ok) throw new Error(`billing/plans responded ${res.status}`);
		return ((await res.json()) as { data: PlanRow[] }).data;
	} catch (e) {
		if (process.env.NEXT_PHASE === 'phase-production-build') return null;
		throw e;
	}
}
