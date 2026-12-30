// Usage limits for endpoints that cost money (AI calls, Paystack checks). The database
// enforces them across all servers (supabase/migrations/0009_usage_limit.sql);
// memoryTake is the backup if it cannot be reached.

export type Limits = { short: number; day: number; total: number }; // per visitor in 10 minutes, per visitor a day, everyone a day
export type Verdict = 'ok' | 'short' | 'day' | 'total';

export const LIMITS = {
	headlines: { short: 5, day: 15, total: 200 },
	chat: { short: 20, day: 60, total: 600 },
	scan: { short: 5, day: 15, total: 200 },
	repurpose: { short: 5, day: 15, total: 200 },
	payStart: { short: 5, day: 20, total: 300 },
	report: { short: 15, day: 40, total: 1000 },
	// lead forms: per visitor only matters; the high total never blocks real leads
	email: { short: 5, day: 20, total: 100_000 },
	// welcome emails a day, all visitors together: the most a spammer can send to strangers
	welcome: { short: 100, day: 100, total: 100 },
	// per payment reference: how often one payment may produce a report
	paidReference: { short: 5, day: 5, total: 100_000 }
} satisfies Record<string, Limits>;

export const LIMIT_MESSAGES: Record<Exclude<Verdict, 'ok'>, string> = {
	short: 'Too many tries in a row. Wait 10 minutes and try again.',
	day: 'You have reached today’s limit. Come back tomorrow, or message us on WhatsApp.',
	total: 'This tool is very busy today. Come back tomorrow, or message us on WhatsApp.'
};

// shortcut: per server copy and lost on restart; the database count is the real limit.
const hits: { bucket: string; visitor: string; at: number }[] = [];

export function memoryTake(bucket: string, visitor: string, limits: Limits, now = Date.now()): Verdict {
	while (hits.length && now - hits[0].at >= 86_400_000) hits.shift();
	const all = hits.filter((h) => h.bucket === bucket);
	const mine = all.filter((h) => h.visitor === visitor);
	if (mine.filter((h) => now - h.at < 600_000).length >= limits.short) return 'short';
	if (mine.length >= limits.day) return 'day';
	if (all.length >= limits.total) return 'total';
	hits.push({ bucket, visitor, at: now });
	return 'ok';
}
