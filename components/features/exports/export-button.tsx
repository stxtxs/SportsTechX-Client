'use client';

import { useMemo, useState } from 'react';
import { Download, Lock } from 'lucide-react';
import { Button } from '@/components/atlas';
import { ExportModal } from './export-modal';
import { getUserType, useUserProfile } from '@/hooks/use-user-profile';
import { PLANS_PATH } from '@/lib/routes';
import { LOCK_HOVER } from '@/components/atlas/patterns/lock-mark';

/**
 * The Export affordance for a catalog list.
 *
 * Every list already builds a `params` memo for its SWR key, so this takes that
 * object and strips what the export must not inherit: pagination (the export
 * has its own row cap), sort (the server orders deterministically), and `q`
 * (passed separately, because the server searches rather than filters on it).
 *
 * One component rather than a button plus state plus a conditionally mounted
 * modal in five list files.
 */
const OMIT = new Set(['page', 'limit', 'sort', 'q']);

export function ExportButton({ entity, search, params, ids, size = 'sm' }: {
	entity: string;
	/** The list's live (debounced) search term. */
	search?: string | null;
	/** The list's SWR params — filters are taken from here. */
	params: Record<string, unknown>;
	/** Export exactly these rows (a watchlist) instead of the filtered table. */
	ids?: string[];
	/** Full height beside other full-height controls (a watchlist's row). */
	size?: 'sm' | 'md';
}) {
	const [open, setOpen] = useState(false);
	const { data: profile } = useUserProfile();
	const filters = useMemo(
		() => Object.fromEntries(Object.entries(params).filter(([k]) => !OMIT.has(k))),
		[params],
	);
	// CSV export is part of Raise and Scout, not Explore: Explore sees the
	// locked Export, which opens the Solutions page. The server should refuse
	// Explore exports too (backend note).
	if (getUserType(profile) === 'explore') {
		return (
			<span title={LOCK_HOVER}>
				<Button size={size === 'sm' ? 'sm' : undefined} variant="outline" href={PLANS_PATH}><Lock size={13} /><span className="atlas-btn__label">Export</span></Button>
			</span>
		);
	}
	return (
		<>
			<Button size={size === 'sm' ? 'sm' : undefined} variant="outline" onClick={() => setOpen(true)}><Download size={13} /><span className="atlas-btn__label">Export</span></Button>
			{open && (
				<ExportModal entity={entity} search={search?.trim() || null} filters={filters} ids={ids} onClose={() => setOpen(false)} />
			)}
		</>
	);
}
