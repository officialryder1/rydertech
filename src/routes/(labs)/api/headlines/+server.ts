import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { generateHeadlines } from '$lib/headlineStudio.server';
import type { HeadlineConfig } from '$lib/headlineStudio';
import { z } from 'zod';
import { take } from '$lib/server/usageLimit';
import { LIMIT_MESSAGES } from '$lib/usageLimit';

const schema = z.object({
	topic: z.string().min(3).max(200),
	industry: z.string().max(100).optional(),
	styles: z.array(z.enum([
		'curiosity', 'how-to', 'question', 'listicle', 'breaking',
		'command', 'problem-agitate', 'benefit-driven', 'social-proof', 'fear-scarcity'
	])).min(1, 'Select at least one style'),
	count: z.number().min(1).max(20).default(8)
});

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	const parsed = schema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) {
		return json(
			{ success: false, error: 'Give a topic of 3 to 200 characters and pick at least one style.' },
			{ status: 400 }
		);
	}
	const verdict = await take('headlines', getClientAddress());
	if (verdict !== 'ok') {
		return json({ success: false, error: LIMIT_MESSAGES[verdict] }, { status: 429 });
	}

	try {
		const input: HeadlineConfig = {
			topic: parsed.data.topic,
			industry: parsed.data.industry || 'general business',
			styles: parsed.data.styles,
			count: parsed.data.count
		};

		const result = await generateHeadlines(input);
		return json({ success: true, result });
	} catch (error) {
		console.error('Headline generation error:', error);
		return json(
			{ success: false, error: 'Could not write your headlines. Please try again.' },
			{ status: 500 }
		);
	}
};
