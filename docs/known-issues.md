# Known issues

## Owner actions before the beta (Supabase dashboard)
- 2026-12-23 · Turn **Confirm email OFF** (Authentication > Sign In / Providers > Email) for the beta. With it on, a new account has no session until the link is clicked, and the built-in mail service only delivers to members of the Supabase organisation.
- 2026-12-23 · If confirmation stays on: set **Site URL** and **Redirect URLs** to the deployed address (default is localhost) and configure an SMTP provider.

## Not verified yet
- 2026-12-23 · Signup, login and saving progress have not run against the real Supabase project: the build sandbox cannot reach supabase.co. Verified instead: RLS and the profile trigger with SQL on the real database (rolled back), and the client flow against a local stand-in. Do one real signup, play a level, reload.
- 2026-12-23 · `next build` on Vercel needs `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (see `.env.example`). Without them the app builds but runs guest-only.

## Accepted for the beta
- 2026-12-23 · XP, streak and accuracy are written by the browser under RLS, so a player can edit their own numbers. Move to server-side scoring before anything competitive or paid.
- 2026-12-23 · The "Jouw beurt" coach is rule-based: it looks for words, so it can miss a good prompt or accept a thin one. `/api/coach` has no rate limit; add one before swapping in a paid or metered model.
- 2026-12-23 · Guests always see the office version of level 0.1; the persona is chosen at signup and cannot be changed afterwards.
- 2026-12-23 · The answer to "Welke assistent ga jij gebruiken?" (level 0.2) stays on the device and is not used yet (0.3 wants a tool-specific line).
- 2026-12-23 · No password reset flow yet.

## Content to confirm (Yonathan)
- 2026-12-23 · 0.10 Sorteer has 3 bins; a Waar/niet waar group re-queues as one puzzle. Both are built that way.
- 2026-12-23 · Coach rubrics per level (`src/lib/coach/rubric.ts`) were derived from each level's "Je leert" and example prompt; they need your sign-off like other content.

## Deploys
- Previews come from branch `beta-preview`. `main` is the production branch on Vercel: pushing it deploys production, which needs the owner's yes.
