-- Practice time and found endings on the profile, on an empty local Postgres (never on the real project):
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/stub.sql
--   psql -v ON_ERROR_STOP=1 -f <each migration except *_reminder_schedule.sql>
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/practice.sql
\set ON_ERROR_STOP 1
insert into auth.users select ('00000000-0000-4000-8000-00000000000'||i)::uuid, 'u'||i||'@x.nl', '{}' from generate_series(1,2) i;
create function pg_temp.eq(what text, a text, b text) returns void language plpgsql as $$ begin if a is distinct from b then raise exception 'FAIL %: got %, want %', what,a,b; end if; raise notice 'ok %', what; end $$;

set request.uid='00000000-0000-4000-8000-000000000001'; set role authenticated;
update public.profiles set practice_day='2026-12-25', practice_seconds=300, found_endings='{"taart":["goed"],"maandag":[]}' where id=auth.uid();
select pg_temp.eq('writes own', (select practice_seconds::text from public.profiles), '300');

set request.uid='00000000-0000-4000-8000-000000000002';
select pg_temp.eq('reads nothing of another', (select count(*)::text from public.profiles where id='00000000-0000-4000-8000-000000000001'), '0');
select pg_temp.eq('sees only own', (select count(*)::text || ' ' || count(practice_seconds)::text from public.profiles), '1 0');
with changed as (update public.profiles set practice_day='2026-12-25', practice_seconds=1, found_endings='{}' where id='00000000-0000-4000-8000-000000000001' returning 1)
select pg_temp.eq('changes nothing of another', (select count(*)::text from changed), '0');

do $$
declare
  bad text;
begin
  foreach bad in array array[
    'practice_seconds=-1',
    'practice_seconds=86401',
    'found_endings=''["goed"]''',
    'found_endings=''"goed"''',
    format('found_endings=%L', jsonb_build_object('taart', repeat('x', 3000)))
  ] loop
    begin
      execute 'update public.profiles set ' || bad || ' where id = auth.uid()';
      raise exception 'FAIL accepted %', left(bad, 40);
    exception when check_violation then raise notice 'ok refused %', left(bad, 40);
    end;
  end loop;
end $$;
update public.profiles set practice_seconds=86400 where id=auth.uid();

reset role; set role anon;
do $$ begin perform practice_seconds from public.profiles; raise 'FAIL anon read'; exception when insufficient_privilege then raise notice 'ok anon cannot read'; end $$;
reset role;
select pg_temp.eq('the first is untouched', (select practice_seconds || ' ' || (found_endings->'taart'->>0) from public.profiles where id='00000000-0000-4000-8000-000000000001'), '300 goed');
set request.uid='00000000-0000-4000-8000-000000000001'; set role authenticated;
select public.delete_my_account();
reset role;
select pg_temp.eq('gone with the account', (select count(*)::text from public.profiles where id='00000000-0000-4000-8000-000000000001'), '0');
