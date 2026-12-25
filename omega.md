# Omega (one page)

Source: https://murphmaxxing.com/vault/omega-agent-orchestration (read 2026-12-21). Not github.com/future-agi/omega.
Items marked (reconstructed) are my wording, not from the page.

## Roles
| Role | Model | Effort | Job |
|---|---|---|---|
| Orchestrator (main session) | Opus | medium to xhigh per task | Plans, writes briefs, checks results. No bulk work: never writes the code itself. |
| scout | Haiku 5.5 | low | Finds files, answers code questions with paths and lines. Never edits. |
| builder | Haiku 5.5 | medium | Small exact changes to a clear brief; runs the check. |
| engineer | Sonnet 5.5 | high | Hard multi-file parts, unclear bugs. Reports what it was unsure about. |
| reviewer | Sonnet 5.5 | high, read-only | Reads a diff against the brief, lists what fails. |
| ui-reviewer (my addition) | Opus | high | Apps with screens: uses the app by hand in a browser and reports what looks, feels or reads wrong. |

Rule: cheapest model and lowest effort that passes the check. Opus is for planning, checking and the ui-reviewer (judging a screen needs the best eye); building always goes to builder or engineer, because a lead that builds itself burns the usage limit. Role files: `.claude/agents/` (from `agents/` in the toolkit).

## Flow
1. Start: read CLAUDE.md and `docs/progress.md`, `docs/decisions.md`, `docs/known-issues.md`, `docs/lessons.md`, `docs/todo.md` (create empty if missing).
2. Plan; list the agents this phase uses and write one brief per worker: goal, files to read, `Done when:` (a command or visible result). No solo phases; the coordinator checks the list before accepting work, and a build phase without a builder or engineer fails that check.
3. Haiku for quick well-defined work, Sonnet for judgment calls.
4. Orchestrator re-runs the worker's check itself. Failure goes back with the output attached. "Never pass on a worker's report unchecked."
5. Haiku fails the same check twice: hand to engineer.
6. End: report who built (agent and model) and cost per model (cloud session: `modelUsage` in the newest `result` event of your own session via `list_events`, subagents included, current turn not; none yet: say so. CLI: ask me to run `/usage`); update progress, decisions, gotchas; propose skill edits from this session's evidence; apply only after my OK (`/reflect`, see methods/ in the toolkit). `/reflect` also promotes lessons that repeat (2+ entries) into permanent rules in CLAUDE.md or the agent files, then removes them from lessons.md.

## To-do list
`docs/todo.md` is the one list for open points, review findings and promises. What you promise, or a review finds and you don't fix at once, goes on it. The orchestrator keeps it: when a job is done, say what is still open and start the next item that waits on no one as a new job, until the list is empty. An item leaves only with an outcome: fixed, no longer applies, or decided by me.

## Feedback and lessons
- A correction is any message that says something you did or proposed is wrong, missing, unclear or against an earlier agreement, also when it is mixed with a new ask. In the same turn, append one line to `docs/lessons.md`: `date | what was wrong | why | rule going forward` (no repo yet: keep it in project memory and copy it in at the first commit).
- Check my feedback before acting. Good feedback states the principle (the why or an example), not just the change. If mine is vague ("make it better", "change X" with no reason), ask for the why or an example first. Every reply to a correction ends with one visible line: `Feedback: clear | vague (missing: …) · logged in lessons.md`. A skipped check is then visible to me, as the agent list is for Omega. Do this every time, not only when asked, so I learn to give good feedback (Kenshi podcast: passable around round 6).

## SDLC stages (one short round through all 6, not waterfall)
| # | Stage | Omega loop | Who decides |
|---|---|---|---|
| 1 | Requirements | Interview + kickoff doc + `Done when:` checks | Me (gate) |
| 2 | Design | UI/UX, wireframes, level flow: agents propose | Me (gate) |
| 3 | Build | builder / engineer agents | Agents |
| 4 | Test | Tests + reviewer vs `Done when:`; changed screens or user-facing text also go to ui-reviewer before preview, high findings fixed; orchestrator re-runs checks | Agents |
| 5 | Deploy | Vercel preview; production only after my OK | Me (gate) |
| 6 | Maintain and learn | Feedback into `docs/lessons.md` (see Feedback and lessons); at phase end, count corrections vs logged lines and say the numbers | Agents propose |

Human gates only at 1, 2, 5, plus what CLAUDE.md says to ask first. No feature code before 1 and 2 are signed off. Then repeat with the next small slice.

Brief format (reconstructed): Repo / Goal / Read first / Done when.

## Settings
- One job, one conversation: a long one is re-read at every step, so start the next job fresh.
- Few jobs side by side, and one ui-reviewer at a time: five jobs with their own ui-reviewers used up a 5-hour limit in half an hour.
- `/effort high` everyday, `xhigh` big builds. Opus starts on medium.
- `export CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=40` (60 for long builds) before launching.
- Leave `CLAUDE_CODE_SUBAGENT_MODEL` and `..._FORCE` unset so each agent keeps its model.
