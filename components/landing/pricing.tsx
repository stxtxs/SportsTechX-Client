'use client';

/* eslint-disable @next/next/no-img-element */
import { useState, type CSSProperties } from 'react';
import { Check } from 'lucide-react';
import { ATLAS_LINKS, SOLUTIONS, type SolutionId } from '@/components/landing/atlas-solutions';
import { SolutionsTable } from '@/components/features/plans/solutions-table';
import { CARDS_NOTE, PRICING_SUBLINE, SOLUTION_COPY, ctaVars } from '@/lib/solutions';
import { creditsText, periodText, priceText, type PlanPrices } from '@/lib/plan-prices';

type Plan = {
	id: SolutionId;
	cta: { label: string; href: string };
	/** Raise's card keeps its darker border; every card button looks the same (3.9). */
	featured?: boolean;
	/** Raise: guarantee line. Scout: secondary demo link. */
	extra?: { label: string; href?: string };
};

/**
 * Audience, description and card lines come from `lib/solutions.ts`, prices and credits from the
 * plan rows (`lib/plan-prices.ts`), both shared with the app.
 */
const PLANS: Plan[] = [
	{
		id: 'explore',
		cta: { label: 'Sign up for free', href: ATLAS_LINKS.signup },
	},
	{
		id: 'raise',
		cta: { label: 'Get Atlas Raise', href: ATLAS_LINKS.raiseCheckout },
		featured: true,
		extra: { label: '30-day money-back guarantee' },
	},
	{
		id: 'scout',
		cta: { label: 'Get Atlas Scout', href: ATLAS_LINKS.scoutCheckout },
		extra: { label: 'or book a demo →', href: ATLAS_LINKS.bookDemo },
	},
];

/**
 * Pricing: three solution cards, a note on credits and prices, and a
 * collapsible table of what each solution includes (closed by default).
 */
export function Pricing({ prices }: { prices: PlanPrices }) {
	const [compare, setCompare] = useState(false);
	return (
		<section className="lp-pricing" id="pricing">
			<div className="lp-inner">
				<h2 className="lp-display lp-section-title">Pricing</h2>
				<p className="lp-pricing-sub">{PRICING_SUBLINE}</p>

				<div className="lp-plans">
					{PLANS.map((p) => {
						const s = SOLUTIONS.find((x) => x.id === p.id)!;
						const copy = SOLUTION_COPY[p.id];
						const plan = prices[p.id];
						const credits = plan && creditsText(plan);
						return (
							<div
								key={p.id}
								className={`lp-plan${p.featured ? ' lp-plan--featured' : ''}`}
								style={{ '--sol': s.colour, '--sol-fill': s.fill } as CSSProperties}
							>
								<div>
									<p className="lp-plan-aud">{copy.audience}</p>
									<span className="lp-plan-brand" role="img" aria-label={`Atlas ${s.name}`}>
										<img src="/landing/atlas-wordmark-dark.svg" alt="" />
										<em>{s.name}</em>
									</span>
									<p className="lp-plan-pitch">{copy.description}</p>
								</div>
								<div>
									<p className="lp-display lp-plan-price">{plan ? priceText(plan) : '—'}</p>
									<p className="lp-plan-period">{plan ? periodText(plan) : ''}</p>
								</div>
								<div className="lp-plan-credits">
									<p className="lp-plan-credits-n">{credits?.n}</p>
									<p className="lp-plan-credits-unit">{credits?.unit}</p>
									<p className="lp-plan-credits-note">{credits?.note}</p>
								</div>
								{copy.points.length > 0 && (
									<ul className="lp-plan-ticks">
										{copy.points.map((t) => (
											<li key={t}>
												<Check aria-hidden size={18} strokeWidth={2.25} />
												{t}
											</li>
										))}
									</ul>
								)}
								<div className="lp-plan-foot">
									<a
										className={`lp-plan-cta${p.id === 'explore' ? '' : ' lp-plan-cta--fill'}`}
										style={p.id === 'explore' ? undefined : ctaVars(p.id)}
										href={p.cta.href}
									>
										{p.cta.label}
									</a>
									{p.extra &&
										(p.extra.href ? (
											<a className="lp-plan-extra" href={p.extra.href} target="_blank" rel="noreferrer">
												{p.extra.label}
											</a>
										) : (
											<p className="lp-plan-extra">{p.extra.label}</p>
										))}
								</div>
							</div>
						);
					})}
				</div>

				<p className="lp-plans-note">{CARDS_NOTE}</p>

				<div className="lp-compare">
					<button
						type="button"
						className="lp-compare-toggle"
						aria-expanded={compare}
						aria-controls={compare ? 'lp-compare-table' : undefined}
						onClick={() => setCompare((v) => !v)}
					>
						<span className="lp-display lp-compare-title">What each solution includes</span>
						<span aria-hidden className="lp-compare-icon">
							{compare ? '−' : '+'}
						</span>
					</button>
					{compare && (
						<div className="lp-compare-scroll" id="lp-compare-table">
							<SolutionsTable className="lp-compare-table" prices={prices} />
						</div>
					)}
				</div>
			</div>
		</section>
	);
}
