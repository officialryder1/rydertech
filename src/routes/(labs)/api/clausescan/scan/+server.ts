import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { analyzeContract, type ContractType } from '$lib/gemini-clausescan';
import { take } from '$lib/server/usageLimit';
import { LIMIT_MESSAGES } from '$lib/usageLimit';

const schema = z.object({
	text: z.string().min(40, 'Paste at least a paragraph of contract text.').max(32000),
	type: z
		.enum(['generic', 'employment', 'vendor', 'lease', 'nda', 'partnership', 'saas'])
		.default('generic')
});

export async function POST({ request, getClientAddress }) {
	const parsed = schema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) {
		return json({ error: 'Paste between 40 and 32,000 characters of contract text.' }, { status: 400 });
	}
	const verdict = await take('scan', getClientAddress());
	if (verdict !== 'ok') return json({ error: LIMIT_MESSAGES[verdict] }, { status: 429 });

	try {
		const { text, type } = parsed.data;
		const summary = await analyzeContract(text, 'summary', type as ContractType);
		return json({ success: true, summary });
	} catch (error) {
		console.error('ClauseScan error:', error);
		return json({ error: 'Could not analyze the contract. Please try again.' }, { status: 500 });
	}
}
