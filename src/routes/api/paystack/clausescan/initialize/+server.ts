import { json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { z } from 'zod';
import { CLAUSESCAN_PRICE_NGN, CLAUSESCAN_PRODUCT } from '$lib/clauseScan';
import { REFERENCE_PREFIX } from '$lib/clauseScanPayment';
import { take } from '$lib/server/usageLimit';
import { LIMIT_MESSAGES } from '$lib/usageLimit';

const SECRET = env.PAYSTACK_SECRET_KEY;
const SITE_URL = env.PUBLIC_SITE_URL ?? 'https://www.rydertech.ng';
const schema = z.object({
	email: z.string().email(),
	reference: z.string().startsWith(REFERENCE_PREFIX).max(100).regex(/^[A-Za-z0-9.=-]+$/)
});

export const POST: import('./$types').RequestHandler = async ({ request, getClientAddress }) => {
	if (!SECRET) return json({ error: 'Paystack secret not configured.' }, { status: 500 });

	const parsed = schema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) return json({ error: 'Enter a valid email address.' }, { status: 400 });
	const { email, reference } = parsed.data;

	const verdict = await take('payStart', getClientAddress());
	if (verdict !== 'ok') return json({ error: LIMIT_MESSAGES[verdict] }, { status: 429 });

	const callbackUrl = `${SITE_URL}/checkout/clausescan-success?reference=${encodeURIComponent(reference)}`;

	const res = await fetch('https://api.paystack.co/transaction/initialize', {
		method: 'POST',
		headers: { Authorization: `Bearer ${SECRET}`, 'Content-Type': 'application/json' },
		body: JSON.stringify({
			email,
			amount: CLAUSESCAN_PRICE_NGN * 100, // kobo
			currency: 'NGN',
			reference,
			callback_url: callbackUrl,
			metadata: { product: CLAUSESCAN_PRODUCT, email },
			label: 'RyderTech - ClauseScan Full Report'
		})
	});

	const data = await res.json();
	if (!res.ok || !data.status) {
		return json({ error: data.message ?? 'Could not start payment.' }, { status: res.status || 502 });
	}
	return json({ authorization_url: data.data.authorization_url });
};
