// How many ratings are allowed. The database enforces these across all servers
// (supabase/migrations/0008_rater_limit.sql); memoryTake is the backup if it cannot be reached.

export const LIMITS = { short: 5, day: 20, total: 200 }; // per visitor in 10 minutes, per visitor a day, everyone a day

export type Verdict = 'ok' | 'short' | 'day' | 'total';

export const LIMIT_MESSAGES: Record<Exclude<Verdict, 'ok'>, string> = {
	short: 'You have rated several sites in a row. Wait 10 minutes and try again.',
	day: 'You have reached today’s limit for free ratings. Come back tomorrow, or message us on WhatsApp.',
	total: 'The free rater is very busy today. Come back tomorrow, or message us on WhatsApp.'
};

// shortcut: per server copy and lost on restart; the database count is the real limit.
const hits: { visitor: string; at: number }[] = [];

export function memoryTake(visitor: string, now = Date.now()): Verdict {
	while (hits.length && now - hits[0].at >= 86_400_000) hits.shift();
	const mine = hits.filter((h) => h.visitor === visitor);
	if (mine.filter((h) => now - h.at < 600_000).length >= LIMITS.short) return 'short';
	if (mine.length >= LIMITS.day) return 'day';
	if (hits.length >= LIMITS.total) return 'total';
	hits.push({ visitor, at: now });
	return 'ok';
}
