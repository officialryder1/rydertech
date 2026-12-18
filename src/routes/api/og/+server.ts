import { ImageResponse } from '@vercel/og';
import { montserrat900 } from '$lib/og/montserrat-900';

// Dynamic Open Graph image generator (1200x630 PNG).
// Usage: /api/og?title=Your%20Post%20Title&tag=Blog
// Satori renders with Montserrat only, so text is normalised to latin ASCII
// (smart quotes/dashes mapped, emoji stripped) to avoid tofu glyphs.

const BRAND_GOLD = '#D4AF37';
const BG = '#111827';
const MUTED = '#9CA3AF';

function decodeBase64(b64: string): ArrayBuffer {
	const bin = atob(b64);
	const buf = new ArrayBuffer(bin.length);
	const bytes = new Uint8Array(buf);
	for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
	return buf;
}

const FONT_DATA = decodeBase64(montserrat900);

/** Normalise text to the latin subset Montserrat's latin file actually covers. */
function sanitize(input: string, max: number): string {
	return input
		.replace(/[\u2018\u2019\u201A\u201B]/g, "'")
		.replace(/[\u201C\u201D\u201E]/g, '"')
		.replace(/[\u2013\u2014]/g, '-')
		.replace(/\u2026/g, '...')
		.replace(/[\u00A0\u2007\u202F]/g, ' ')
		// drop anything outside printable ASCII (emoji, other scripts)
		.replace(/[^\x20-\x7E]/g, '')
		.replace(/\s+/g, ' ')
		.trim()
		.slice(0, max);
}

/** Tiny element factory so the satori tree stays readable (no JSX in .ts). */
interface El {
	type: string;
	props: Record<string, unknown>;
}

function h(
	type: string,
	style: Record<string, string | number>,
	children?: string | El[]
): El {
	return { type, props: { style, ...(children !== undefined ? { children } : {}) } };
}

export const GET = ({ url }: { url: URL }) => {
	const rawTitle = url.searchParams.get('title') ?? '';
	const title = sanitize(rawTitle, 110);
	if (!title) {
		return new Response('Missing title query param', { status: 400 });
	}
	const tag = sanitize(url.searchParams.get('tag') ?? '', 40);

	const tagPill = tag
		? h(
				'div',
				{
					display: 'flex',
					alignSelf: 'flex-start',
					border: `2px solid ${BRAND_GOLD}`,
					borderRadius: '999px',
					padding: '8px 24px',
					marginBottom: '30px'
				},
				[
					h(
						'span',
						{
							fontSize: 24,
							fontWeight: 900,
							color: BRAND_GOLD,
							letterSpacing: 3,
							textTransform: 'uppercase'
						},
						tag
					)
				]
			)
		: undefined;

	const element = h(
		'div',
		{
			// Root must be EXACTLY the canvas with NO padding: satori treats
			// width/height as content dims and adds padding outside them, which
			// pushes bottom children off-canvas. Inset is done with margins on
			// the children instead.
			width: '1200px',
			height: '630px',
			display: 'flex',
			flexDirection: 'column',
			backgroundColor: BG,
			fontFamily: 'Montserrat'
		},
		[
			// header: RYDERTECH wordmark
			h('div', { display: 'flex', alignItems: 'center', margin: '70px 80px 0 80px' }, [
				h('span', { fontSize: 44, fontWeight: 900, color: '#FFFFFF', letterSpacing: 2 }, 'RYDER'),
				h('span', { fontSize: 44, fontWeight: 900, color: BRAND_GOLD, letterSpacing: 2 }, 'TECH')
			]),

			// middle: tag pill + title with gold accent bar
			h('div', { display: 'flex', flexDirection: 'column', margin: '36px 80px 0 80px' }, [
				...(tagPill ? [tagPill] : []),
				h('div', { display: 'flex', flexDirection: 'row', alignItems: 'flex-start' }, [
					h('div', {
						display: 'flex',
						width: '10px',
						height: '100%',
						backgroundColor: BRAND_GOLD,
						borderRadius: '5px',
						marginRight: '30px'
					}),
					h(
						'span',
						{
							fontSize: 54,
							fontWeight: 900,
							color: '#FFFFFF',
							lineHeight: '1.2',
							maxWidth: '960px'
						},
						title
					)
				])
			]),

			// footer: url + tagline (pinned to the bottom)
			h(
				'div',
				{
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center',
					margin: 'auto 80px 70px 80px',
					borderTop: '1px solid #374151',
					paddingTop: '22px'
				},
				[
					h('span', { fontSize: 26, fontWeight: 900, color: MUTED }, 'www.rydertech.ng'),
					h(
						'span',
						{ fontSize: 26, fontWeight: 900, color: MUTED, letterSpacing: 1 },
						'SOFTWARE & AI STUDIO'
					)
				]
			)
		]
	);

	return new ImageResponse(element, {
		width: 1200,
		height: 630,
		fonts: [
			{
				name: 'Montserrat',
				data: FONT_DATA,
				weight: 900,
				style: 'normal'
			}
		]
	});
};
