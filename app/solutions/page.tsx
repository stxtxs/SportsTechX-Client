import type { Metadata } from 'next';
import { SOLUTIONS_INTRO } from '@/lib/solutions';
import { isPaidSolution } from '@/lib/plan-intent';
import { PlansView } from './plans-view';
import { fetchPlans } from '@/lib/plan-prices';

export const metadata: Metadata = { description: SOLUTIONS_INTRO };

/**
 * Server-rendered so search engines and link previews get the heading, cards and table (a
 * client-only page served them a bare "Loading…"). `?welcome` (the post-signup paywall) is read
 * here from the request instead of useSearchParams, which forced the whole page client-side.
 */
export default async function PlansPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
	const q = await searchParams;
	// `?checkout=raise|scout`: a signed-in visitor's "Get Atlas …" from the landing page (6.7).
	// Prices in the first HTML; if the API is slow the cards fill in on the client instead.
	const plans = await fetchPlans().catch(() => null);
	return <PlansView welcome={'welcome' in q} buy={isPaidSolution(q.checkout) ? q.checkout : null} plans={plans} />;
}
