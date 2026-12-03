import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Logo } from '@/components/atlas/patterns/entity-logo';
import '@/components/atlas/styles/tokens.css';

/**
 * `/ecosystem/[slug]` — the public, search-engine page for one program or event.
 * Same pattern as /company/[slug]: everyone gets the teaser from the public API
 * (GET /api/public/ecosystem/:slug: name, description, type, HQ, sports, event
 * dates, similar entries); the full drawer at /programs?program=<id> or
 * /events?event=<id> needs a sign-in. (`/programs` and `/events` are private
 * prefixes, hence one neutral prefix here.) ISR, cached for a day.
 */
export const revalidate = 86400;
/** No pages at build time; each is rendered on its first visit, then served from the cache (ISR). */
export const generateStaticParams = async (): Promise<Array<{ slug: string }>> => [];

interface Card { name: string; slug: string; website: string | null; entity_type: string; category: string | null; hq_country: string | null }
interface Teaser extends Card {
	id: string; description: string | null; founded_year: number | null; hq_city: string | null;
	start_date?: string | null; end_date?: string | null; mode?: string | null; sports: string[]; similar: Card[];
}

async function load(slug: string): Promise<Teaser | null> {
	const r = await fetch(`${process.env.BACKEND_URL}/api/public/ecosystem/${encodeURIComponent(slug)}`, { next: { revalidate }, signal: AbortSignal.timeout(8000) });
	if (r.status === 404) return null;
	if (!r.ok) throw new Error(`ecosystem teaser ${r.status}`);
	return (await r.json()) as Teaser;
}

