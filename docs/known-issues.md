# Known issues

## Owner actions before the beta (Supabase dashboard)
- 2026-12-23 · Turn **Confirm email OFF** (Authentication > Sign In / Providers > Email) for the beta. With it on, a new account has no session until the link is clicked, and the built-in mail service only delivers to members of the Supabase organisation.
- 2026-12-23 · If confirmation stays on: set **Site URL** and **Redirect URLs** to the deployed address (default is localhost) and configure an SMTP provider.

## E-mail
- Done on 2026-12-24: mail.luktie.nl verified in Resend, Supabase SMTP and the "Reset password" template, `20261224100000_reminders.sql` applied, `daily-reminder` deployed with `verify_jwt` off. Redirect URLs: only exact `/wachtwoord` addresses (no wildcard: the link gives access to the account).
- Still to do, only when luktie.nl serves the app (the mails link to it): apply `20261224100100_reminder_schedule.sql`. Until then nobody gets a reminder. Check then that Supabase has Site URL `https://luktie.nl` and `https://luktie.nl/wachtwoord` under Redirect URLs (asked of the owner on 24 Dec, not visible from here; add the www address if the app is served there), or the reset link goes to the wrong page.
- 2026-12-24 · The first password mail to a real Gmail address was still not delivered after 15 minutes; the reminder sent in the same second arrived at once, in the Promotions tab. Likely (not proven): a domain of one day old, and a button to vercel.app while the sender is luktie.nl. The links match the sender once luktie.nl is live. Repeat the test then, with Outlook too, before inviting testers.
- Test mail goes to `delivered+<label>@resend.dev`, readable in Resend. Addresses at example.com bounce, which hurts the domain.

