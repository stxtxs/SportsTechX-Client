import type { MetadataRoute } from 'next';
import { SITE_URL as BASE } from './layout';

/**
 * Public marketing pages, plus one public search-engine teaser per company
 * (/company/[slug]), investor (/investor/[slug]) and program or event
 * (/ecosystem/[slug]); slugs from GET /api/public/{companies,investors,ecosystem}.
 * A failed fetch leaves that list out for a day rather than failing the sitemap.
 *
 * Deliberately excluded: /w/[token] (shared watchlist links must never be
 * indexed), /login, /forgot-password, /reset-password, /auth and everything
 * under the authed app. See PUBLIC_PATHS in lib/supabase/middleware.ts.
 */
export const revalidate = 86400;

/** One public page per row of a GET /api/public/<api> slug list, at /<page>/<slug>. */
async function entities(api: string, page: string): Promise<MetadataRoute.Sitemap> {
  try {
    const r = await fetch(`${process.env.BACKEND_URL}/api/public/${api}`, { next: { revalidate }, signal: AbortSignal.timeout(15000) });
    if (!r.ok) return [];
    const rows = (await r.json()) as Array<{ slug: string; updated_at: string }>;
    return rows.map((c) => ({ url: `${BASE}/${page}/${encodeURIComponent(c.slug)}`, lastModified: c.updated_at, changeFrequency: 'monthly', priority: 0.6 }));
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [
    { url: BASE, changeFrequency: 'weekly', priority: 1 },
    { url: `${BASE}/signup`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/terms-of-service`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/privacy-policy`, changeFrequency: 'yearly', priority: 0.3 },
    ...(await Promise.all([entities('companies', 'company'), entities('investors', 'investor'), entities('ecosystem', 'ecosystem')])).flat(),
  ];
}
