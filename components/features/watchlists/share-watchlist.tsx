'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { toast } from 'sonner';
import { Users, X } from 'lucide-react';
import { Button } from '@/components/atlas';
import { Modal } from '@/components/atlas/patterns/modal';
import { apiRequest } from '@/lib/query-client';
import { qk } from '@/lib/query-keys';

/**
 * Share a company watchlist, read-only, with other Atlas users by email. They are told in Atlas
 * (a notification) and see it under Watchlists › Shared with you. The owner can remove anyone.
 */
interface Person { profile_id: string; email: string; name: string | null }

export function ShareWatchlistDialog({ id, name, onClose }: { id: string; name: string; onClose: () => void }) {
	const { data, error, isLoading, mutate } = useSWR<{ data: Person[] }>(qk.userWatchlists.shares(id));
	const [removing, setRemoving] = useState<string | null>(null);
	const people = data?.data ?? [];
	const [email, setEmail] = useState('');
	const [busy, setBusy] = useState(false);

	const share = async () => {
		const to = email.trim();
		if (!to) return;
		setBusy(true);
		try {
			await apiRequest('POST', `/api/user-watchlists/${id}/shares`, { email: to });
			toast.success(`Shared with ${to}.`);
			setEmail('');
			await mutate();
		} catch (e) { toast.error((e as Error).message); }
		finally { setBusy(false); }
	};
	const remove = async (p: Person) => {
		if (removing) return;
		setRemoving(p.profile_id);
		try {
			await apiRequest('DELETE', `/api/user-watchlists/${id}/shares/${p.profile_id}`);
			toast.success(`${p.name ?? p.email} no longer has access.`);
			await mutate();
		} catch (e) { toast.error((e as Error).message); }
		finally { setRemoving(null); }
	};

	return (
		<Modal open onOpenChange={(o) => { if (!o) onClose(); }} icon={<Users size={16} />} title={`Share “${name}”`}
			footer={<Button variant="outline" onClick={onClose}>Done</Button>}>
			<p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--a-muted)' }}>
				People you share with can see this watchlist&rsquo;s companies and raises, read-only. Your stages and notes stay private.
			</p>
			<form style={{ display: 'flex', gap: 8 }} onSubmit={(e) => { e.preventDefault(); void share(); }}>
				<input className="atlas-input" type="email" required placeholder="Their Atlas email" aria-label="Email to share with" value={email}
					onChange={(e) => setEmail(e.target.value)} style={{ flex: 1, minWidth: 0 }} />
				<Button type="submit" disabled={busy || !email.trim()}>{busy ? 'Sharing…' : 'Share'}</Button>
			</form>
			<div style={{ marginTop: 16, display: 'grid', gap: 8 }}>
				{isLoading ? <p style={{ margin: 0, fontSize: 13, color: 'var(--a-muted)' }}>Loading…</p>
					: error ? <p style={{ margin: 0, fontSize: 13, color: 'var(--a-muted)' }}>Couldn&rsquo;t load who has access. Close and open this again.</p>
					: people.length === 0 ? <p style={{ margin: 0, fontSize: 13, color: 'var(--a-muted)' }}>Not shared with anyone yet.</p>
					: people.map((p) => (
						<div key={p.profile_id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
							<span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
								{p.name ? <><strong>{p.name}</strong> <span style={{ color: 'var(--a-muted)' }}>{p.email}</span></> : p.email}
							</span>
							<button type="button" className="atlas-view-toggle__btn has-tip" data-tip="Remove access" aria-label={`Remove ${p.email}`} disabled={removing !== null} onClick={() => void remove(p)}>
								<X size={14} aria-hidden="true" />
							</button>
						</div>
					))}
			</div>
		</Modal>
	);
}
