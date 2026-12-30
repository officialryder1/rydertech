import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { repurposeContent } from '$lib/content-repurposer/repurposer';
import type { RepurposeInput } from '$lib/content-repurposer/types';
import { z } from 'zod';
import { take } from '$lib/server/usageLimit';
import { LIMIT_MESSAGES } from '$lib/usageLimit';

const schema = z.object({
	sourceContent: z.string().min(50).max(30000),
	contentType: z.enum(['blog', 'article', 'video', 'podcast', 'other']),
	targetPlatforms: z
		.array(z.enum(['linkedin', 'twitter', 'newsletter', 'tiktok', 'instagram', 'blog']))
		.min(1)
		.max(6),
	tone: z.enum(['professional', 'casual', 'engaging', 'authoritative']).optional()
});

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	const parsed = schema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) {
		return json(
			{ success: false, error: 'Paste between 50 and 30,000 characters and pick at least one platform.' },
			{ status: 400 }
		);
	}
	const verdict = await take('repurpose', getClientAddress());
	if (verdict !== 'ok') {
		return json({ success: false, error: LIMIT_MESSAGES[verdict] }, { status: 429 });
	}

	try {
		const input: RepurposeInput = { ...parsed.data, tone: parsed.data.tone ?? 'professional' };
		const posts = await repurposeContent(input);
		return json({ success: true, posts });
	} catch (error) {
		console.error('Repurposing error:', error);
		return json(
			{ success: false, error: 'Could not write your posts. Please try again.' },
			{ status: 500 }
		);
	}
};
