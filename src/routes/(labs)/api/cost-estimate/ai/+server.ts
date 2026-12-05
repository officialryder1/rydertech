import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { generateBuildPlan } from '$lib/gemini-estimate';
import type { RequestHandler } from './$types';

// NOTE: this file lives under src/routes/(labs)/api/... but the (labs) group is a
// route GROUP, so it is served at /api/cost-estimate/ai (no /labs prefix).

const schema = z.object({
	projectType: z.string().max(40),
	projectLabel: z.string().max(80),
	pageCount: z.string().max(20),
	features: z.array(z.string().max(80)).max(12),
	hasDesigns: z.string().max(20),
	timeline: z.string().max(20),
	budget: z.string().max(40),
	rangeMinUSD: z.number().min(0).max(1e7),
	rangeMaxUSD: z.number().min(0).max(1e7),
	exchangeRate: z.number().min(1).max(1e6)
});

export const POST: RequestHandler = async ({ request }) => {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return json({ error: 'Invalid JSON body' }, { status: 400 });
	}

	const parsed = schema.safeParse(body);
	if (!parsed.success) {
		return json(
			{ error: 'Invalid input', fields: parsed.error.issues.map((i) => i.path.join('.')) },
			{ status: 400 }
		);
	}

	try {
		const plan = await generateBuildPlan(parsed.data as Parameters<typeof generateBuildPlan>[0]);
		return json({ success: true, plan });
	} catch (e) {
		const msg = e instanceof Error ? e.message : 'Unknown error';
		if (msg === 'AI_NOT_CONFIGURED') {
			return json({ error: 'AI plan is not configured on this server' }, { status: 503 });
		}
		console.error('cost-estimate/ai error:', e);
		return json({ error: 'AI plan generation failed. Please try again.' }, { status: 502 });
	}
};
