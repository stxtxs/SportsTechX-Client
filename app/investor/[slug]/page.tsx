import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Logo } from '@/components/atlas/patterns/entity-logo';
import '@/components/atlas/styles/tokens.css';

/**
 * `/investor/[slug]` — the public, search-engine page for one investor. Same
 * pattern as /company/[slug]: everyone gets the teaser from the public API
 * (GET /api/public/investors/:slug: name, description, category, HQ, thesis
 * sectors and sports, similar investors); the full profile at /investors/[slug]
 * needs a sign-in. Nothing gated is in the HTML. ISR, cached for a day.
 */
export const revalidate = 86400;
/** No pages at build time; each is rendered on its first visit, then served from the cache (ISR). */
export const generateStaticParams = async (): Promise<Array<{ slug: string }>> => [];

interface Card { name: string; slug: string; website: string | null; logo_url: string | null; category: string | null; hq_country: string | null }
interface Teaser extends Card {
	description: string | null; year_launched: number | null; hq_city: string | null;
	is_verified: boolean; sectors: string[]; sports: string[]; similar: Card[];
}

async function load(slug: string): Promise<Teaser | null> {
	const r = await fetch(`${process.env.BACKEND_URL}/api/public/investors/${encodeURIComponent(slug)}`, { next: { revalidate }, signal: AbortSignal.timeout(8000) });
	if (r.status === 404) return null;
	if (!r.ok) throw new Error(`investor teaser ${r.status}`);
	return (await r.json()) as Teaser;
}

// Mirrors CATEGORY_OPTIONS in components/raise/investors.tsx (a client module, so not importable here).
const CATEGORY: Record<string, string> = {
	venture_capital: 'Venture Capital', financial_services: 'Corporate VC', private_equity: 'Private Equity',
	family_investment_office: 'Family Office', sovereign_wealth_fund: 'Sovereign Wealth Fund', angel: 'Angel', other: 'Other',
};
const category = (c: Card) => (c.category ? CATEGORY[c.category] ?? c.category : null);
const place = (c: { hq_city?: string | null; hq_country: string | null }) => [c.hq_city, c.hq_country].filter(Boolean).join(', ');
const logo = (c: Card) => ({ name: c.name, website: c.website, custom_logo_url: c.logo_url });
const summary = (c: Teaser) => {
	const d = c.description?.replace(/\s+/g, ' ').trim();
	if (d) return d.length > 160 ? `${d.slice(0, 157).replace(/\s+\S*$/, '')}…` : d;
	return `${c.name}${category(c) ? `, ${category(c)}` : ''}${place(c) ? ` from ${place(c)}` : ''}. Investor profile on Atlas by SportsTechX.`;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
	const { slug } = await params;
	const c = await load(slug).catch(() => null);
	if (!c) return { title: 'Investor not found', robots: { index: false } };
	const title = `${c.name}${category(c) ? ` · ${category(c)}` : ''} | Sports tech investor`;
	const path = `/investor/${c.slug}`;
	return {
		title, description: summary(c),
		alternates: { canonical: path },
		openGraph: { type: 'profile', siteName: 'Atlas by SportsTechX', url: path, title, description: summary(c), images: [{ url: '/opengraph-image.png', width: 1200, height: 630, alt: 'Atlas by SportsTechX' }] },
		twitter: { card: 'summary_large_image', title, description: summary(c), images: ['/opengraph-image.png'] },
	};
}

