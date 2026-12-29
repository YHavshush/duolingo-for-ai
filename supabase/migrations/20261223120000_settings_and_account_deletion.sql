-- Start questions and AI consent on the profile, and in-app account deletion.

alter table public.profiles
  add column experience text check (experience in ('nieuw', 'soms', 'vaak')),
  add column daily_goal smallint check (daily_goal in (5, 10, 15)),
  -- May the typed prompt go to the AI service? Null until asked.
  add column ai_consent boolean;

-- Removes the caller's own account. SECURITY DEFINER because players may neither delete
-- rows nor touch auth.users; it takes no argument, so it can only ever hit auth.uid().
create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := auth.uid();
begin
  if caller is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;
  -- progress goes with the profile (on delete cascade).
  delete from public.profiles where id = caller;
  delete from auth.users where id = caller;
end;
$$;

revoke execute on function public.delete_my_account() from public, anon, authenticated;
grant execute on function public.delete_my_account() to authenticated;
