'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { useAuthSession } from '@/hooks/use-auth-session';
import { getUserType, useUserProfile } from '@/hooks/use-user-profile';
import './announcement-bar.css';

/**
 * The site-wide announcement, the same one sportstechx.com and Playmakers show
 * (landing: components/announcement-bar.tsx, lib/content.ts `announcement`).
 * Give the next announcement a new `id` and it shows again, even to people who
 * closed this one; set it to null to switch the banner off.
 */
export const announcement: { id: string; label: string; text: string; cta: string; href: string } | null = {
	// A new id shows it again, even to people who closed the Football report one.
	id: 'global-sportstech-vc-report-2026',
	label: 'New Report Alert!',
	text: 'Our Global SportsTech VC Report 2026 is out now.',
	cta: 'Access Now →',
	href: '/reports/gstvcr26',
};

/**
 * On /solutions the announcement gives way to a launch offer (VC Report launch,
 * 4 Dec, item 3b): for Explore users and signed-out visitors only, never for
 * Raise or Scout users, and gone after 23 Dec by itself. Set to null to drop it.
 */
export const offer: { id: string; path: string; label: string; text: ReactNode; until: string } | null = {
	id: 'atlas20-vc-report-launch',
	path: '/solutions',
	label: 'VC Report launch offer:',
	text: <>use code <strong>ATLAS20</strong> at checkout for 20% off Raise or Scout, until 23 Dec.</>,
	// End of 23 Dec, Berlin time.
	until: '2026-12-24T00:00:00+01:00',
};
const offerLive = () => !!offer && Date.now() < Date.parse(offer.until);

/** Where a closed announcement is remembered: the id of the one closed. A
 *  per-device display preference, like the theme (see no-browser-only rule's
 *  device-only list); signed-out visitors have no account to store it on.
 *  The offer has its own key, so closing one never hides the other. */
const KEY = 'stx-announcement-closed';
const OFFER_KEY = 'stx-offer-closed';
/** Set on <html> while no banner shows; the CSS keys off it. */
const OFF = 'data-announce-off';

/**
 * Runs in <head> before paint, so a visitor who closed it never sees it flash in.
 * On the offer's page it checks the offer instead (closed, or past its date).
 */
export const ANNOUNCE_PREPAINT = (() => {
	const off = `document.documentElement.setAttribute(${JSON.stringify(OFF)},'')`;
	const announceClosed = announcement ? `localStorage.getItem(${JSON.stringify(KEY)})===${JSON.stringify(announcement.id)}` : 'true';
	const offerClosed = offer
		? `(Date.now()>=${Date.parse(offer.until)}||localStorage.getItem(${JSON.stringify(OFFER_KEY)})===${JSON.stringify(offer.id)})`
		: 'true';
	const onOfferPage = offer ? `location.pathname===${JSON.stringify(offer.path)}` : 'false';
	return `(function(){try{if(/[?&]pdf=true(&|$)/.test(location.search)||(${onOfferPage}?${offerClosed}:${announceClosed}))${off}}catch(e){}})();`;
})();

const readClosed = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };

/**
 * The banner across the top of every Atlas page until the visitor closes it.
 *
 * `root` (app/layout.tsx): at the very top of pages without the app shell. It
 * keeps two vars on <html> for things pinned to the viewport top (the landing
 * nav, the auth theme toggle, the benchmark report menu): `--announce-h` (its
 * height) and `--announce-vis` (how much of it is still on screen as the page
 * scrolls). Hidden by CSS on pages that render the shell.
 * `page` (landing MobileMenuShell): inside the sliding landing page, so it moves
 * with the page when the mobile drawer opens (as on sportstechx.com); the root
 * copy is hidden there.
 * `shell` (AtlasShell): inside the app's main column, under the phone top bar
 * and above the navbar, so it never adds to the shell's full-height layout.
 */
