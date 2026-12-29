-- Rules of the daily reminder, on an empty local Postgres (never on the real project):
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/stub.sql
--   psql -v ON_ERROR_STOP=1 -f <each migration except *_reminder_schedule.sql>
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/reminders.sql
\set ON_ERROR_STOP 1
insert into auth.users select ('00000000-0000-4000-8000-00000000000'||i)::uuid, 'u'||i||'@x.nl', '{"name":"U"}' from generate_series(1,5) i;
-- 17:00 Amsterdam on 5 Jan (winter) = 16:00Z
create function pg_temp.c(t timestamptz) returns text language sql as $$ select coalesce(string_agg(right(user_id::text,1)||':'||streak||':'||is_last, ',' order by user_id),'-') from public.claim_reminders(t) $$;
create function pg_temp.eq(what text, a text, b text) returns void language plpgsql as $$ begin if a is distinct from b then raise exception 'FAIL %: got %, want %', what,a,b; end if; raise notice 'ok %', what; end $$;
update profiles set last_day='2027-01-04', streak=4 where id::text like '%1';
update profiles set last_day='2027-01-05', streak=2 where id::text like '%2';
update profiles set last_day='2027-01-01', streak=9 where id::text like '%4';
insert into reminders(user_id,enabled,at_hour) select id, id::text not like '%3', case when id::text like '%5' then 8 else 17 end from profiles;
select pg_temp.eq('wrong hour (UTC mixup)', pg_temp.c('2027-01-05 17:00Z'), '-');
select pg_temp.eq('due: 1 with streak, 4 broken; not 2 played, 3 off, 5 other hour', pg_temp.c('2027-01-05 16:00Z'), '1:4:false,4:0:false');
select pg_temp.eq('second call same hour', pg_temp.c('2027-01-05 16:05Z'), '-');
select release_reminders(array(select user_id from reminders where user_id::text like '%1'));
select pg_temp.eq('released is due again', pg_temp.c('2027-01-05 16:10Z'), '1:4:false');
update reminders set enabled=false where user_id::text not like '%4';
do $$ declare r text; begin for d in 6..10 loop r := pg_temp.c(make_timestamptz(2027,1,d,16,0,0,'UTC')); if r <> '4:0:false' then raise 'day % %',d,r; end if; end loop; end $$;
select pg_temp.eq('7th is last', pg_temp.c('2027-01-11 16:00Z'), '4:0:true');
select pg_temp.eq('then quiet', pg_temp.c('2027-01-12 16:00Z'), '-');
update profiles set last_day='2027-01-13', streak=1 where id::text like '%4';
select pg_temp.eq('resumes after playing', pg_temp.c('2027-01-14 16:00Z'), '4:1:false');
-- A refused mail after a break must not eat the fresh start.
update reminders set unanswered=6, last_sent='2027-01-20', enabled=true where user_id::text like '%4';
update profiles set last_day='2027-01-10' where id::text like '%4';
select pg_temp.eq('7th again', pg_temp.c('2027-01-21 16:00Z'), '4:0:true');
select release_reminders(array['00000000-0000-4000-8000-000000000004'::uuid]);
update profiles set last_day='2027-01-22', streak=1 where id::text like '%4';
select pg_temp.eq('fresh start after refused mail', pg_temp.c('2027-01-23 16:00Z'), '4:1:false');
select pg_temp.eq('counter restarted', (select unanswered::text from reminders where user_id::text like '%4'), '1');
select pg_temp.eq('summer time', pg_temp.c('2027-07-05 15:00Z'), '4:0:false');
-- cap
insert into auth.users select gen_random_uuid(), 'm'||i||'@x.nl' from generate_series(1,120) i;
insert into reminders(user_id,enabled) select id,true from profiles on conflict do nothing;
select pg_temp.eq('cap 90', (select count(*)::text from claim_reminders('2027-07-06 15:00Z')), '90');
select pg_temp.eq('cap holds', (select count(*)::text from claim_reminders('2027-07-06 15:00Z')), '0');
-- access
set role anon;
do $$ begin perform 1 from public.reminders; raise 'FAIL anon read'; exception when insufficient_privilege then raise notice 'ok anon cannot read'; end $$;
do $$ begin perform public.claim_reminders(); raise 'FAIL anon claim'; exception when insufficient_privilege then raise notice 'ok anon cannot claim'; end $$;
reset role; set request.uid='00000000-0000-4000-8000-000000000001'; set role authenticated;
select pg_temp.eq('sees only own', (select count(user_id)::text from public.reminders), '1');
insert into public.reminders(user_id,enabled,at_hour) values (auth.uid(),true,9) on conflict (user_id) do update set user_id=excluded.user_id, enabled=excluded.enabled, at_hour=excluded.at_hour;
do $$ begin perform stop_token from public.reminders; raise 'FAIL token'; exception when insufficient_privilege then raise notice 'ok token hidden'; end $$;
do $$ begin insert into public.reminders(user_id,enabled) values ('00000000-0000-4000-8000-000000000002',true) on conflict (user_id) do update set enabled=true; raise 'FAIL other'; exception when insufficient_privilege then raise notice 'ok not for others'; end $$;
do $$ begin perform public.release_reminders('{}'); raise 'FAIL release'; exception when insufficient_privilege then raise notice 'ok cannot release'; end $$;
reset role;
select stop_token as tok from reminders where user_id='00000000-0000-4000-8000-000000000001' \gset
set role anon; select public.stop_reminder(:'tok'); reset role;
select pg_temp.eq('stop link', (select enabled::text from reminders where stop_token=:'tok'), 'false');
delete from profiles where id='00000000-0000-4000-8000-000000000001';
select pg_temp.eq('gone with account', (select count(*)::text from reminders where stop_token=:'tok'), '0');
