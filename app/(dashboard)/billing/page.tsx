'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2, ExternalLink } from 'lucide-react';
import { apiRequest } from '@/lib/query-client';
import { noteCancellation, noteResumed, refreshPaths } from '@/lib/invalidate';
import { useConfirm } from '@/components/ui/confirm-dialog';
import { hrefOf, PLANS_PATH } from '@/lib/routes';
import { useUserProfile, getUserType } from '@/hooks/use-user-profile';
import { useCreditBalance } from '@/hooks/use-credit-balance';
import { AccountTabs } from '@/components/features/account/account-tabs';
import { Screen, Card, Button, Badge, Loading, Action } from '@/components/atlas';
import { fmtFullDate } from '@/lib/format';

/**
 * Plan & billing — reachable by every plan (not gated to raise). Shows the
 * current plan + status, past subscriptions, and invoices. Plan changes route
 * correctly: an existing subscriber changes/cancels in the Stripe portal (a new
 * Checkout would create a SECOND subscription and double-bill), while a user
 * with no active plan starts one via Checkout.
 *
 * This lives in the `(dashboard)` group so it renders inside the app shell — the
 * sidebar, navbar and account tab strip — same as the Account and Thesis tabs
 * it sits beside. The chrome-less `/billing/success` and `/billing/cancel`
 * screens stay under `app/billing/`, because those are the surfaces Stripe
 * redirects *into* and must stay focused.
 */
const TIER_LABEL: Record<string, string> = {
	explore: 'Explore', raise: 'Raise', scout: 'Scout',
	free: 'Explore (legacy)', general: 'General (retired)',
	growth: 'Growth (retired)', pro: 'Pro (retired)',
};
interface Invoice { id: string; number: string | null; status: string | null; amount_paid: number; currency: string; created: number; hosted_invoice_url: string | null; invoice_pdf: string | null }
/** Where the plan comes from and when it ends (GET /api/billing/access). */
interface Access { source: 'stripe' | 'granted' | 'legacy' | 'free'; ends_at: string | null; renews: boolean; portal: boolean }
interface Sub { subscription_status?: string | null; is_trial?: boolean | null; subscription_current_period_end?: string | null; subscription_cancel_at?: string | null; playmakers?: boolean }
interface SubRow { stripe_subscription_id: string; subscription_status: string; is_active: boolean; is_trial: boolean; plan_name: string | null; user_type: string; subscription_current_period_end: string | null; subscription_cancel_at: string | null; updated_at: string }

const fmtMoney = (cents: number, ccy: string) => new Intl.NumberFormat(undefined, { style: 'currency', currency: (ccy || 'eur').toUpperCase() }).format((cents ?? 0) / 100);
const fmtDate = (unixSec: number) => fmtFullDate(unixSec * 1000);
const fmtISO = (iso: string | null) => fmtFullDate(iso);
const subLabel = (s: SubRow) => s.plan_name ?? TIER_LABEL[s.user_type] ?? s.user_type;

// Presentation-only styles (Atlas kit tokens).
const CARD_TITLE: React.CSSProperties = { fontSize: 17, fontFamily: 'var(--a-font)', fontWeight: 700, color: 'var(--a-ink)' };
const BODY: React.CSSProperties = { fontSize: 12, color: 'var(--a-muted)', lineHeight: 1.55 };
const META: React.CSSProperties = { fontFamily: 'var(--a-mono)', fontSize: 10, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--a-faint)', marginTop: 4 };
const ROW_TITLE: React.CSSProperties = { fontSize: 13, fontWeight: 500, color: 'var(--a-ink)' };
const SECTION: React.CSSProperties = { margin: '32px 0 12px' };

