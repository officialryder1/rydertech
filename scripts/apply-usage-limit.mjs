// Applies supabase/migrations/0009_usage_limit.sql through the Supabase Management API, then checks it.
import { readFileSync } from 'node:fs';

const env = {};
for (const l of readFileSync('.env', 'utf-8').replace(/\r/g, '').split('\n')) if (l.includes('=')) env[l.split('=')[0]] = l.split('=').slice(1).join('=').trim();
const REF = new URL(env.PUBLIC_SUPABASE_URL).hostname.split('.')[0];

async function run(query) {
	const r = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query`, {
		method: 'POST',
		headers: { Authorization: `Bearer ${env.SUPABASE_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
		body: JSON.stringify({ query })
	});
	console.log('HTTP', r.status, (await r.text()).slice(0, 500));
}

await run(readFileSync('supabase/migrations/0009_usage_limit.sql', 'utf-8'));
await run(`select (select relrowsecurity from pg_class where oid = 'public.usage_hits'::regclass) as rls,
	public.usage_take('check', 'check', 1, 1, 1) as first, public.usage_take('check', 'check', 1, 1, 1) as second,
	has_function_privilege('anon', 'public.usage_take(text,text,int,int,int)', 'execute') as anon_can_run`);
await run(`delete from public.usage_hits where bucket = 'check'`);
