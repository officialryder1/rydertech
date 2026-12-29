import { json } from '@sveltejs/kit';
import { reviewWebsite } from '$lib/gemini';
import { normaliseUrl, siteFacts } from '$lib/siteFacts';

const fail = (error: string, status: number) => json({ success: false, error }, { status });

export async function POST({ request }) {
	const body = await request.json().catch(() => null);
	const url = normaliseUrl(String(body?.url ?? ''));
	if (!url) return fail('That does not look like a public website address. Try something like yourbusiness.com.', 400);

	let html: string;
	let finalUrl: string;
	let ms: number;
	try {
		const start = Date.now();
		const response = await fetch(url, {
			headers: { 'User-Agent': 'Mozilla/5.0 (compatible; RyderTechRater/1.0; +https://www.rydertech.ng/labs/website-rater)' },
			signal: AbortSignal.timeout(15_000)
		});
		if (!normaliseUrl(response.url || url)) return fail('That address redirects somewhere we cannot check.', 400);
		if (!response.ok) return fail(`The site answered with error ${response.status}. Check the address, or the site may block automated visits.`, 400);
		html = (await response.text()).slice(0, 2_000_000);
		ms = Date.now() - start;
		finalUrl = response.url || url;
	} catch {
		return fail('We could not reach that site. Check the address and that the site is online.', 400);
	}

	try {
		const facts = siteFacts(finalUrl, html, ms);
		const review = await reviewWebsite(url, html, facts);
		return json({ success: true, url, review, facts });
	} catch (error) {
		console.error('Review error:', error);
		return fail('The AI reviewer did not answer properly. Please try again in a minute.', 502);
	}
}
