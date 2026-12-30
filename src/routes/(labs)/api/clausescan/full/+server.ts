import { json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { z } from 'zod';
import { analyzeContract, type ContractType } from '$lib/gemini-clausescan';
import { paysForReport } from '$lib/clauseScanPayment';
import { take } from '$lib/server/usageLimit';
import { LIMIT_MESSAGES } from '$lib/usageLimit';

const SECRET = env.PAYSTACK_SECRET_KEY;

const schema = z.object({
	text: z.string().min(40).max(32000),
	type: z.enum(['generic', 'employment', 'vendor', 'lease', 'nda', 'partnership', 'saas']).default('generic'),
	reference: z.string().min(1).max(100)
});

/**
 * Full report is paywalled: the Paystack payment is checked BEFORE spending a
 * Gemini call on the full analysis. Not paid => 402.
 */
async function verifyPaid(reference: string): Promise<boolean> {
	if (!SECRET) return false;
	const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
		headers: { Authorization: `Bearer ${SECRET}` }
	});
	const j = await res.json().catch(() => ({}));
	return res.ok && j?.status === true && paysForReport(j.data);
}

export async function POST({ request, getClientAddress }) {
	const parsed = schema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) return json({ error: 'That report request is not valid.' }, { status: 400 });
	const { text, type, reference } = parsed.data;

	const visitor = await take('report', getClientAddress());
	if (visitor !== 'ok') return json({ error: LIMIT_MESSAGES[visitor] }, { status: 429 });

	try {
		if (!(await verifyPaid(reference))) {
			return json({ error: 'Payment not confirmed for this report.' }, { status: 402 });
		}
		if ((await take('paidReference', reference)) !== 'ok') {
			return json(
				{ error: 'This payment has already produced its reports. Message us on WhatsApp for help.' },
				{ status: 429 }
			);
		}

		const full = await analyzeContract(text, 'full', type as ContractType);
		return json({ success: true, full });
	} catch (error) {
		console.error('ClauseScan full error:', error);
		return json({ error: 'Could not generate the full report. Refresh to try again.' }, { status: 500 });
	}
}
