'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { AtlasLogo, Button, Card, PageHead } from '@/components/atlas';
import { apiRequest } from '@/lib/query-client';
import { qk } from '@/lib/query-keys';
import { track, Events } from '@/lib/analytics';
import { getUserType, TIER_LABEL, useUserProfile } from '@/hooks/use-user-profile';
import { useAuthSession } from '@/hooks/use-auth-session';
import { useLogout } from '@/hooks/use-logout';
import { useConfirm } from '@/components/ui/confirm-dialog';
import { clearPlanIntent, readPlanIntent, type PaidSolution } from '@/lib/plan-intent';
import { PRODUCT } from '@/components/features/tier-gate/tier-gate';
import { CARDS_NOTE, SOLUTIONS_INTRO, SOLUTION_COPY, SOLUTION_CTA, ctaVars, SOLUTION_ORDER } from '@/lib/solutions';
import { SolutionsTable } from './solutions-table';
import type { Tier } from '@/lib/access';
import './plans.css';

/**
 * Every tier, side by side — the single plan surface, in three contexts:
 *
 *   - **app** (default): a signed-in user on /solutions. Tags their current plan
 *     and checks out a paid one (cancelling lives on /billing).
 *   - **onboarding** (`onboarding` prop): /solutions?welcome after signup. Explore is
 *     chosen directly (no payment, stamps the paywall); a paid plan hands off to
 *     Stripe; "maybe later" keeps the current plan. Same API calls the old
 *     PaywallGate made, so signup behaviour is unchanged — only the UI unifies.
 *   - **public** (logged-out on /solutions): the same page — prices and the full
 *     comparison, both public endpoints. Every CTA goes to signup.
 *
 * Prices come from `GET /api/billing/plans` (public, cached), always shown in
 * EUR. The descriptions, card lines and the comparison table come from
 * `lib/solutions.ts`, the one source shared with the landing page (Solutions
 * page and table, 30 Nov 2026).
 */
interface PlanRow {
	slug: string;
	name: string;
	tier: string;
	billing_interval: string | null;
	price_amount: number;
	currency_code: string;
	stripe_price_id: string | null;
	stx_credits_monthly: number;
}

/** Free (Explore) one-time welcome grant — mirrors SIGNUP_GRANT server-side. */
const WELCOME_CREDITS = 300;

/** Display order, cheapest first. Explore is never a checkout target. */
const ORDER: readonly Tier[] = SOLUTION_ORDER;


/** Prices are EUR only, whatever the user's currency setting (3.11). */
const money = (cents: number) =>
	new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
		.format((cents ?? 0) / 100);

