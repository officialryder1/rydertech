import type { PageLoad } from './$types';
import { decodeReport, type ReportPayload } from '$lib/shareReport';

type Tone = 'good' | 'bad' | 'neutral';

// The payload comes from the URL, so anyone can write it: keep only bounded text.
const text = (v: unknown, max = 300) =>
	typeof v === 'string' || typeof v === 'number' ? String(v).trim().slice(0, max) : '';
const tone = (v: unknown): Tone => (v === 'good' || v === 'bad' ? v : 'neutral');
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v.slice(0, 20) : []);

export const load: PageLoad = ({ url }) => {
	const d = url.searchParams.get('d');
	const raw = (d ? decodeReport(d) : null) as Partial<Record<keyof ReportPayload, unknown>> | null;
	const title = text(raw?.title, 90);
	if (!raw || !title) return { report: null };

	const date = text(raw.generatedAt, 10);
	return {
		report: {
			tool: text(raw.tool, 40),
			title,
			heroLabel: text(raw.heroLabel, 120),
			heroValue: text(raw.heroValue, 60),
			heroTone: tone(raw.heroTone),
			verdict: text(raw.verdict, 600),
			rows: list(raw.rows)
				.map((r) => {
					const row = (r ?? {}) as Record<string, unknown>;
					return { label: text(row.label, 90), value: text(row.value), tone: tone(row.tone) };
				})
				.filter((r) => r.label && r.value),
			recommendations: list(raw.recommendations)
				.map((r) => text(r, 500))
				.filter(Boolean),
			generatedAt: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : ''
		}
	};
};
