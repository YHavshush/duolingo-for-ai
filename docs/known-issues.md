# Known issues

## Login settings (checked 25 Dec)
- "Confirm email" is off on the live project: a new account works at once. Turned on, sign-up needs the mail link; SMTP through Resend is in place.

## E-mail
- Done on 2026-12-24: mail.luktie.nl verified in Resend, Supabase SMTP and the "Reset password" template, `20261224100000_reminders.sql` applied, `daily-reminder` deployed with `verify_jwt` off. Redirect URLs: only exact `/wachtwoord` addresses (no wildcard: the link gives access to the account).
- Since 29 Dec luktie.nl serves the app and `20261224100100_reminder_schedule.sql` is applied: pg_cron calls `daily-reminder` every hour. A test reminder arrived the same minute. To stop all reminders: `select cron.unschedule('daily-reminder');`. Checked on 25 Dec: Supabase has Site URL `https://luktie.nl` and allows `https://luktie.nl/wachtwoord`. www is not allowed, so www.luktie.nl must redirect to luktie.nl. To check again without an account: open `/auth/v1/verify?token=x&type=recovery&redirect_to=<address>` on the Supabase address; it sends an address that is not allowed to the Site URL.
- 2026-12-24 · The first password mail to a real Gmail address was still not delivered after 15 minutes; the reminder sent in the same second arrived at once, in the Promotions tab. Likely (not proven): a domain of one day old, and a button to vercel.app while the sender is luktie.nl. The links match the sender once luktie.nl is live. Repeat the test then, with Outlook too, before inviting testers.
- Test mail goes to `delivered+<label>@resend.dev`, readable in Resend. Addresses at example.com bounce, which hurts the domain.