export function Plans({ onboarding, buy }: {
	onboarding?: { onDone: () => void };
	/** `?checkout=raise|scout`, from a "Get Atlas …" link (landing page): act as that card's button. */
	buy?: PaidSolution | null;
} = {}) {
	const router = useRouter();
	const { data: profile, isLoading: profileLoading, mutate: refreshProfile } = useUserProfile();
	const { sessionValid, loading: authLoading } = useAuthSession();
	const loggedOut = !authLoading && !sessionValid;
	const current = getUserType(profile);
	const plans = useSWR<{ data: PlanRow[] }>(qk.billing.plans());
	const [busy, setBusy] = useState<string | null>(null);
	const [err, setErr] = useState('');
	// A paying viewer sees "Included with every solution" on Explore; cancelling
	// lives on the Subscription page (/billing), not here (Rohn, 30 Nov).
	const onPaidSolution = !loggedOut && current !== 'explore';
	// Only the signed-in in-app view marks one card as "yours".
	const showCurrent = !onboarding && sessionValid && !!profile;

	const byTier = new Map((plans.data?.data ?? []).map((p) => [p.tier, p]));
	// A paid card's sign-up carries the choice, so the plan step goes straight to that payment (6.7).
	const goSignup = (tier?: PaidSolution) => router.push(tier ? `/signup?plan=${tier}` : '/signup');

	const checkout = async (tier: Tier) => {
		const plan = byTier.get(tier);
		// The slug, not the tier: `subscription_plans.slug` is what the server
		// resolves to a Stripe price, and Explore's slug is still 'free'.
		if (!plan?.stripe_price_id) { toast.error('That solution is not available to buy right now.'); return; }
		setBusy(tier);
		setErr('');
		track(Events.billingCheckoutStarted, { plan: plan.slug });
		try {
			const res = await apiRequest('POST', '/api/billing/checkout', { plan: plan.slug });
			const body = (await res.json()) as { url?: string };
			if (body.url) { window.location.assign(body.url); return; }
			throw new Error('no url');
		} catch (e) {
			// The server's reason when it has one (e.g. already subscribed while the webhook catches up).
			const msg = (e as Error).message;
			setErr(msg && !msg.startsWith('Request failed') ? msg : 'We couldn’t start checkout. Please try again, or continue on Explore.');
			setBusy(null);
		}
	};

	/**
	 * A Raise user choosing Scout (or the other way round): one account holds
	 * one solution, so the other needs its own account (6.5). Continuing signs
	 * out, opens sign-up with that solution chosen, and goes on to its payment.
	 */
	const confirm = useConfirm();
	const { logout } = useLogout();
	const switchSolution = async (tier: PaidSolution) => {
		const want = tier === 'raise' ? 'Raise' : 'Scout';
		const have = tier === 'raise' ? 'Scout' : 'Raise';
		const forWho = tier === 'raise' ? 'founders' : 'investors and accelerators';
		const ok = await confirm({
			title: `Atlas ${want} needs its own account`,
			description: `Your account is on Atlas ${have}. ${want} is a separate solution for ${forWho}, so it needs its own account with a different email. Continuing signs you out of ${have}. Your ${have} account and subscription stay as they are, and you can sign back in anytime with your existing login.`,
			confirmLabel: `Continue to ${want} sign-up`,
			cancelLabel: `Stay on ${have}`,
			// The solution being chosen, in its own colour (7.2).
			confirmColour: { bg: SOLUTION_CTA[tier].bg, fg: SOLUTION_CTA[tier].fg },
		});
		if (!ok) return;
		// Sign-up remembers the plan from ?plan= (logout clears any older choice first).
		await logout(`/signup?plan=${tier}`);
	};

	// Onboarding only: pick Explore (or "maybe later") with no payment — sets the
	// tier and stamps the one-time paywall, exactly as the old PaywallGate did.
	const chooseExplore = async (dismiss: boolean) => {
		setBusy(dismiss ? 'dismiss' : 'explore');
		setErr('');
		try {
			await apiRequest('POST', '/api/profiles/plan', dismiss ? {} : { plan: 'explore' });
			await refreshProfile();
			onboarding?.onDone();
		} catch {
			setErr('Something went wrong. Please try again.');
			setBusy(null);
		}
	};

	// The page itself renders straight away (and on the server, so search engines and link
	// previews see the heading, cards and table). Only the buttons wait for the viewer's tier:
	// showing them earlier gave every paying user the Explore buttons for a beat.
	const tierKnown = !authLoading && !(sessionValid && profileLoading);

	// A new account that chose Raise or Scout before signing up (6.5) goes
	// straight to that payment at the plan step, once, instead of choosing again.
	const autoCheckout = useRef(false);
	useEffect(() => {
		if (!onboarding || !tierKnown || !plans.data || autoCheckout.current) return;
		const intent = readPlanIntent();
		if (!intent) return;
		autoCheckout.current = true;
		clearPlanIntent();
		if (intent === current) return;   // the account already has it (e.g. a set-up trial)
		// Deferred a tick: checkout sets the busy state, which an effect shouldn't do synchronously.
		queueMicrotask(() => void checkout(intent));
		// checkout is recreated each render; this runs once per page load.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [onboarding, tierKnown, plans.data]);

	// Arrived from a "Get Atlas Raise / Scout" link (landing page, via /signup?plan= when signed in):
	// do exactly what that card's button does, once, and drop the parameter so a refresh doesn't repeat it.
	const buyHandled = useRef(false);
	useEffect(() => {
		if (!buy || onboarding || !tierKnown || !plans.data || buyHandled.current) return;
		buyHandled.current = true;
		clearPlanIntent();   // acted on here; must not fire again later for another account
		if (loggedOut) { router.replace(`/signup?plan=${buy}`); return; }
		// Synchronously, before Stripe: Back from Stripe must not land on ?checkout= and start again.
		window.history.replaceState(null, '', '/solutions');
		if (current === buy) return;   // already on it: the card shows "Manage subscription"
		queueMicrotask(() => void (onPaidSolution ? switchSolution(buy) : checkout(buy)));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [buy, onboarding, tierKnown, plans.data]);

	/**
	 * Card buttons (4.5): one outlined style. No button on the viewer's own
	 * solution (its badge says it). Explore shows "Included with every
	 * solution" to paying users. The sign-up step uses the same wording.
	 */
	const ctaFor = (tier: Tier, isCurrent: boolean) => {
		const name = tier === 'explore' ? 'Explore' : PRODUCT[tier].name;
		const spin = <Loader2 className="animate-spin" size={13} />;
		// The viewer's own paid solution: no button, a link to manage it (6.3).
		if (isCurrent) return tier === 'explore' ? null : <Link href="/billing" className="plans-manage">Manage subscription</Link>;
		if (tier === 'explore') {
			if (loggedOut) return <Button size="sm" variant="outline" onClick={() => goSignup()}>Start free</Button>;
			if (onboarding) return <Button size="sm" variant="outline" disabled={busy !== null} onClick={() => void chooseExplore(false)}>{busy === 'explore' ? spin : 'Start free'}</Button>;
			return onPaidSolution ? <span className="plans-muted">Included with every solution</span> : null;
		}
		// Filled in the solution's colour (7.1).
		const fill = { className: 'plans-cta-fill', style: ctaVars(tier) };
		if (loggedOut) return <Button size="sm" variant="outline" {...fill} onClick={() => goSignup(tier as PaidSolution)}>Get {name}</Button>;
		// On the other paid solution: a separate account (6.5). From Explore: an upgrade, straight to payment (6.6).
		if (onPaidSolution && !onboarding) return <Button size="sm" variant="outline" {...fill} onClick={() => void switchSolution(tier)}>Get {name}</Button>;
		return <Button size="sm" variant="outline" {...fill} disabled={busy !== null} onClick={() => void checkout(tier)}>{busy === tier ? spin : `Get ${name}`}</Button>;
	};

	return (
		<>
			<PageHead
				title={onboarding ? 'Choose your solution' : 'Solutions'}
				sub={onboarding
					? 'Pick the solution that fits how you use SportsTechX. You can change it later.'
					: SOLUTIONS_INTRO}
			/>

			<div className="plans-grid">
				{ORDER.map((tier) => {
					const plan = byTier.get(tier);
					const copy = SOLUTION_COPY[tier];
					const isCurrent = showCurrent && tier === current;
					return (
						<Card key={tier} className={`plans-card plans-card--${tier}`}>
							<p className="plans-card__aud">{copy.audience}</p>
							<div className="plans-card__head">
								<AtlasLogo height={31} product={TIER_LABEL[tier]} />
								{isCurrent && <span className="atlas-badge plans-current">Current solution</span>}
							</div>
							{/* Description above the price, as on the landing page. */}
							<p className="plans-card__blurb">{copy.description}</p>
							<div className="plans-card__price">
								{plan ? money(plan.price_amount) : '—'}
							</div>
							<div className="plans-card__interval">
								{plan && plan.price_amount === 0 ? 'Free forever' : plan?.billing_interval === 'yearly' ? 'per year' : plan?.billing_interval === 'semiannual' ? 'per 6 months' : plan?.billing_interval === 'monthly' ? 'per month' : (plan?.billing_interval ?? '')}
							</div>
							{plan ? (
								<div className="plans-card__credits">
									{plan.stx_credits_monthly > 0 ? (
										<><strong>{plan.stx_credits_monthly.toLocaleString()}</strong> credits / month
											<span className="plans-card__credits-note">reloaded to your account each month</span></>
									) : (
										<><strong>{WELCOME_CREDITS}</strong> welcome credits
											<span className="plans-card__credits-note">one-time on sign-up · top up anytime</span></>
									)}
								</div>
							) : <div />}
							{/* The card lines, shared with the landing page (3.6, 3.7). */}
							<ul className="plans-card__points">
								{copy.points.map((t) => <li key={t}>{t}</li>)}
							</ul>
							<div className="plans-card__cta">{tierKnown ? ctaFor(tier, isCurrent) : null}</div>
						</Card>
					);
				})}
			</div>

			<p className="plans-credits-hint">
				{CARDS_NOTE.split('top up anytime')[0]}<Link href="/credits">top up anytime</Link>{CARDS_NOTE.split('top up anytime')[1]}
			</p>

			{err && <p role="alert" className="plans-err">{err}</p>}

			{onboarding && (
				<div className="plans-later">
					<button type="button" onClick={() => void chooseExplore(true)} disabled={busy !== null}>
						{busy === 'dismiss' ? 'Saving…' : 'Maybe later'}
					</button>
				</div>
			)}

			<Card className="plans-table-card">
				<div className="plans-table-head">
					<div className="atlas-section-title">What each solution includes</div>
				</div>
				<div className="plans-table-scroll">
					<SolutionsTable className="plans-table" current={showCurrent ? current : null} />
				</div>
			</Card>
		</>
	);
}
