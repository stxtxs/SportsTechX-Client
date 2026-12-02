'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loading, Screen } from '@/components/atlas';
import { AuthBrand } from '@/components/auth/auth-shell';
import { Plans } from '@/components/features/plans/plans';
import { lpMono } from '@/app/fonts';
import { useAuthSession } from '@/hooks/use-auth-session';
import { useUserProfile } from '@/hooks/use-user-profile';
import type { PaidSolution } from '@/lib/plan-intent';
import type { PlanRow } from '@/lib/plan-prices';

/**
 * Every tier side by side, for everyone — signed out it is the pricing page,
 * signed in it also tags the viewer's current plan.
 *
 * It is also the post-signup paywall: signup, the email-confirm link and the
 * OAuth callback all land a new account on `/solutions?welcome=1`. That shows the
 * one-time plan choice (Explore / paid / "maybe later") until it is answered
 * (`paywall_shown_at`); after that the same URL is just this page. Nothing here
 * ever redirects on its own — only the user's choice moves them on.
 */
export function PlansView({ welcome, buy, plans }: { welcome: boolean; buy?: PaidSolution | null; plans: PlanRow[] | null }) {
	const router = useRouter();
	const { sessionValid, loading: authLoading } = useAuthSession();
	const { data: profile, isLoading: profileLoading } = useUserProfile();
	const onboarding = welcome && sessionValid && !!profile && !profile.paywall_shown_at;
	// Don't flash the normal page before we know it's the paywall.
	const deciding = welcome && (authLoading || (sessionValid && profileLoading));
	// Stable across renders, so Plans' effects keyed on it don't re-run every render.
	const onboardingCfg = useMemo(() => (onboarding ? { onDone: () => router.replace('/home') } : undefined), [onboarding, router]);

	return (
		<Screen>
			{/* The landing page's mono face, for the pricing cards and table (6.1). */}
			<div className={lpMono.variable}>
			<Link href={sessionValid ? '/home' : '/'} className="plans-brand" aria-label="Atlas home">
				<AuthBrand />
			</Link>
			{/* A plain "← Back" text link under the logo (3.10). */}
			<button type="button" className="plans-back" onClick={() => (window.history.length > 1 ? router.back() : router.push(sessionValid ? '/home' : '/'))}>
				<span aria-hidden="true">←</span> Back
			</button>
			{deciding ? <Loading /> : <Plans buy={buy} onboarding={onboardingCfg} initialPlans={plans} />}
			</div>
		</Screen>
	);
}

