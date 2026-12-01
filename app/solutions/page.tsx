import type { Metadata } from 'next';
import { SOLUTIONS_INTRO } from '@/lib/solutions';
import { PlansView } from './plans-view';

export const metadata: Metadata = { description: SOLUTIONS_INTRO };

/**
 * Server-rendered so search engines and link previews get the heading, cards and table (a
 * client-only page served them a bare "Loading…"). `?welcome` (the post-signup paywall) is read
 * here from the request instead of useSearchParams, which forced the whole page client-side.
 */
export default async function PlansPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
	return <PlansView welcome={'welcome' in (await searchParams)} />;
}
