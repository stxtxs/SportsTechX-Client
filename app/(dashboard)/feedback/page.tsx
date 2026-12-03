'use client';

import { Screen, PageHead } from '@/components/atlas';
import { FeedbackPage } from '@/components/features/feedback/feedback-button';

/** /feedback: the top bar's feedback form as a page, so it has a link to share. */
export default function Page() {
	return (
		<Screen width={640}>
			<PageHead title="Send feedback" sub="Report a bug, share feedback, request a feature or suggest an improvement." />
			<FeedbackPage />
		</Screen>
	);
}
