-- Usage limits for the AI and payment endpoints, one count per bucket.
create table if not exists public.usage_hits (
	bucket text not null,
	visitor text not null,
	at timestamptz not null default now()
);
create index if not exists usage_hits_at on public.usage_hits (at);
create index if not exists usage_hits_visitor on public.usage_hits (bucket, visitor, at);
-- No policies: only the server's service role can reach it.
alter table public.usage_hits enable row level security;

-- Records one use and returns 'ok', or says which limit is full without recording.
create or replace function public.usage_take(p_bucket text, p_visitor text, p_short int, p_day int, p_total int)
returns text
language plpgsql
set search_path = public
as $$
begin
	-- One caller per bucket at a time, so two requests cannot both take the last place.
	perform pg_advisory_xact_lock(hashtext('usage_take:' || p_bucket));
	delete from usage_hits where at < now() - interval '1 day';
	if (select count(*) from usage_hits where bucket = p_bucket and visitor = p_visitor and at > now() - interval '10 minutes') >= p_short then
		return 'short';
	end if;
	if (select count(*) from usage_hits where bucket = p_bucket and visitor = p_visitor) >= p_day then
		return 'day';
	end if;
	if (select count(*) from usage_hits where bucket = p_bucket) >= p_total then
		return 'total';
	end if;
	insert into usage_hits (bucket, visitor) values (p_bucket, p_visitor);
	return 'ok';
end
$$;

revoke all on function public.usage_take(text, text, int, int, int) from public, anon, authenticated;
grant execute on function public.usage_take(text, text, int, int, int) to service_role;
