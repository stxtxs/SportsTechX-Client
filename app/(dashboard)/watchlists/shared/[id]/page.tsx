'use client';

import { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import useSWR from 'swr';
import { toast } from 'sonner';
import { ArrowUpLeft, LogOut } from 'lucide-react';
import { Action, Empty, Loading, Screen, SectionHeader } from '@/components/atlas';
import { CompanyTable } from '@/components/features/market/market-companies';
import { useSavedCompanyIds } from '@/components/features/watchlists/use-company-watchlists';
import { SAVED_LIMIT as DEALFLOW_LIMIT, RaiseCard } from '@/components/scout/deal-flow';
import type { DealRow } from '@/components/scout/deal-types';
import { getUserType, useCanSeeFundraising, useUserProfile } from '@/hooks/use-user-profile';
import { apiRequest } from '@/lib/query-client';
import { useConfirm } from '@/components/ui/confirm-dialog';
import { refreshWatchlists } from '@/lib/invalidate';
import { qk } from '@/lib/query-keys';
import { companyHref, hrefOf } from '@/lib/routes';
import type { CompanyListItem as Company } from '@/types/api';
import '@/components/features/market/market.css';
import '@/components/features/watchlists/watchlists.css';

/**
 * Watchlists › Shared with you › one list: someone else's company watchlist, read-only. Companies
 * show as this user's plan allows; the owner's stages and notes are not shared.
 */
export default function SharedWatchlistPage() {
	const id = String(useParams().id);
	const router = useRouter();
	const { data: meta, error } = useSWR<{ name: string; description: string | null; owner_name: string | null }>(qk.userWatchlists.shared(id));
	const { data: cos, isLoading } = useSWR<{ data: Array<{ id: string }> }>(meta ? qk.userWatchlists.sharedCompanies(id) : null);
	const ids = (cos?.data ?? []).map((c) => c.id);
	const fullQ = useSWR<{ data: Company[] }>(ids.length ? qk.companies.list({ ids: ids.join(','), limit: 100, page: 1, sort: 'name' }) : null);
	const full = useMemo(() => fullQ.data?.data ?? [], [fullQ.data]);
	const savedIds = useSavedCompanyIds();
	const canSeeRaising = useCanSeeFundraising();
	const { data: profile } = useUserProfile();
	const scout = getUserType(profile) === 'scout';
	const { data: raiseIds } = useSWR<{ data: string[] }>(meta && scout ? qk.userWatchlists.sharedRaises(id) : null);
	const rIds = raiseIds?.data ?? [];
	const { data: raises } = useSWR<{ data: DealRow[] }>(rIds.length ? qk.scout.dealflow({ tab: 'all', limit: DEALFLOW_LIMIT, ids: rIds.slice(0, DEALFLOW_LIMIT).join(',') }) : null);

	const confirm = useConfirm();
	const leave = async () => {
		if (!(await confirm({ title: `Leave “${meta?.name ?? 'this watchlist'}”?`, description: 'It disappears from your Watchlists. The owner would have to share it with you again.', confirmLabel: 'Leave', cancelLabel: 'Cancel', destructive: true }))) return;
		try {
			await apiRequest('DELETE', `/api/user-watchlists/shared/${id}`);
			toast.success('Removed from your watchlists.');
			void refreshWatchlists();
			router.push(hrefOf('watchlists'));
		} catch (e) { toast.error((e as Error).message); }
	};

	return (
		<Screen>
			<SectionHeader />
			{error ? <Empty>{(error as { status?: number }).status === 404 ? 'This watchlist isn’t shared with you any more.' : 'We couldn’t load this watchlist. Please try again.'}</Empty> : !meta ? <Loading /> : (
				<>
					<div className="atlas-wl-top">
						<div className="atlas-wl-top__back"><Action icon={<ArrowUpLeft />} href={hrefOf('watchlists')}>Back</Action></div>
						<div className="atlas-wl-bar">
							<div className="atlas-wl-bar__id">
								<span className="atlas-wl-bar__name" style={{ cursor: 'default' }}>{meta.name}</span>
								<span className="atlas-wl-bar__count">Shared by {meta.owner_name ?? 'an Atlas user'} · read-only</span>
							</div>
							<div className="atlas-wl-bar__actions">
								<Action icon={<LogOut />} onClick={() => void leave()}>Leave</Action>
							</div>
						</div>
					</div>
					{(raises?.data ?? []).length > 0 && (
						<section style={{ marginBottom: 28 }} aria-label="Raises in this watchlist">
							<h2 className="scout-df__title" style={{ fontSize: 16, margin: '0 0 12px' }}>Raises</h2>
							<div className="scout-df__grid">{raises!.data.map((d) => <RaiseCard key={d.id} d={d} />)}</div>
						</section>
					)}
					{isLoading ? <Loading /> : ids.length === 0 ? <Empty>No companies in this watchlist yet.</Empty>
						: <CompanyTable rows={full} hrefFor={(c) => companyHref(c.slug ?? c.id)} savedIds={savedIds} canSeeRaising={canSeeRaising} />}
				</>
			)}
		</Screen>
	);
}
