# Decisions (agreed rules; reviewers check every phase against these)

- 2026-12-21 · Beta in Dutch, office workers first, students via a persona choice at signup. Same skills, different examples.
- 2026-12-21 · Signup is self-service email + password, not a magic link.
- 2026-12-21 · Content first: lesson path and content get Yonathan's sign-off before feature code.
- 2026-12-21 · General AI course (ChatGPT, Gemini, Copilot, Claude), not a Claude course.
- 2026-12-21 · About 10 levels per section plus a section check; never an 11th level, merge or move instead.
- 2026-12-21 · Basics (what AI is, screen, models, memory, projects, files, limits, privacy) live in Sectie 0; connectors/MCP/agents later.
- 2026-12-21 · Privacy content never bans; it teaches the questions (tool, plan, settings, employer/school, role).
- 2026-12-21 · Teach model families and concepts, not version numbers; model names come from one data file; volatile facts are checked before release.
- Full curriculum rules and coverage map: /mnt/project-files/curriculum/spec.md ("Afspraken", "Basislijst").
- 2026-12-23 · Curriculum structure approved (6 sections of ~10 levels); beta = Sectie 0 + 1 (20 levels + 2 checks), office and student versions.
- 2026-12-23 · "Jouw beurt" feedback goes through the `PromptCoach` interface (`src/lib/coach/types.ts`): `review({ levelId, persona, prompt })` returns `{ summary, parts, warnings }`. Server-side only, behind `POST /api/coach`. One implementation now: the local rule-based coach (`local.ts` + per-level `rubric.ts`), no external AI and no key. To swap provider (likely Cloudflare Workers AI), add an implementation and return it from `getCoach()` in `src/lib/coach/index.ts`; UI and route stay as they are.
- 2026-12-23 · Accounts: Supabase (EU) with `@supabase/ssr`; `src/proxy.ts` refreshes the session. Tables `profiles` (persona, xp, streak, last_day) and `progress` (one row per level id), RLS to own rows only; schema in `supabase/migrations/`.
- 2026-12-23 · Progress lives in localStorage and is merged into the account when signed in (`mergeProgress` never loses levels and is safe to repeat). Guests can play level 0.1 only.
- 2026-12-23 · Design tokens are declared once in `@theme` in `src/app/globals.css` (default blauw); other accents via `data-accent` on `<html>`, dark via `prefers-color-scheme`. Mascot only on result, streak and wrong-answer help.
- 2026-12-23 · "Jouw beurt" provider: Cloudflare Workers AI, `@cf/google/gemma-4-26b-a4b-it` over REST (`src/lib/coach/cloudflare.ts`), used only when `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` are both set (server only). Any error, timeout (20 s; one real call took 11 s), 429 or unusable answer falls back to the local rule-based coach, so learners never see a provider error. The public shape of `CoachFeedback` is unchanged; ids and labels come from the rubric and the privacy/blanks warnings stay rule-based. This replaces "one implementation" above.