## Not verified yet
- 2026-12-24 · Checked for real on the preview: reset mail, new password in another browser, the used link refused, one reminder for two calls, stopping by its link. Not yet: the hourly schedule, and the links to luktie.nl.
- 2026-12-24 · With "Confirm email" off, someone can sign up with another person's address and switch reminders on. That person gets at most 7 mails, each with a stop link.
- 2026-12-23 · The model's quotes and the example answer (`/api/coach/answer`) have never run against Cloudflare; tests mock `fetch`, and the screen was checked with mocked routes. On the preview: check that the marks cover sensible pieces and read one example answer.
- 2026-12-23 · The Cloudflare coach has never called Cloudflare (no keys in the build sandbox); tests mock `fetch`. After setting the two variables, check one review and the server logs for `Coach fallback:`, and judge the Dutch feedback.
- 2026-12-23 · Signup, login and saving progress have not run against the real Supabase project: the build sandbox cannot reach supabase.co. Verified instead: RLS and the profile trigger with SQL on the real database (rolled back), and the client flow against a local stand-in. Do one real signup, play a level, reload.
- 2026-12-23 · `next build` on Vercel needs `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (see `.env.example`). Without them the app builds but runs guest-only.

## Accepted for the beta
- 2026-12-23 · The learning goal ("Waar wil je AI voor gebruiken?") stays on the device: the `profiles.experience` column only allows nieuw/soms/vaak, so it is not reused and nothing fills it any more. Keeping the goal in the account needs a new column (migration not made).
- 2026-12-23 · `/api/coach/answer` lets anyone send their own text to the model and read a free answer (max 350 tokens, same per-IP counter as the feedback). It uses the same daily allocation.
- 2026-12-23 · Own words in a "bouw" gap are graded by a simple rule (two words or more, no "iets", "of zo" and the like), so nonsense of two words counts as strong.
- 2026-12-23 · Skill XP counts the best score per level, so replaying a level only adds when you beat it.
- 2026-12-23 · XP, streak and accuracy are written by the browser under RLS, so a player can edit their own numbers. Move to server-side scoring before anything competitive or paid.
- 2026-12-23 · Without the Cloudflare keys, and on every fallback, the "Jouw beurt" coach is rule-based: it looks for words, so it can miss a good prompt or accept a thin one.
- 2026-12-23 · Workers AI free allocation is 10,000 Neurons per day, reset at 00:00 UTC (estimate: several hundred reviews). After that Cloudflare answers 429 and learners silently get the rule-based coach until the reset. On Workers Paid, use above the allocation is billed instead. The only sign is a `Coach fallback:` line in the server logs.
- 2026-12-23 · `/api/coach` allows 10 requests per minute per IP, then answers with the local coach. The counter is in memory, so per server instance only: not a hard cap. A whole office or school behind one IP shares it.
- 2026-12-23 · The answer to "Welke assistent ga jij gebruiken?" (level 0.2) stays on the device and is not used yet (0.3 wants a tool-specific line).
- 2026-12-24 · Today's practice time follows the account only after migration `20261225200000_practice_and_found.sql` is applied to the live project (not done yet); the "shown once" flag stays on the device. When a write gets no answer and another device adds time before the next read, the unanswered time may be dropped rather than counted twice. Practice time counts lesson steps only (not "Jouw beurt"), at most 60 s per step.

## Content to confirm (Yonathan)
- 2026-12-23 · 0.10 Sorteer has 3 bins; a Waar/niet waar group re-queues as one puzzle. Both are built that way.
- 2026-12-23 · Coach rubrics per level (`src/lib/coach/rubric.ts`) were derived from each level's "Je leert" and example prompt; they need your sign-off like other content.

## Deploys
- Previews come from branch `beta-preview`. `main` is the production branch on Vercel: pushing it deploys production, which needs the owner's yes.

## Coach quality (Cloudflare test, 23 Dec, 10 prompts)
- All 10 answered by Gemma 4 26B (1.4–11 s), natural Dutch with je/jij, ignored the injection prompt, didn't fixate on spelling.
- Misses: an English prompt got "Taak" marked missing; a strong Monday-overview prompt got "Context" marked missing though it says "berichten hieronder". Rubric/prompt tuning needed.
- 23 Dec: system prompt tightened (examples per part, judge meaning in any language, praise a strong prompt first). Not yet re-tested against Cloudflare; rerun the two missed prompts on the preview.
- Leftover env var COACH_TEST_KEY (preview, beta-preview) is unused and can be deleted in Vercel.
- Re-test after tuning (23 Dec): both misses fixed. New risk: the vague English quote prompt is now called "sterk" (too lenient; level 1.2's rubric only checks sentence + task).

## Account and settings (23 Dec)
- 2026-12-24 · Sign-up, login, sync to a second device, sign-out and account deletion run in `npm run play` against a real Supabase login and database in Docker, with the repo's migrations. Not yet done with an account on the live project.
- A setting (goal, office or student, AI feedback) that could not be saved is not sent again: the next sync takes the account's old value back. The learner does see “Opslaan lukt nu niet”. A "no" to AI feedback does hold on the device itself, but another device may still see the old "yes".
- Bonus endings follow the account only after the same migration is applied to the live project. Until then they stay on the device, and signing out keeps them there for the same account (`src/lib/parked.ts`).
- Not tested: Safari or a real iPhone (no WebKit in the cloud session), sound by ear.
- The 7-day row knows the days of the current streak and the day each level was first finished; other replay days after a broken streak are not stored.
- With a forced light or dark theme the browser's status bar colour still follows the system.
- Sound, vibration and the animations have not been tried on a real phone. iOS Safari does not vibrate.
- `/privacy` shows Yonathan's own e-mail address for now (`owner` in `src/config/brand.ts`). Before the app is public or paid, a business site must also show the visiting address from the KvK register (unless shielded), a phone number and the btw-id.
- Live check 23 Dec 22:47: quotes come back verbatim and sensible; one of two feedback calls timed out at 20 s (falls back to the local coach), so the longer instructions may be slow; watch the logs for "Coach fallback". The example answer invented dates and reasons; the answer instructions now ask for [haakjes] placeholders instead of invented facts (not yet re-tested live).

## Analytics (24 Dec)
- Vercel's DPA covers only Pro and Enterprise (vercel.com/legal/dpa), so on the free plan there is no processing agreement with Vercel. Yonathan accepted that for the beta (24 Dec); settle it, or the host, before launch.
- Existing accounts and devices past the start screen see the notice only under Account. Nobody outside the project had one on 24 Dec; tell them yourself if that changed.
- `/api/stats` has no rate limit: somebody could fill the PostHog quota with valid but fake events.
- Someone who opens a lesson link directly, without the start screen, does not see the notice; it is then only at sign-up and under Account.
- 2026-12-24 · Signing out has no time limit on the login server itself: if that hangs, the button stays on "Bezig…" until the browser gives up. A failing login server is handled.
