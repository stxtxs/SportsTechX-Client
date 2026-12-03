// Build check: reports are created in the database (admin panel), never as hard-coded pages.
// A report is a `reports` row; a custom design is a template (components/features/reports/templates.tsx)
// served by /reports/[slug] and previewed by /report-preview/[template]. A new folder here would
// bypass that (content in code, no admin editing, no locks), so the build fails. Runs before `next build`.
import { readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const app = fileURLToPath(new URL('../app/', import.meta.url));
const ALLOWED = {
	'(report)/reports': ['[slug]', 'layout.tsx', 'page.tsx',
		// The VC Deal Sourcing Benchmark's entry-gated pages; their content is reports.content too.
		'investors-survey26', 'investors-survey26-summary', 'investors-survey26-yours'],
	'report-preview': ['[template]', 'layout.tsx'],
};

let bad = [];
for (const [dir, ok] of Object.entries(ALLOWED)) {
	for (const name of readdirSync(app + dir)) if (!ok.includes(name)) bad.push(`app/${dir}/${name}`);
}
// Any other folder serving /reports/* (a `reports` folder reached only through route groups, e.g.
// app/(x)/reports) may hold only its own page files and private `_` folders.
const isGroup = (n) => n.startsWith('(') && n.endsWith(')') && !n.startsWith('(.');
const walk = (rel) => {
	for (const name of readdirSync(app + rel)) {
		const path = rel ? `${rel}/${name}` : name;
		if (!statSync(app + path).isDirectory()) continue;
		if (isGroup(name)) walk(path);
		else if (name === 'reports' && !(path in ALLOWED)) {
			for (const child of readdirSync(app + path)) {
				if (!child.startsWith('_') && statSync(`${app}${path}/${child}`).isDirectory()) bad.push(`app/${path}/${child}`);
			}
		}
	}
};
walk('');
if (bad.length) {
	console.error(`report-routes.check: hard-coded report pages are not allowed:\n  ${bad.join('\n  ')}\n` +
		'Create the report in the admin panel (Reports); for a new design, add a template in components/features/reports/templates.tsx.');
	process.exit(1);
}
console.log('report-routes.check: ok');
