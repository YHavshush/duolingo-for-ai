-- Daily reminder by e-mail: opt-in, one hour of the day (Amsterdam time), and only on a day
-- without a finished lesson.

create table public.reminders (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  enabled boolean not null,
  at_hour smallint not null default 17 check (at_hour between 6 and 22),
  -- Lets the link in the mail stop the reminders without signing in.
  stop_token uuid not null unique default gen_random_uuid(),
  last_sent date,
  -- `last_sent` before the latest claim, so a refused mail can be undone completely.
  previous_sent date,
  -- Reminders sent since the last finished lesson.
  unanswered smallint not null default 0 check (unanswered >= 0)
);

alter table public.reminders enable row level security;

-- Players choose on/off and the hour; the rest belongs to the sender.
revoke all on table public.reminders from anon, authenticated;
grant select (user_id, enabled, at_hour), insert (user_id, enabled, at_hour), update (user_id, enabled, at_hour)
  on table public.reminders to authenticated;

create policy reminders_select_own on public.reminders
  for select to authenticated using ((select auth.uid()) = user_id);
create policy reminders_insert_own on public.reminders
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy reminders_update_own on public.reminders
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Picks who gets a mail this hour and marks them as sent in one step, so running twice never
-- mails twice. After 7 unanswered reminders it stays quiet until the next finished lesson.
-- 90 a day leaves room for password mails within the 100 a day of the free Resend plan.
create function public.claim_reminders(p_now timestamptz default now())
returns table (user_id uuid, email text, name text, streak integer, stop_token uuid, is_last boolean)
language sql
security definer
set search_path = ''
as $$
  -- One caller at a time: two at once would each count 90 of their own.
  select pg_advisory_xact_lock(hashtext('claim_reminders'));

  with clock as (
    select (p_now at time zone 'Europe/Amsterdam')::date as today,
           extract(hour from p_now at time zone 'Europe/Amsterdam')::smallint as hour
  ),
  due as (
    select r.user_id, coalesce(p.last_day >= r.last_sent, false) as played_since
    from public.reminders r
    join public.profiles p on p.id = r.user_id
    cross join clock c
    where r.enabled
      and r.at_hour = c.hour
      and (r.last_sent is null or r.last_sent < c.today)
      and (p.last_day is null or p.last_day < c.today)
      and (r.unanswered < 7 or p.last_day >= r.last_sent)
    order by p.last_day desc nulls last
    limit greatest(0, 90 - (select count(*) from public.reminders s where s.last_sent = (select today from clock)))
    for update of r skip locked
  ),
  claimed as (
    update public.reminders r
    set last_sent = (select today from clock),
        previous_sent = r.last_sent,
        unanswered = case when due.played_since then 1 else r.unanswered + 1 end
    from due
    where r.user_id = due.user_id
    returning r.user_id, r.stop_token, r.unanswered
  )
  select cl.user_id,
         u.email::text,
         u.raw_user_meta_data ->> 'name',
         case when p.last_day = c.today - 1 then p.streak else 0 end,
         cl.stop_token,
         cl.unanswered >= 7
  from claimed cl
  join public.profiles p on p.id = cl.user_id
  join auth.users u on u.id = cl.user_id
  cross join clock c
  where u.email is not null;
$$;

-- Undoes a claim when the mail service refused the mail.
create function public.release_reminders(p_users uuid[])
returns void
language sql
security definer
set search_path = ''
as $$
  update public.reminders
  set last_sent = previous_sent, unanswered = greatest(unanswered - 1, 0)
  where user_id = any (p_users);
$$;

-- For the stop link: whoever has the token may only switch that one reminder off.
create function public.stop_reminder(p_token uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.reminders set enabled = false where stop_token = p_token;
$$;

revoke execute on function public.claim_reminders(timestamptz) from public, anon, authenticated;
revoke execute on function public.release_reminders(uuid[]) from public, anon, authenticated;
revoke execute on function public.stop_reminder(uuid) from public;
grant execute on function public.claim_reminders(timestamptz) to service_role;
grant execute on function public.release_reminders(uuid[]) to service_role;
grant execute on function public.stop_reminder(uuid) to anon, authenticated;
