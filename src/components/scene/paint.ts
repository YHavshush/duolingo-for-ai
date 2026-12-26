/**
 * Puts the drawings into the <svg>. React renders the empty <svg> and speech
 * bubble and never touches their content; only these functions do.
 */

import { robot, person, table, TEAM, laptop, type Mood, type Pose } from "@/lib/scene/draw";
import type { Outcome, Reaction, Round } from "@/lib/scene/rounds";

export type Stage = { frame: HTMLElement; svg: SVGSVGElement; bubble: HTMLElement };

/** The element with class "scene-<name>". */
export const part = (svg: SVGSVGElement, name: string) => svg.querySelector<SVGElement>(`.scene-${name}`);

export function fill(svg: SVGSVGElement, name: string, content: string) {
  const el = part(svg, name);
  if (el) el.innerHTML = content;
}

export const paintRobot = (svg: SVGSVGElement, pose: Pose) => fill(svg, "robot", robot(pose));

/** Draws the colleagues, the back row first. */
export function paintPeople(svg: SVGSVGElement, round: Round, mood: (i: number) => Mood) {
  const content = TEAM.map((_, i) => i)
    .filter((i) => i !== round.gone)
    .sort((a, b) => TEAM[a][1] - TEAM[b][1])
    .map((i) => person(i, mood(i), i === round.hat))
    .join("");
  fill(svg, "people", content);
}

/** A fresh stage: the room (as the outcome leaves it) with empty layers on top. */
export function paintRoom({ svg, bubble }: Stage, round: Round, outcome: Outcome | null, uid: string) {
  const room = outcome ? outcome.room(uid) : round.emptyRoom(uid);
  svg.innerHTML = `<g class="scene-room">${room}</g><g class="scene-people"></g>${table}<rect class="scene-dark" y="-200" width="400" height="560" fill="#0a1040" opacity="${outcome?.dark ? 0.5 : 0}"/><g class="scene-prop"></g><g class="scene-extra"></g><g class="scene-robot"></g><g class="scene-conf"></g>`;
  bubble.hidden = true;
}

/** The still picture: before the first attempt, or the end of the last one. */
export function paintRest(stage: Stage, round: Round, outcome: Outcome | null, uid: string) {
  const { svg } = stage;
  paintRoom(stage, round, outcome, uid);
  paintPeople(svg, round, outcome ? outcome.mood : () => "idle");
  if (outcome && !outcome.there) fill(svg, "people", "");
  if (outcome) fill(svg, "prop", outcome.prop());
  paintRobot(svg, !outcome ? "idle" : outcome.mistakes ? "oops" : "cheer");
}

/** Just above the heads of the back row, so that a bubble never covers a face. */
const ABOVE_TEAM = 100;

/** A cake so tall that a bubble above it reaches the robot's own bubble. */
export const isTall = ({ svg }: Stage, round: Round) =>
  round.id === "taart" && (part(svg, "prop") as SVGGElement).getBBox().y - 6 < ABOVE_TEAM;

/** A speech bubble above whoever reacts. */
export function paintReaction({ frame, svg, bubble }: Stage, round: Round, { at, text }: Reaction) {
  let x: number;
  let y: number;
  if (at === "bot") return;
  // Never over the cake, however tall it is.
  const cakeTop = round.id === "taart" ? (part(svg, "prop") as SVGGElement).getBBox().y - 6 : Infinity;
  if (at === "mouse") [x, y] = [326, Math.min(212, cakeTop)];
  else if (at === "pieter") {
    [x, y] = [319, 236];
    fill(svg, "extra", laptop);
  } else {
    // The tail points straight down at the speaker; a front-row speaker sits in the gap between two back-row heads.
    // On Monday a front-row speaker's tail points at the head just behind: between two heads it pointed at nobody.
    const aside = round.id === "maandag" && TEAM[at][1] > 150 ? 20 : 0;
    [x, y] = [TEAM[at][0] + aside, Math.min(ABOVE_TEAM, cakeTop)];
  }
  bubble.hidden = false;
  bubble.textContent = text;
  const width = frame.clientWidth;
  const half = bubble.offsetWidth / 2 + 6;
  // In the Monday round the calendar hangs on the left, up to 112 of the 400 wide.
  const from = round.id === "maandag" ? (112 / 400) * width : 0;
  bubble.style.left = `${Math.min(width - half, Math.max(from + half, (x / 400) * width))}px`;
  bubble.style.top = `${((y + round.up) / (360 + round.up)) * 100}%`;
}