export function AnnouncementBar({ placement = 'root' }: { placement?: 'root' | 'page' | 'shell' }) {
	const ref = useRef<HTMLDivElement>(null);
	const pathname = usePathname();
	const [closed, setClosed] = useState<string | null>(null);

	// The offer's page shows the offer (or nothing) instead of the announcement.
	const onOfferPage = !!offer && pathname === offer.path;
	const { sessionValid, loading: authLoading } = useAuthSession();
	const { data: profile, isLoading: profileLoading } = useUserProfile();
	// Explore users and signed-out visitors only; nothing until the tier is known,
	// so a Raise or Scout user never sees it flash in.
	const tierKnown = !authLoading && !(sessionValid && profileLoading);
	const offerFor = tierKnown && (!sessionValid || getUserType(profile) === 'explore');
	const msg = onOfferPage
		? (offer && offerLive() && offerFor ? { kind: 'offer' as const, id: offer.id } : null)
		: (announcement ? { kind: 'announcement' as const, id: announcement.id } : null);

	// The admin editor's preview frame shows the report alone, and the page
	// the announcement points to doesn't advertise itself.
	const onTarget = !!announcement && !onOfferPage && (pathname === announcement.href || !!pathname?.startsWith(`${announcement.href}/`));
	const hidden = !msg || closed === msg.id || onTarget || pathname?.startsWith('/report-preview');

	// Moving between pages (client-side) can switch between the announcement
	// and the offer, each closed or not: keep the <html> flag in step.
	useEffect(() => {
		if (!offer) return;
		const root = document.documentElement;
		const isClosed = onOfferPage
			? !offerLive() || readClosed(OFFER_KEY) === offer.id
			: !announcement || readClosed(KEY) === announcement.id;
		if (isClosed) root.setAttribute(OFF, '');
		else root.removeAttribute(OFF);
	}, [onOfferPage]);

	useEffect(() => {
		const el = ref.current;
		if (placement === 'shell') return;
		const root = document.documentElement;
		// Hidden here (e.g. arrived on the report by client-side navigation):
		// zero the vars so nothing pinned to the top keeps a gap for it.
		if (!el) { root.style.setProperty('--announce-h', '0px'); root.style.setProperty('--announce-vis', '0px'); return; }
		let frame = 0;
		const sync = () => {
			frame = 0;
			// A copy hidden by CSS (the root one on landing / shell pages) has no boxes: leave the vars to the one showing.
			if (!root.hasAttribute(OFF) && el.getClientRects().length === 0) return;
			const h = root.hasAttribute(OFF) ? 0 : el.offsetHeight;
			root.style.setProperty('--announce-h', `${h}px`);
			// From its own box, not window.scrollY: on most pages <body> is the scroller, not the window.
			root.style.setProperty('--announce-vis', `${h ? Math.max(0, Math.min(h, el.getBoundingClientRect().bottom)) : 0}px`);
		};
		const onScroll = () => { if (!frame) frame = requestAnimationFrame(sync); };
		sync();
		const ro = new ResizeObserver(sync);
		ro.observe(el);
		document.addEventListener('scroll', onScroll, { capture: true, passive: true });
		return () => { ro.disconnect(); document.removeEventListener('scroll', onScroll, { capture: true }); if (frame) cancelAnimationFrame(frame); };
	}, [placement, hidden]);

	if (hidden || !msg) return null;

	const close = () => {
		try { localStorage.setItem(msg.kind === 'offer' ? OFFER_KEY : KEY, msg.id); } catch { /* storage blocked: closed for this page view */ }
		const root = document.documentElement;
		root.setAttribute(OFF, '');
		root.style.setProperty('--announce-h', '0px');
		root.style.setProperty('--announce-vis', '0px');
		// The landing nav docks on scroll position; tell it the top just moved.
		window.dispatchEvent(new Event('scroll'));
		setClosed(msg.id);
	};

	return (
		<div ref={ref} role="region" aria-label="Announcement" className={`announce announce--${placement}`}>
			<div className="announce__inner">
				{msg.kind === 'offer' ? (
					<p className="announce__text">
						<strong>{offer!.label}</strong> {offer!.text}
					</p>
				) : (
					<>
						<p className="announce__text">
							<strong>{announcement!.label}</strong> {announcement!.text}
						</p>
						<a href={announcement!.href} className="announce__cta">{announcement!.cta}</a>
					</>
				)}
			</div>
			<button type="button" onClick={close} aria-label="Close announcement" className="announce__close">
				<X size={18} aria-hidden />
			</button>
		</div>
	);
}