export default function BillingPage() {
	const router = useRouter();
	const { data: profile } = useUserProfile();
	const plan = getUserType(profile);
	// The solution name only, no price (handover v1 §4 Page structure).
	const p = { label: `Atlas ${TIER_LABEL[plan] ?? plan}` };
	const sub = useSWR<Sub | null>(['/api/billing/subscription']);
	const access = useSWR<Access>(['/api/billing/access']);
	// Not an Atlas Stripe subscription: set up by the STX team (admin grant /
	// trial — nothing in Stripe), or carried over from the Intelligence Hub.
	// No cancel here; a Hub plan whose Stripe customer we know links to the
	// billing portal (same Stripe account), the rest show only their end date.
	const teamPlan = access.data?.source === 'granted' || access.data?.source === 'legacy';
	const hubBilling = access.data?.source === 'legacy' && access.data.portal;
	const allSubs = useSWR<SubRow[]>(['/api/billing/subscriptions']);
	const invoices = useSWR<Invoice[]>(['/api/billing/invoices']);
	const { balance: bal } = useCreditBalance();
	const [busy, setBusy] = useState<string | null>(null);

	// A live subscription exists → plan changes must go through the portal so we
	// don't stack a second subscription. Only users without one start via Checkout.
	const hasActiveSub = !!sub.data?.subscription_status;
	const cancelling = !!sub.data?.subscription_cancel_at;
	// A Playmakers Membership includes Scout: cancelling it here would end the whole membership,
	// so Atlas shows no Cancel / Keep for it (the server refuses both too).
	const playmakers = !!sub.data?.playmakers;

	const confirm = useConfirm();
	/**
	 * Cancel at the end of the billing period (the only place to cancel since the Solutions page
	 * lost its button, 1 Dec 2026). Access stays until then and there is no automatic refund;
	 * Atlas Raise has a 30-day money-back guarantee on the first payment, claimed by email.
	 */
	const cancelPlan = async () => {
		setBusy('cancel');
		try {
			const res = await apiRequest('POST', '/api/billing/cancel?preview=1');
			const { access_until } = (await res.json()) as { access_until: string | null };
			const until = access_until ? fmtFullDate(new Date(access_until)) : null;
			// Say what happens before they confirm (Solutions doc 6.4). Raise keeps
			// its 30-day money-back note from the Terms (Rohn, 1 Dec).
			const name = plan === 'raise' ? 'Atlas Raise' : 'Atlas Scout';
			const moneyBack = plan === 'raise'
				? ' Within 30 days of your first Atlas Raise payment? Email hello@sportstechx.com for a full refund under our 30-day money-back guarantee.'
				: '';
			const ok = await confirm({
				title: 'Cancel your solution?',
				description: `You’ll keep ${name} until ${until ?? 'the end of your billing period'}. After that your account moves to Atlas Explore. There’s no refund for the time left.${moneyBack}`,
				confirmLabel: 'Cancel at period end',
				cancelLabel: 'Keep my subscription',
				destructive: true,
			});
			if (!ok) { setBusy(null); return; }
			const done = await apiRequest('POST', '/api/billing/cancel');
			const body = (await done.json().catch(() => ({}))) as { access_until?: string | null };
			const end = body.access_until ? fmtFullDate(new Date(body.access_until)) : until;
			toast.success(end
				? `Solution set to cancel on ${end}. You keep full access until then.`
				: 'Solution set to cancel at the end of your billing period. You keep full access until then.');
			void noteCancellation(body.access_until ?? null);
		} catch {
			toast.error("Couldn't cancel. Please try again or use the billing portal.");
		}
		setBusy(null);
	};

	/** Undo a cancel before the end date: the solution renews as before (C7 backend item 1). */
	const keepPlan = async () => {
		setBusy('resume');
		try {
			const res = await apiRequest('POST', '/api/billing/resume');
			const body = (await res.json().catch(() => ({}))) as { renews_on?: string | null };
			toast.success(body.renews_on ? `You're keeping your solution. It renews on ${fmtISO(body.renews_on)}.` : "You're keeping your solution. It renews as usual.");
			void noteResumed();
		} catch (e) {
			// The server's own words when it has them (e.g. "This subscription has already ended…").
			const msg = (e as Error).message;
			toast.error(msg && !msg.startsWith('Request failed') ? msg : "Couldn't keep your subscription. Please try again, or use Manage billing.");
			void refreshPaths('/api/billing');
		}
		setBusy(null);
	};

	const manage = async () => {
		setBusy('portal');
		try {
			const res = await apiRequest('POST', '/api/billing/portal', { return_url: window.location.href });
			const body = (await res.json()) as { url?: string };
			if (body.url) { window.location.assign(body.url); return; }
			throw new Error('no url');
		} catch {
			toast.error("Couldn't open the billing portal. If you don't have an active solution yet, start one first.");
			setBusy(null);
		}
	};

	const rows = invoices.data ?? [];
	const pastSubs = (allSubs.data ?? []).filter((s) => !s.is_active);

	return (
		<Screen>
			<AccountTabs />

			<Card focus glow="blue" style={{ marginBottom: 24, padding: '24px 26px' }}>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
					<div>
						<div className="atlas-eyebrow">Current solution</div>
						<div style={{ ...CARD_TITLE, fontSize: 18, marginTop: 12 }}>{p.label}</div>
						{sub.data?.subscription_status && (
							<div style={{ marginTop: 14 }}><Badge tone={cancelling ? 'neutral' : sub.data.subscription_status === 'active' ? 'ok' : 'neutral'}>{cancelling ? 'Cancels' : sub.data.is_trial ? 'Trial' : sub.data.subscription_status}</Badge></div>
						)}
						{cancelling && (
							<p style={{ ...BODY, marginTop: 10 }}>Ends on {fmtISO(sub.data?.subscription_cancel_at ?? sub.data?.subscription_current_period_end ?? null)}. Your account moves to Atlas Explore after that.</p>
						)}
						{hasActiveSub && !cancelling && sub.data?.subscription_current_period_end && (
							<p style={{ ...BODY, marginTop: 10 }}>{sub.data.is_trial ? 'Trial ends' : 'Renews'} on {fmtISO(sub.data.subscription_current_period_end)}.</p>
						)}
						{!hasActiveSub && access.data?.source === 'legacy' && (
							<p style={{ ...BODY, marginTop: 10 }}>
								You’re on your <b>Intelligence Hub subscription</b>, carried over to its Atlas equivalent. Atlas won’t charge you anything until it ends on <b>{fmtISO(access.data.ends_at)}</b>. After that, choose an Atlas solution to keep your access.
							</p>
						)}
						{!hasActiveSub && access.data?.source === 'granted' && (
							<p style={{ ...BODY, marginTop: 10 }}>
								Set up for you by the SportsTechX team{access.data.ends_at ? `, active until ${fmtISO(access.data.ends_at)}.` : ', with no end date.'}
							</p>
						)}
					</div>
					{!hasActiveSub && hubBilling && (
						<Button variant="outline" size="sm" disabled={busy !== null} onClick={() => void manage()}>{busy === 'portal' ? <Loader2 className="animate-spin" size={13} /> : 'Manage billing'}</Button>
					)}
					{hasActiveSub && (
						<div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
							<Button variant="outline" size="sm" disabled={busy !== null} onClick={() => void manage()}>{busy === 'portal' ? <Loader2 className="animate-spin" size={13} /> : 'Manage billing'}</Button>
							{cancelling && !playmakers && (
								<Button size="sm"disabled={busy !== null} onClick={() => void keepPlan()}>{busy === 'resume' ? <Loader2 className="animate-spin" size={13} /> : 'Keep my subscription'}</Button>
							)}
							{!cancelling && !playmakers && (
								<button type="button"disabled={busy !== null} onClick={() => void cancelPlan()}
									style={{ fontSize: 11, color: 'var(--a-faint)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}>
									{busy === 'cancel' ? 'Cancelling…' : 'Cancel subscription'}
								</button>
							)}
						</div>
					)}
				</div>
			</Card>

			<Card style={{ marginBottom: 24 }}>
				<div style={{ ...CARD_TITLE, marginBottom: 6 }}>{hasActiveSub || teamPlan ? 'Your subscription' : 'Choose a solution'}</div>
				{!hasActiveSub && hubBilling ? (
					<>
						<p style={{ ...BODY, margin: '0 0 16px' }}>Your subscription was paid through the Intelligence Hub. In the billing portal you can see what you bought, its invoices and your payment details. If your Hub subscription still renews automatically, you can turn that off there, or email <a href="mailto:hello@sportstechx.com" style={{ color: 'inherit', textDecoration: 'underline' }}>hello@sportstechx.com</a> and we’ll do it for you.</p>
						<Button size="sm" disabled={busy !== null} onClick={() => void manage()}>{busy === 'portal' ? <Loader2 className="animate-spin" size={13} /> : 'Open billing portal'}</Button>
					</>
				) : !hasActiveSub && teamPlan ? (
					<>
						<p style={{ ...BODY, margin: '0 0 16px' }}>This subscription isn’t billed through Stripe, so there’s nothing to manage or cancel here. To change it, email <a href="mailto:hello@sportstechx.com" style={{ color: 'inherit', textDecoration: 'underline' }}>hello@sportstechx.com</a>. To start a paid solution of your own, see the solutions.</p>
						<Button variant="outline" size="sm" onClick={() => router.push(PLANS_PATH)}>See solutions</Button>
					</>
				) : hasActiveSub && playmakers ? (
					<>
						<p style={{ ...BODY, margin: '0 0 16px' }}>Your Atlas Scout access comes with your <b>Playmakers membership</b>, so it renews and ends with the membership. To change or cancel the membership, email <a href="mailto:hello@sportstechx.com" style={{ color: 'inherit', textDecoration: 'underline' }}>hello@sportstechx.com</a>. Invoices and payment details are in the billing portal.</p>
						<Button size="sm" disabled={busy !== null} onClick={() => void manage()}>{busy === 'portal' ? <Loader2 className="animate-spin" size={13} /> : 'Open billing portal'}</Button>
					</>
				) : hasActiveSub ? (
					<>
						<p style={{ ...BODY, margin: '0 0 16px' }}>Update your payment method, see invoices or cancel in the billing portal. Solutions can’t be switched mid-subscription: to move to another solution, cancel this one (you keep access until the end of the billing period), then subscribe to the new one.</p>
						<Button size="sm" disabled={busy !== null} onClick={() => void manage()}>{busy === 'portal' ? <Loader2 className="animate-spin" size={13} /> : 'Open billing portal'}</Button>
					</>
				) : (
					<>
						<p style={{ ...BODY, margin: '0 0 18px' }}>Compare what each solution includes and pick one.</p>
					{/* One plan picker, not two. These cards duplicated the tier list with
						    hardcoded prices, so a price change in the admin left them lying.
						    The plans page reads `subscription_plans` and the live matrix. */}
					<Button size="sm" onClick={() => router.push(PLANS_PATH)}>See solutions</Button>
					</>
				)}
			</Card>

			<Card style={{ marginBottom: 8 }}>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
					<div>
						<div style={CARD_TITLE}>STX credits</div>
						<p style={{ ...BODY, margin: '6px 0 0' }}>{bal ? `${bal.total_available.toLocaleString()} available` : 'AI features and exports'} — buy credits and see your history on the Credits page.</p>
					</div>
					<Button variant="outline" size="sm" onClick={() => router.push(hrefOf('credits'))}>Manage credits</Button>
				</div>
			</Card>

			{pastSubs.length > 0 && (
				<>
					<div className="atlas-eyebrow" style={SECTION}>Past subscriptions</div>
					<Card style={{ padding: 0, overflow: 'hidden', marginBottom: 20 }}>
						{pastSubs.map((s, i) => (
							<div key={s.stripe_subscription_id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '14px 23px', borderTop: i ? '1px solid var(--a-border)' : 'none' }}>
								<div>
									<div style={ROW_TITLE}>{subLabel(s)} <span style={{ color: 'var(--a-faint)', fontWeight: 400 }}>· {s.subscription_status}</span></div>
									<div style={META}>Ended {fmtISO(s.subscription_cancel_at ?? s.subscription_current_period_end)}</div>
								</div>
							</div>
						))}
					</Card>
				</>
			)}

			<div className="atlas-eyebrow" style={SECTION}>Billing history</div>
			{invoices.isLoading ? <Loading />
				: invoices.error ? <Card><div style={{ fontSize: 13, color: 'var(--a-faint)' }}>Couldn&apos;t load billing history. Please try again.</div></Card>
					: rows.length === 0 ? <Card><div style={{ fontSize: 13, color: 'var(--a-faint)' }}>No invoices yet.</div></Card>
						: (
							<Card style={{ padding: 0, overflow: 'hidden' }}>
								{rows.map((inv, i) => (
									<div key={inv.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '14px 23px', borderTop: i ? '1px solid var(--a-border)' : 'none' }}>
										<div>
											<div style={ROW_TITLE}><span style={{ fontFamily: 'var(--a-mono)', fontSize: 12 }}>{fmtMoney(inv.amount_paid, inv.currency)}</span> <span style={{ color: 'var(--a-faint)', fontWeight: 400 }}>· {inv.status ?? '—'}</span></div>
											<div style={META}>{fmtDate(inv.created)}{inv.number ? ` · ${inv.number}` : ''}</div>
										</div>
										{inv.hosted_invoice_url && <Action icon={<ExternalLink />} href={inv.hosted_invoice_url} external>View</Action>}
									</div>
								))}
							</Card>
						)}
		</Screen>
	);
}
