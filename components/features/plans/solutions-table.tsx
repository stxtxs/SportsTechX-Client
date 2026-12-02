import { Fragment } from 'react';
import { Check, Minus } from 'lucide-react';
import { SOLUTIONS_TABLE, SOLUTION_NAME, SOLUTION_ORDER, type SolutionCell, type SolutionGroup, type SolutionKey } from '@/lib/solutions';
import { tableCredits, tablePrice, type PlanPrices } from '@/lib/plan-prices';

/**
 * "What each solution includes", the same table in the app and on the landing
 * page (3.1). Heading rows span the table (3.2); a tick is full access, a short
 * grey word partial access, a dash not included (3.3). Each place styles it
 * through `className` and the `sol-*` classes. Price and Credits open the table
 * once the plan rows are known (lib/plan-prices.ts).
 */
export function SolutionsTable({ className, current, prices }: {
	className: string;
	/** The signed-in viewer's solution, shaded in the app. */
	current?: SolutionKey | null;
	prices?: PlanPrices;
}) {
	const cur = (t: SolutionKey) => (current === t ? 'is-current' : undefined);
	const cells = (f: (k: SolutionKey) => string) => Object.fromEntries(SOLUTION_ORDER.map((k) => [k, f(k)])) as Record<SolutionKey, SolutionCell>;
	const priced = prices && SOLUTION_ORDER.every((k) => prices[k]);
	const groups: SolutionGroup[] = priced
		? [{ rows: [
			{ label: 'Price', cells: cells((k) => tablePrice(prices[k]!)), plain: true },
			{ label: 'Credits', cells: cells((k) => tableCredits(prices[k]!)), plain: true },
		] }, ...SOLUTIONS_TABLE]
		: SOLUTIONS_TABLE;
	return (
		<table className={className}>
			<thead>
				<tr>
					<th scope="col"><span className="sr-only">Feature</span></th>
					{SOLUTION_ORDER.map((t) => <th key={t} scope="col" className={cur(t)}>{SOLUTION_NAME[t]}</th>)}
				</tr>
			</thead>
			<tbody>
				{groups.map((g, gi) => (
					<Fragment key={g.heading ?? gi}>
						{g.heading && (
							<tr className="sol-group">
								<th scope="colgroup" colSpan={SOLUTION_ORDER.length + 1}>{g.heading}</th>
							</tr>
						)}
						{g.rows.map((r) => (
							<tr key={r.label} className={r.plain ? 'sol-plain' : undefined}>
								<th scope="row">{r.label}</th>
								{SOLUTION_ORDER.map((t) => <td key={t} className={cur(t)}><Cell value={r.cells[t]} plain={r.plain} /></td>)}
							</tr>
						))}
					</Fragment>
				))}
			</tbody>
		</table>
	);
}

function Cell({ value, plain }: { value: SolutionCell; plain?: boolean }) {
	if (value === true) return <Check size={16} strokeWidth={2.25} aria-label="Included" className="sol-yes" />;
	if (value === false) return <Minus size={16} aria-label="Not included" className="sol-no" />;
	return <span className={plain ? 'sol-text' : 'sol-word'}>{value}</span>;
}
