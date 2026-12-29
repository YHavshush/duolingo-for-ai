import { getLevel } from "@/content/levels";
import { PERSONAS, type Persona, type PuzzleType } from "@/content/types";
import { ROUND_IDS, type RoundId } from "@/lib/scene/rounds";
import { FOCUSES, type Focus } from "@/lib/focus";
import { SOURCES, type ShareWay, type Source } from "@/lib/share";
import { GOALS, type Goal } from "@/lib/sync";
import { CODE_PLACE, CRASH_KINDS, SCREENS, type CrashKind, type Screen } from "./crash";
import { AUTH_ERRORS, type AuthError } from "./errors";

/** Everything we measure. No event has room for free text, a name or an e-mail address. */
export type Events = {
  /** Once per device per day. `day` is 0 on the first day, 1 the day after, and so on. */
  day_active: { day: number; signed_in: boolean };
  /** `intro`: false when the landing page's link skipped the welcome screen. `via`: the kind of link somebody came in with, when it was one of ours. */
  start_viewed: { intro?: boolean; via?: Source };
  start_answered: { step: number; persona?: Persona; focus?: Focus; goal?: Goal };
  /** The "Bewaar je voortgang" screen after a guest's first lesson. */
  save_offered: Record<never, never>;
  signup_viewed: Record<never, never>;
  signup_done: { confirm_email: boolean };
  signup_failed: { reason: AuthError };
  login_done: Record<never, never>;
  login_failed: { reason: AuthError };
  lesson_started: { level: string; persona: Persona; signed_in: boolean; replay: boolean };
  question_answered: { level: string; puzzle: string; type: PuzzleType; ok: boolean; first_try: boolean };
  /** `accuracy`: percentage right on the first try. */
  lesson_finished: { level: string; persona: Persona; signed_in: boolean; replay: boolean; accuracy: number; mistakes: number };
  /** `missed`: wrong on the first try, so they come back once more. */
  review_finished: { questions: number; missed: number };
  prompt_checked: { level: string; ai: boolean; found: number; total: number };
  prompt_failed: { level: string };
  prompt_skipped: { level: string };
  bonus_played: { round: RoundId; mistakes: number };
  /** The link was passed on: through the share sheet or copied. Never to whom. */
  app_shared: { way: ShareWay };
  /** Something broke. `at`: file, line and column in our built code. */
  app_crashed: { where: "screen" | "app" | "script" | "promise"; kind: CrashKind; at?: string; screen: Screen; level?: string };
};
export type EventName = keyof Events;

type Check = (value: unknown, props: Record<string, unknown>) => boolean;
const oneOf =
  (values: readonly unknown[]): Check =>
  (v) =>
    values.includes(v);
const flag: Check = (v) => typeof v === "boolean";
const count: Check = (v) => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 1000;
const level: Check = (v) => typeof v === "string" && getLevel(v) !== undefined;
const puzzleOf = (props: Record<string, unknown>) =>
  getLevel(String(props.level))?.puzzles.find((p) => p.id === props.puzzle);
const optional =
  (check: Check): Check =>
  (v, props) =>
    v === undefined || check(v, props);

const persona = oneOf(PERSONAS);
const reason = oneOf(AUTH_ERRORS);

const CHECKS: { [E in EventName]: { [P in keyof Required<Events[E]>]: Check } } = {
  day_active: { day: count, signed_in: flag },
  // Optional: a tab still open on an older version does not send `intro`.
  start_viewed: { intro: optional(flag), via: optional(oneOf(SOURCES)) },
  start_answered: {
    step: oneOf([1, 2, 3]),
    persona: optional(persona),
    focus: optional(oneOf(FOCUSES)),
    goal: optional(oneOf(GOALS)),
  },
  save_offered: {},
  signup_viewed: {},
  signup_done: { confirm_email: flag },
  signup_failed: { reason },
  login_done: {},
  login_failed: { reason },
  lesson_started: { level, persona, signed_in: flag, replay: flag },
  question_answered: {
    level,
    puzzle: (_, props) => puzzleOf(props) !== undefined,
    type: (v, props) => PERSONAS.some((p) => puzzleOf(props)?.[p].type === v),
    ok: flag,
    first_try: flag,
  },
  lesson_finished: { level, persona, signed_in: flag, replay: flag, accuracy: count, mistakes: count },
  review_finished: { questions: count, missed: count },
  prompt_checked: { level, ai: flag, found: count, total: count },
  prompt_failed: { level },
  prompt_skipped: { level },
  bonus_played: { round: oneOf(ROUND_IDS), mistakes: count },
  app_shared: { way: oneOf(["sheet", "copy"]) },
  app_crashed: {
    where: oneOf(["screen", "app", "script", "promise"]),
    kind: oneOf(CRASH_KINDS),
    at: optional((v) => typeof v === "string" && CODE_PLACE.test(v)),
    screen: oneOf(SCREENS),
    level: optional(level),
  },
};

/**
 * The only gate to the analytics service: an event passes when its name is known and every
 * property is known and has an expected value. Null otherwise. So typed text cannot get out,
 * not even by a mistake elsewhere in the app.
 */
export function cleanEvent(event: unknown, props: unknown): { event: EventName; props: Record<string, unknown> } | null {
  if (typeof event !== "string" || !Object.hasOwn(CHECKS, event)) return null;
  if (typeof props !== "object" || props === null || Array.isArray(props)) return null;
  const checks = CHECKS[event as EventName] as Record<string, Check>;
  const given = props as Record<string, unknown>;
  if (Object.keys(given).some((name) => !Object.hasOwn(checks, name))) return null;
  if (Object.entries(checks).some(([name, check]) => !check(given[name], given))) return null;
  return { event: event as EventName, props: given };
}
