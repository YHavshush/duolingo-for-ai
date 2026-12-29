# Analytics (PostHog, EU)

Question it answers: does the beta work? Where do people drop off, which lessons go wrong, do they come back?

## How it works
- `track()` in `src/lib/analytics/index.ts` posts to our own `/api/stats`, which checks the event and passes it to PostHog EU. No PostHog script in the app, no session recording, no automatic click capture.
- On only when `NEXT_PUBLIC_POSTHOG_KEY` (project key, `phc_`) is set at build time. Without it nothing is measured or stored, and the notice and switch are hidden.
- New event or property: add it to `Events` and `CHECKS` in `src/lib/analytics/events.ts`. Unknown names or values get a 400, so typed text cannot leave by accident. A `Stats failed` line in the server logs means that PostHog refused an event. More than 300 events a minute from one address get a 429 and are dropped (counted per server instance).
- Test and live data stay apart by `environment` (`preview`, `production`, `local`; from Vercel, not from the host name). In PostHog, "Filter out internal and test users" is set to `environment` = `production`; every chart uses it. Browsers driven by a test script (`navigator.webdriver`) are not counted; to test measuring itself, override that.

## Privacy
- PostHog gets a random number per device, renewed after 90 days, and the values below. No name, e-mail address, account id, prompt text, IP address or browser details; no person profiles.
- **Linked to the account only after a clear yes** (Account > Instellingen > "Help Luktie beter maken", off by default; not asked at sign-up): the device's number then becomes the account's number, on every device, without an end date. It is kept in the account's `user_metadata.stats` as `{ id, since, agreed }`, so no table was needed. Events carry `linked`. Taking the yes back, turning measuring off or deleting the account removes the number there: nothing measured leads back to the person any more, and the old events go when PostHog's retention ends (1 year on the free plan). Another device that is still signed in follows within about an hour, when its session renews. Signing out gives the device a new number.
- No consent pop-up: Dutch law exempts analytics with little effect on privacy (art. 11.7a Tw), if people are told. The landing page (its footer on `/` and `/kort`), the start screen and "Wat we bewaren" at sign-up say so, and the notice or Account > Instellingen > "Gebruik meten" turns it off and removes the number. A browser that sends Global Privacy Control or Do Not Track starts with it off.
- This is our reading of the ACM and AP guidance, not legal advice. Linking to the account goes further than that exemption, hence the separate yes. Session recordings or ads would need one too.

## Names
Built to grow without renaming, because a renamed event splits its history.
- Event: `thing_verb` in the past tense (`lesson_started`). A new feature gets a new thing: `checkout_started`, `plan_started`, `plan_cancelled`.
- Something extra about an existing event is a new property, not a new event: lessons per AI tool stay `lesson_started` with `tool` added.
- Never reuse a `level` or `puzzle` id for other content; give a new one.
- Lists of values may grow. Never change what an existing value means.

## Events
Every event also has `environment` and `version`; those from the browser have `linked`.

| Event | When | Properties |
| --- | --- | --- |
| `day_active` | first use on a day, per device | `day` (0 = first day), `signed_in` |
| `start_viewed` | question 1 for someone coming from the landing page (`/` or `/kort`), or the welcome screen after deleting an account; not on the landing page itself | `intro` (false when the landing page skipped the welcome screen), `via`, when the link had one |
| `start_answered` | each start question | `step` 1–3 with `persona`, `focus` or `goal` |
| `lesson_started`, `lesson_finished` | "Start", last question right | `level`, `persona`, `signed_in`, `replay`; finished also `accuracy`, `mistakes` |
| `question_answered` | each "Controleer" | `level`, `puzzle`, `type`, `ok`, `first_try` |
| `review_finished` | last question of a review right | `questions`, `missed` (its answers are not in `question_answered`) |
| `prompt_checked`, `prompt_failed`, `prompt_skipped` | "Jouw beurt" | `level`; checked also `ai`, `found`, `total` |
| `save_offered` | "Bewaar je voortgang", after each lesson a guest finishes | |
| `signup_viewed`, `signup_done`, `signup_failed` | sign-up form | `confirm_email`; `reason` |
| `login_done`, `login_failed` | login form | `reason` |
| `bonus_played` | a bonus run ended | `round`, `mistakes` |
| `app_shared` | "Stuur Luktie door" was used | `way`: `sheet` (phone or laptop share sheet) or `copy` |
| `app_crashed` | a screen (`where` = `screen`), the whole app (`app`), a click (`script`) or a promise breaks | `kind` of error, `at` (file:line:column in the built code), `screen`, `level` |
| `server_crashed` (server) | a page or route breaks on the server | `kind`, `at`, `route`, `type` |
| `coach_used` (server) | feedback given to somebody who said yes to AI | `level`, `coach` (`model` or `simple`), `reason` |
| `$ai_generation` (server) | each use of the AI model | speed, tokens, error kind, `$ai_span_name` (`feedback` or `example`); feedback also `level` |

The server events get a new random id each time, so they can't be tied to a device and the switch does not apply to them. They never hold the prompt or the answer. They fill PostHog's AI observability pages. PostHog's own wizard was not used (PR 5): it sends e-mail addresses.

There is no "quit" event: phones close apps without warning. Quitting is a `lesson_started` without a `lesson_finished`; the last `question_answered` shows where.

### Links that tell where people come from
Add `?via=whatsapp`, `?via=linkedin` or `?via=werkgever` to the address of the app; the share button uses `?via=gedeeld`. The list is `SOURCES` in `src/lib/share.ts`, and anything else is ignored. In PostHog: a funnel from `start_viewed` to `lesson_started`, broken down by `via`.

### Reading AI errors
`timeout` (over 20 s), `busy` (Cloudflare 429, usually the daily free allowance), `http_error`, `network`, `bad_answer` (answer we could not use), `limit` (over 10 requests a minute from one address).

### Reading crashes
The error's message is never sent: it can quote what somebody typed. `version` (on every event) is the commit that was live; a tab that was still open on an older version can be behind it. To find the line of an `app_crashed`, open `/_next/static/chunks/<file>` of that deployment at `at`, or build that commit. The file of a `server_crashed` is not served under `/_next/static`: you find it only by building that commit and looking in `.next/server/chunks`. At most 5 different crashes per visit; browser extensions are left out. People who turned measuring off send no crash reports either.

## Dashboards in PostHog (EU, project 416025)
| Dashboard | Shows |
| --- | --- |
| [Drop-off](https://eu.posthog.com/project/416025/dashboard/1244110) | start to account, the three start questions, failed sign-ups and logins |
| [Return visits](https://eu.posthog.com/project/416025/dashboard/1244111) | who comes back per day and week, also for `linked` only |
| [Lessons](https://eu.posthog.com/project/416025/dashboard/1244112) | started and finished, wrong first tries, "Jouw beurt" |
| [AI feedback](https://eu.posthog.com/project/416025/dashboard/1244113) | speed, errors, tokens, how often the simple coach takes over |
| [Crashes](https://eu.posthog.com/project/416025/dashboard/1244114) | app and server crashes |

They use the test-user filter, so they are empty until production has visitors. One number is one person: without a link, somebody with a phone and a laptop counts twice.
