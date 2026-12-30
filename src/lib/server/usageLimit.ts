import { createHash } from 'node:crypto';
import { LIMITS, memoryTake, type Verdict } from '$lib/usageLimit';
import { createSupabaseAdminClient } from '$lib/supabase/server';

export async function take(bucket: keyof typeof LIMITS, who: string): Promise<Verdict> {
	// Stored as a hash, so the table holds no IP addresses or payment references.
	const visitor = createHash('sha256').update(`${bucket}:${who}`).digest('hex').slice(0, 32);
	const limits = LIMITS[bucket];
	try {
		const { data, error } = await createSupabaseAdminClient().rpc('usage_take', {
			p_bucket: bucket,
			p_visitor: visitor,
			p_short: limits.short,
			p_day: limits.day,
			p_total: limits.total
		});
		if (error) throw new Error(error.message);
		return data as Verdict;
	} catch (error) {
		console.error('Usage limit fell back to memory:', error);
		return memoryTake(bucket, visitor, limits);
	}
}
