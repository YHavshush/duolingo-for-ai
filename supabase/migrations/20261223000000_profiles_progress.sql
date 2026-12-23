-- Accounts: one profile per auth user (persona, XP, streak) and one progress row per finished level.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  persona text not null default 'kantoor' check (persona in ('kantoor', 'student')),
  created_at timestamptz not null default now(),
  xp integer not null default 0 check (xp >= 0),
  streak integer not null default 0 check (streak >= 0),
  -- Local calendar date of the last finished lesson, as the player saw it.
  last_day date
);

create table public.progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  level_id text not null check (level_id ~ '^[0-9]{1,2}\.([0-9]{1,2}|check)$'),
  completed_at timestamptz not null default now(),
  xp integer not null default 0 check (xp >= 0),
  best_accuracy smallint not null default 0 check (best_accuracy between 0 and 100),
  primary key (user_id, level_id)
);

alter table public.profiles enable row level security;
alter table public.progress enable row level security;

-- Least privilege: nothing for visitors without an account, no deletes for players.
revoke all on table public.profiles, public.progress from anon, authenticated;
grant select, insert, update on table public.profiles, public.progress to authenticated;

create policy profiles_select_own on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy profiles_update_own on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy progress_select_own on public.progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy progress_insert_own on public.progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy progress_update_own on public.progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- The profile is created together with the account, so it also exists while e-mail
-- confirmation is still pending and there is no session yet.
create schema if not exists private;

create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, persona)
  values (
    new.id,
    case when new.raw_user_meta_data ->> 'persona' = 'student' then 'student' else 'kantoor' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();
