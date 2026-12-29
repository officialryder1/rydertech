-- Usage limit for the Website Rater. Every rating costs AI quota.
create table if not exists public.rater_hits (
	visitor text not null,
	at timestamptz not null default now()
);
create index if not exists rater_hits_at on public.rater_hits (at);
create index if not exists rater_hits_visitor on public.rater_hits (visitor, at);
-- No policies: only the server's service role can reach it.
alter table public.rater_hits enable row level security;

-- Records one rating and returns 'ok', or says which limit is full without recording.
create or replace function public.rater_take(p_visitor text, p_short int, p_day int, p_total int)
returns text
language plpgsql
set search_path = public
as $$
begin
	-- One caller at a time, so two requests cannot both take the last place.
	perform pg_advisory_xact_lock(hashtext('rater_take'));
	delete from rater_hits where at < now() - interval '1 day';
	if (select count(*) from rater_hits where visitor = p_visitor and at > now() - interval '10 minutes') >= p_short then
		return 'short';
	end if;
	if (select count(*) from rater_hits where visitor = p_visitor) >= p_day then
		return 'day';
	end if;
	if (select count(*) from rater_hits) >= p_total then
		return 'total';
	end if;
	insert into rater_hits (visitor) values (p_visitor);
	return 'ok';
end
$$;

revoke all on function public.rater_take(text, int, int, int) from public, anon, authenticated;
grant execute on function public.rater_take(text, int, int, int) to service_role;
