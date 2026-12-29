// Things we can measure from a fetched page, so the review rests on more than the AI's opinion.

export interface Fact {
	label: string;
	ok: boolean;
	detail: string;
}

/** Accepts "mysite.com" as well as a full address. Returns null for anything we should not fetch. */
export function normaliseUrl(input: string): string | null {
	const typed = input.trim();
	if (!typed) return null;
	let url: URL;
	try {
		url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(typed) ? typed : `https://${typed}`);
	} catch {
		return null;
	}
	// shortcut: blocks private names and IP literals only, not a public name that resolves to a private address.
	const host = url.hostname;
	const isPrivate =
		!host.includes('.') ||
		host.startsWith('[') ||
		/\.(local|localhost|internal)$/.test(host) ||
		/^(0|10|127)\.|^169\.254\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\./.test(host);
	if (!/^https?:$/.test(url.protocol) || isPrivate || url.username) return null;
	return url.href;
}

const attr = (tag: string, name: string) =>
	tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'))?.slice(1).find((v) => v !== undefined);

/** The words a visitor would read, without scripts, styles or tags. */
export const visibleText = (html: string) =>
	html
		.replace(/<!--[\s\S]*?-->|<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ')
		.replace(/<head\b[\s\S]*?<\/head>/i, ' ')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();

export function siteFacts(finalUrl: string, html: string, ms: number): Fact[] {
	const clean = html.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/gi, ' ');
	const metas = clean.match(/<meta\b[^>]*>/gi) ?? [];
	const meta = (key: string, value: string) => {
		const tag = metas.find((m) => attr(m, key)?.toLowerCase() === value);
		return tag ? (attr(tag, 'content')?.trim() ?? '') : '';
	};
	const title = clean.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1].trim() ?? '';
	const description = meta('name', 'description');
	const h1 = (clean.match(/<h1\b/gi) ?? []).length;
	const images = clean.match(/<img\b[^>]*>/gi) ?? [];
	// An empty alt is valid for decoration, so only a missing one counts.
	const noAlt = images.filter((img) => !/\salt(\s|=|\/|>)/i.test(img)).length;
	const words = visibleText(html).split(' ').filter(Boolean).length;
	const kb = Math.round(new TextEncoder().encode(html).length / 1024);
	const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

	return [
		{
			label: 'Secure connection (HTTPS)',
			ok: finalUrl.startsWith('https:'),
			detail: finalUrl.startsWith('https:') ? 'Visitors see a secure site' : 'Browsers warn visitors it is not secure'
		},
		{
			label: 'Page title',
			ok: title.length >= 10 && title.length <= 65,
			detail: title ? `${title.length} characters (10 to 65 reads well in search)` : 'Missing'
		},
		{
			label: 'Search description',
			ok: description.length >= 50 && description.length <= 170,
			detail: description ? `${description.length} characters (50 to 170 reads well in search)` : 'Missing'
		},
		{
			label: 'Fits a phone screen',
			ok: /width\s*=\s*device-width/i.test(meta('name', 'viewport')),
			detail: meta('name', 'viewport') ? 'Mobile viewport is declared' : 'No mobile viewport tag'
		},
		{ label: 'One main heading', ok: h1 === 1, detail: plural(h1, 'H1 heading') + ' found' },
		{
			label: 'Images described',
			ok: noAlt === 0,
			detail: images.length ? `${noAlt} of ${plural(images.length, 'image')} without alt text` : 'No images in the page source'
		},
		{
			label: 'Preview when shared',
			ok: !!meta('property', 'og:image'),
			detail: meta('property', 'og:image') ? 'WhatsApp and social links show a picture' : 'Shared links show no picture'
		},
		{
			label: 'Readable before scripts run',
			ok: words >= 100,
			detail: `${plural(words, 'word')} in the page source`
		},
		{
			label: 'Server response',
			ok: ms < 1500,
			detail: `${(ms / 1000).toFixed(1)} seconds to reach our server`
		},
		{ label: 'HTML size', ok: kb < 300, detail: `${kb} KB before images and scripts` }
	];
}
