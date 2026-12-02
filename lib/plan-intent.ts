/**
 * The paid solution someone set out to buy before signing up: a landing page
 * "Get Atlas Raise / Scout" (6.7), or a Scout user choosing Raise (or the other
 * way round, 6.5). Saved by /signup?plan=; once the new account reaches the plan
 * step it goes straight to that solution's payment. Cleared when used, on
 * logout, and by a plain sign-up, so it never follows someone else.
 *
 * Kept in this browser only, for a day, so it survives the sign-up form, the
 * email confirmation link and Google sign-in without touching the auth
 * callback. If it's missing (another browser, cleared storage), the plan step
 * simply shows the normal choice.
 */
export type PaidSolution = 'raise' | 'scout';

const KEY = 'atlas:plan-intent';
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

export const isPaidSolution = (v: unknown): v is PaidSolution => v === 'raise' || v === 'scout';

export function savePlanIntent(plan: PaidSolution): void {
	try { window.localStorage.setItem(KEY, JSON.stringify({ plan, at: Date.now() })); } catch { /* private window: not remembered */ }
}

export function readPlanIntent(): PaidSolution | null {
	try {
		const raw = window.localStorage.getItem(KEY);
		if (!raw) return null;
		const { plan, at } = JSON.parse(raw) as { plan?: unknown; at?: number };
		if (!isPaidSolution(plan) || typeof at !== 'number' || Date.now() - at > MAX_AGE_MS) { clearPlanIntent(); return null; }
		return plan;
	} catch {
		return null;
	}
}

export function clearPlanIntent(): void {
	try { window.localStorage.removeItem(KEY); } catch { /* nothing stored */ }
}
