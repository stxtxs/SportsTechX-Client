import { Fragment } from 'react';
import { Check, Minus } from 'lucide-react';
import { SOLUTIONS_TABLE, SOLUTION_NAME, SOLUTION_ORDER, type SolutionCell, type SolutionKey } from '@/lib/solutions';

/**
 * "What each solution includes", the same table in the app and on the landing
 * page (3.1). Heading rows span the table (3.2); a tick is full access, a short
 * grey word partial access, a dash not included (3.3). Each place styles it
 * through `className` and the `sol-*` classes.
 */
export function SolutionsTable({ className, current }: {
	className: string;
	/** The signed-in viewer's solution, shaded in the app. */
	current?: SolutionKey | null;
}) {
	const cur = (t: SolutionKey) => (current === t ? 'is-current' : undefined);
	return (
		<table className={className}>
			<thead>
				<tr>
					<th scope="col"><span className="sr-only">Feature</span></th>
					{SOLUTION_ORDER.map((t) => <th key={t} scope="col" className={cur(t)}>{SOLUTION_NAME[t]}</th>)}
				</tr>
			</thead>
			<tbody>
				{SOLUTIONS_TABLE.map((g, gi) => (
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