const isEvent = (c: Card) => c.entity_type === 'event';
const kind = (c: Card) => c.category ?? (isEvent(c) ? 'Event' : 'Program');
const MODE: Record<string, string> = { in_person: 'In person', virtual: 'Virtual', hybrid: 'Hybrid' };
const ATTENDANCE: Record<string, string> = { in_person: 'Offline', virtual: 'Online', hybrid: 'Mixed' };
const place = (c: { hq_city?: string | null; hq_country: string | null }) => [c.hq_city, c.hq_country].filter(Boolean).join(', ');
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const dates = (c: Teaser) => (c.start_date ? (c.end_date && c.end_date !== c.start_date ? `${day(c.start_date)} – ${day(c.end_date)}` : day(c.start_date)) : null);
const summary = (c: Teaser) => {
	const d = c.description?.replace(/\s+/g, ' ').trim();
	if (d) return d.length > 160 ? `${d.slice(0, 157).replace(/\s+\S*$/, '')}…` : d;
	return `${c.name}, ${kind(c)}${place(c) ? ` in ${place(c)}` : ''}${dates(c) ? `, ${dates(c)}` : ''}. On Atlas by SportsTechX.`;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
	const { slug } = await params;
	const c = await load(slug).catch(() => null);
	if (!c) return { title: 'Not found', robots: { index: false } };
	const title = `${c.name} · ${kind(c)} | Sports tech ${isEvent(c) ? 'event' : 'program'}`;
	const path = `/ecosystem/${c.slug}`;
	return {
		title, description: summary(c),
		alternates: { canonical: path },
		openGraph: { type: 'website', siteName: 'Atlas by SportsTechX', url: path, title, description: summary(c), images: [{ url: '/opengraph-image.png', width: 1200, height: 630, alt: 'Atlas by SportsTechX' }] },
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
	const full = isEvent(c) ? `/events?event=${c.id}` : `/programs?program=${c.id}`;
	const url = c.website && (c.website.startsWith('http') ? c.website : `https://${c.website}`);
	const address = c.hq_country && { '@type': 'PostalAddress', ...(c.hq_city && { addressLocality: c.hq_city }), addressCountry: c.hq_country };
	const jsonLd = isEvent(c) && c.start_date
		? {
			'@context': 'https://schema.org', '@type': 'Event', name: c.name, startDate: c.start_date,
			...(c.end_date && { endDate: c.end_date }),
			...(url && { url }),
			...(c.description && { description: c.description }),
			...(c.mode && ATTENDANCE[c.mode] && { eventAttendanceMode: `https://schema.org/${ATTENDANCE[c.mode]}EventAttendanceMode` }),
			...(c.mode === 'virtual'
				? url && { location: { '@type': 'VirtualLocation', url } }
				: address && { location: { '@type': 'Place', name: place(c), address } }),
		}
		: {
			'@context': 'https://schema.org', '@type': 'Organization', name: c.name,
			...(url && { url }),
			...(c.description && { description: c.description }),
			...(c.founded_year && { foundingDate: String(c.founded_year) }),
			...(address && { address }),
		};
	const facts = [kind(c), dates(c), c.mode && MODE[c.mode], place(c), c.founded_year && `Founded ${c.founded_year}`].filter(Boolean);

	return (
		<main className="atlas" style={{ minHeight: '100dvh', background: 'var(--a-page)', color: 'var(--a-ink)', padding: '40px 16px' }}>
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
			<div style={{ maxWidth: 820, margin: '0 auto', display: 'grid', gap: 20 }}>
				<Link href="/" style={{ color: 'var(--a-muted)', fontSize: 13, textDecoration: 'none' }}>Atlas by SportsTechX</Link>

				<section style={panel}>
					<div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
						<Logo co={c} size={64} />
						<div style={{ minWidth: 0 }}>
							<h1 style={{ margin: 0, fontSize: 28, lineHeight: 1.2 }}>{c.name}</h1>
							{facts.length > 0 && <p style={{ margin: '6px 0 0', color: 'var(--a-muted)', fontSize: 14 }}>{facts.join(' · ')}</p>}
						</div>
					</div>
					{c.description && <p style={{ margin: '20px 0 0', lineHeight: 1.65, fontSize: 15, whiteSpace: 'pre-line' }}>{c.description}</p>}
					{c.sports.length > 0 && (
						<div style={{ marginTop: 18 }}>
							<h2 style={{ fontSize: 13, fontWeight: 600, color: 'var(--a-muted)', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '.04em' }}>Sports</h2>
							<div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{c.sports.map((s) => <span key={s} style={chip}>{s}</span>)}</div>
						</div>
					)}
				</section>

				<section style={panel}>
					<h2 style={{ margin: 0, fontSize: 18 }}>See {c.name} on Atlas</h2>
					<p style={{ margin: '8px 0 16px', color: 'var(--a-muted)', lineHeight: 1.6 }}>
						{isEvent(c)
							? 'Full event details and every upcoming sports tech event in one calendar.'
							: 'Program terms, cohorts and alumni companies, and every sports tech accelerator and incubator.'}{' '}
						Atlas is SportsTechX&apos;s intelligence platform for the sports technology industry.
					</p>
					<div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
						<Link href={full} style={btn(true)} rel="nofollow">Sign in to view</Link>
						<Link href={`/signup?redirectTo=${encodeURIComponent(full)}`} style={btn(false)} rel="nofollow">Create a free account</Link>
					</div>
				</section>

				{c.similar.length > 0 && (
					<section style={panel}>
						<h2 style={{ margin: '0 0 14px', fontSize: 18 }}>Similar {isEvent(c) ? 'events' : 'programs'}</h2>
						<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))', gap: 10 }}>
							{c.similar.map((s) => (
								<Link key={s.slug} href={`/ecosystem/${s.slug}`} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: 10, borderRadius: 10, border: '1px solid var(--a-border)', color: 'var(--a-ink)', textDecoration: 'none' }}>
									<Logo co={s} size={36} />
									<span style={{ minWidth: 0 }}>
										<span style={{ display: 'block', fontWeight: 600, fontSize: 14 }}>{s.name}</span>
										<span style={{ display: 'block', color: 'var(--a-muted)', fontSize: 12 }}>{[s.category, s.hq_country].filter(Boolean).join(' · ')}</span>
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
