import type { Metadata } from 'next';

const TITLE = 'Global SportsTech VC Report 2026';
const DESCRIPTION = 'Five years of sports tech funding and M&A, 2022 to October 2026: where the money went, the unicorns, three trends shaping the market and the prediction-market boom. Live data from Atlas by SportsTechX.';

/* Share image: ./opengraph-image.png (Next.js file convention) overrides the generic Atlas one. */
export const metadata: Metadata = {
	title: TITLE,
	description: DESCRIPTION,
	alternates: { canonical: '/reports/gstvcr26' },
	openGraph: { type: 'article', siteName: 'Atlas by SportsTechX', url: '/reports/gstvcr26', title: TITLE, description: DESCRIPTION },
	twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

export default function Layout({ children }: { children: React.ReactNode }) {
	return children;
}
