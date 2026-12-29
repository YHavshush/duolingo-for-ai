-- Calls the daily-reminder function every hour. Apply only after the function is deployed and
-- RESEND_API_KEY is set. The call carries no secret: the function only sends what is due.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

select cron.schedule(
  'daily-reminder',
  '0 * * * *',
  $$
  select net.http_post(
    url := 'https://doazpvgpwnfnoabpqikn.supabase.co/functions/v1/daily-reminder',
    timeout_milliseconds := 30000
  );
  $$
);