## Not verified yet
- 2026-12-24 · Checked for real on the preview: reset mail, new password in another browser, the used link refused, one reminder for two calls, stopping by its link. The links to luktie.nl were checked on 29 Dec.
- 2026-12-24 · With "Confirm email" off, someone can sign up with another person's address and switch reminders on. That person gets at most 7 mails, each with a stop link.
- 2026-12-25 · A broken page or route reaches PostHog as `server_crashed`, also from a real Vercel preview (3 of 3 pages, 1 of 1 route). Not reported: an address with a broken percent code, such as `/les/%E0%A4%A`; Next answers those with a 500 in a local build before our code runs. Nobody gets there through the app.
- 2026-12-25 · With Supabase down and an expired login, `/` took 25 s to answer in a local build. Not solved; the app does load after that.
- 2026-12-23 · `next build` on Vercel needs `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (see `.env.example`). Without them the app builds but runs guest-only.

- 2026-12-29 · luktie.nl: a password mail to a resend.dev test address arrived and links to luktie.nl/wachtwoord. Vercel's firewall gives automated browsers a 403 after a few pages (`x-vercel-mitigated: challenge`), so that link was not opened there by script.

## Accepted for the beta
- 2026-12-23 · The learning goal ("Waar wil je AI voor gebruiken?") stays on the device: the `profiles.experience` column only allows nieuw/soms/vaak, so it is not reused and nothing fills it any more. Keeping the goal in the account needs a new column (migration not made).
- 2026-12-23 · `/api/coach/answer` lets anyone send their own text to the model and read a free answer (max 350 tokens, same per-IP counter as the feedback). It uses the same daily allocation.
- 2026-12-23 · Own words in a "bouw" gap are graded by a simple rule (two words or more, no "iets", "of zo" and the like), so nonsense of two words counts as strong.
- 2026-12-23 · Skill XP counts the best score per level, so replaying a level only adds when you beat it.
- 2026-12-23 · XP, streak and accuracy are written by the browser under RLS, so a player can edit their own numbers. Move to server-side scoring before anything competitive or paid.
- 2026-12-23 · Without the Cloudflare keys, and on every fallback, the "Jouw beurt" coach is rule-based: it looks for words, so it can miss a good prompt or accept a thin one.
- 2026-12-23 · Workers AI free allocation is 10,000 Neurons per day, reset at 00:00 UTC (estimate: several hundred reviews). A call that hangs for 8 s gets a second one, so slow moments use more. After that Cloudflare answers 429 and learners silently get the rule-based coach until the reset. On Workers Paid, use above the allocation is billed instead. The only sign is a `Coach fallback:` line in the server logs.
- 2026-12-23 · `/api/coach` allows 10 requests per minute per IP, then answers with the local coach. The counter is in memory, so per server instance only: not a hard cap. A whole office or school behind one IP shares it.
- 2026-12-23 · The answer to "Welke assistent ga jij gebruiken?" (level 0.2) stays on the device and is not used yet (0.3 wants a tool-specific line).
- 2026-12-24 · Today's practice time follows the account (migration `20261225200000_practice_and_found.sql`, applied to the live project on 2026-12-25); the "shown once" flag stays on the device. When a write gets no answer and another device adds time before the next read, the unanswered time may be dropped rather than counted twice. Practice time counts lesson steps only (not "Jouw beurt"), at most 60 s per step.

## Content to confirm (Yonathan)
- Nothing open here. Yonathan approved the coach's rules per level and the three bins in 0.10 on 25 Dec.

## Deploys
- Previews come from branch `beta-preview`. `main` is the production branch on Vercel: pushing it deploys production, which needs the owner's yes.

## Coach quality (25 Dec, real AI on the preview)
- Tested with 89 prompts before and 100 after the rules Yonathan approved, then 38 of them again after the last wording. No vague prompt was called "sterk". The example prompts from the lessons pass, except where a blank in [haakjes] is still empty; one of those (1.4, only the topic empty) does pass. The example answers (8) used placeholders and invented no facts.
- Speed: half of the answers came within 2.5 s, the slowest took 6.5 s. 2 of the 100 fell back to the local coach, in the last 38 none.
- The model's answers vary per call: a short or sloppy prompt can miss "Context" or "Vorm" once and pass the next time ("checklist ai", three tasks named in passing in 0.6).
- After a change in these instructions, run real prompts again: the unit tests stay green when the model starts judging differently.
- Env var `COACH_TEST_KEY` (preview, beta-preview) is unused and can be deleted in Vercel, with Yonathan's yes.

## Account and settings (23 Dec)
- 2026-12-24 · Sign-up, login, sync to a second device, sign-out and account deletion run in `npm run play` against a real Supabase login and database in Docker, with the repo's migrations. On the live project sign-up and saving progress were done for real; deletion there not yet.
- A setting (goal, office or student, AI feedback) that could not be saved is not sent again: the next sync takes the account's old value back. The learner does see “Opslaan lukt nu niet”. A "no" to AI feedback does hold on the device itself, but another device may still see the old "yes".
- Bonus endings follow the account since the same migration. What could not be stored yet stays on the device after signing out, for the same account (`src/lib/parked.ts`).
- The 7-day row knows the days of the current streak and the day each level was first finished; other replay days after a broken streak are not stored.
- With a forced light or dark theme the browser's status bar colour still follows the system.
- Sound, vibration and the animations have not been tried on a real phone (asked of Yonathan). iOS Safari does not vibrate.
- `/privacy` shows name, trade name, KvK number and Yonathan's own e-mail address (`owner` in `src/config/brand.ts`), no street address. Art. 3:15d BW asks online services for a business address too, also free ones when it is an economic activity, and a btw-id when liable for VAT; it does not name a phone number, the ACM does for selling to consumers (checked 25 Dec, not legal advice). Yonathan prefers no phone number or address; the choice about the address is open.

## Analytics (24 Dec)
- Vercel's DPA covers only Pro and Enterprise (vercel.com/legal/dpa), so on the free plan there is no processing agreement with Vercel. Yonathan accepted that for the beta (24 Dec); settle it, or the host, before launch.
- Existing accounts and devices past the start screen see the notice only under Account. Nobody outside the project had one on 24 Dec; tell them yourself if that changed.
- `/api/stats` takes 300 events a minute per address, counted per server instance: a brake against filling the PostHog quota, not a guarantee.
- Someone who opens a lesson link directly, without the start screen, does not see the notice; it is then only at sign-up and under Account.
- 2026-12-24 · Signing out has no time limit on the login server itself: if that hangs, the button stays on "Bezig…" until the browser gives up. A failing login server is handled.
