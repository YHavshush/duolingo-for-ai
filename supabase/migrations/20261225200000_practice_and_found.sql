-- Today's practice time and the found bonus endings follow the account. Own row only, as the
-- rest of the profile; deleting the account takes them along.

alter table public.profiles
  add column practice_day date,
  add column practice_seconds integer check (practice_seconds between 0 and 86400),
  add column found_endings jsonb check (jsonb_typeof(found_endings) = 'object' and length(found_endings::text) <= 2000);