const chip: React.CSSProperties = { padding: '4px 10px', borderRadius: 999, border: '1px solid var(--a-border)', background: 'var(--a-surface-2)', fontSize: 13 };
const panel: React.CSSProperties = { background: 'var(--a-surface)', border: '1px solid var(--a-card-border)', borderRadius: 14, padding: 24 };
const btn = (primary: boolean): React.CSSProperties => ({
	display: 'inline-block', padding: '10px 18px', borderRadius: 10, fontWeight: 600, fontSize: 14, textDecoration: 'none',
	background: primary ? 'var(--a-primary)' : 'transparent', color: primary ? 'var(--a-primary-ink)' : 'var(--a-ink)', border: primary ? 'none' : '1px solid var(--a-border)',
});

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
	const c = await load((await params).slug);
	if (!c) notFound();
	const full = `/investors/${c.slug}`;
	const jsonLd = {
		'@context': 'https://schema.org', '@type': 'Organization', name: c.name,
		...(c.website && { url: c.website.startsWith('http') ? c.website : `https://${c.website}` }),
		...(c.logo_url && { logo: c.logo_url }),
		...(c.description && { description: c.description }),
		...(c.year_launched && { foundingDate: String(c.year_launched) }),
		...(c.hq_country && { address: { '@type': 'PostalAddress', ...(c.hq_city && { addressLocality: c.hq_city }), addressCountry: c.hq_country } }),
	};
	const facts = [category(c), place(c), c.year_launched && `Launched ${c.year_launched}`].filter(Boolean);

	return (
		<main className="atlas" style={{ minHeight: '100dvh', background: 'var(--a-page)', color: 'var(--a-ink)', padding: '40px 16px' }}>
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
			<div style={{ maxWidth: 820, margin: '0 auto', display: 'grid', gap: 20 }}>
				<Link href="/" style={{ color: 'var(--a-muted)', fontSize: 13, textDecoration: 'none' }}>Atlas by SportsTechX</Link>

				<section style={panel}>
					<div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
						<Logo co={logo(c)} size={64} />
						<div style={{ minWidth: 0 }}>
							<h1 style={{ margin: 0, fontSize: 28, lineHeight: 1.2 }}>{c.name}</h1>
							{facts.length > 0 && <p style={{ margin: '6px 0 0', color: 'var(--a-muted)', fontSize: 14 }}>{facts.join(' · ')}</p>}
						</div>
					</div>
					{c.description && <p style={{ margin: '20px 0 0', lineHeight: 1.65, fontSize: 15, whiteSpace: 'pre-line' }}>{c.description}</p>}
					{[['Sectors', c.sectors], ['Sports', c.sports]].map(([label, items]) => (items as string[]).length > 0 && (
						<div key={label as string} style={{ marginTop: 18 }}>
							<h2 style={{ fontSize: 13, fontWeight: 600, color: 'var(--a-muted)', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '.04em' }}>{label as string}</h2>
							<div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{(items as string[]).map((s) => <span key={s} style={chip}>{s}</span>)}</div>
						</div>
					))}
				</section>

				<section style={panel}>
					<h2 style={{ margin: 0, fontSize: 18 }}>See the full {c.name} profile on Atlas</h2>
					<p style={{ margin: '8px 0 16px', color: 'var(--a-muted)', lineHeight: 1.6 }}>
						Investment thesis, ticket sizes, portfolio and deals, funds and similar investors. Atlas is SportsTechX&apos;s intelligence platform for the sports technology industry.
					</p>
					<div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
						<Link href={full} style={btn(true)} rel="nofollow">Sign in to view</Link>
						<Link href={`/signup?redirectTo=${encodeURIComponent(full)}`} style={btn(false)} rel="nofollow">Create a free account</Link>
					</div>
				</section>

				{c.similar.length > 0 && (
					<section style={panel}>
						<h2 style={{ margin: '0 0 14px', fontSize: 18 }}>Similar investors</h2>
						<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))', gap: 10 }}>
							{c.similar.map((s) => (
								<Link key={s.slug} href={`/investor/${s.slug}`} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: 10, borderRadius: 10, border: '1px solid var(--a-border)', color: 'var(--a-ink)', textDecoration: 'none' }}>
									<Logo co={logo(s)} size={36} />
									<span style={{ minWidth: 0 }}>
										<span style={{ display: 'block', fontWeight: 600, fontSize: 14 }}>{s.name}</span>
										<span style={{ display: 'block', color: 'var(--a-muted)', fontSize: 12 }}>{[category(s), s.hq_country].filter(Boolean).join(' · ')}</span>
									</span>
								</Link>
							))}
						</div>
					</section>
				)}
			</div>
		</main>
	);
}
