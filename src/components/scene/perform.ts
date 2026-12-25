/** One attempt, acted out: think aloud, fetch, reveal, reactions. */

import { cakeBox, confetti, mouse } from "@/lib/scene/draw";
import type { Outcome, Round } from "@/lib/scene/rounds";
import { fill, paintPeople, paintReaction, paintRobot, paintRoom, part, type Stage, isTall } from "./paint";
import type { Show } from "./show";
import { tone, tune } from "./tone";

type Run = {
  show: Show;
  stage: Stage;
  round: Round;
  outcome: Outcome;
  uid: string;
  say: (text: string, thinking?: boolean) => void;
};

const BOUNCE = [{ transform: "none" }, { transform: "translateY(-7px)" }, { transform: "none" }];
const OFFSTAGE = "translateX(-190px)";

export async function perform({ show, stage, round, outcome, uid, say }: Run) {
  const { svg, frame, bubble } = stage;
  const bob = () => part(svg, "bob");

  paintRoom(stage, round, null, uid);
  paintPeople(svg, round, () => "idle");
  paintRobot(svg, "think");

  // 1. The robot thinks aloud: every guess is heard before it is seen.
  if (!outcome.guesses.length) {
    say("Alles staat erin. Ik hoef niets te gokken!", true);
    tune([520, 660, 780]);
    await show.wait(1300);
  }
  for (const guess of outcome.guesses) {
    say(guess, true);
    tone(300 + Math.random() * 90, 0, 0.1, "triangle");
    void show.move(
      bob(),
      [{ transform: "none" }, { transform: "rotate(-2deg) translateY(-3px)" }, { transform: "none" }],
      { duration: 350 },
    );
    await show.wait(1000 + guess.length * 17);
  }

  // 2. Off to arrange it; meanwhile time jumps.
  say("Komt voor elkaar!");
  paintRobot(svg, "idle");
  for (let i = 0; i < 6; i++) tone(180 + (i % 2) * 50, i * 0.13, 0.05, "square", 0.03);
  await show.move(part(svg, "robot"), [{ transform: "none" }, { transform: OFFSTAGE }], {
    duration: 500,
    easing: "ease-in",
  });
  paintRoom(stage, round, outcome, uid);
  paintPeople(svg, round, () => "idle");
  paintRobot(svg, "carry");
  if (!outcome.there) {
    void show.move(
      part(svg, "people"),
      [
        { transform: "none", opacity: 1 },
        { transform: "translateX(260px)", opacity: 0 },
      ],
      { duration: 800, easing: "ease-in" },
    );
    void show.move(part(svg, "dark"), [{ opacity: 0 }, { opacity: outcome.dark ? 0.5 : 0 }], { duration: 900 });
  }
  if (round.id === "taart") {
    const spin = { duration: 1100, easing: "ease-out" };
    void show.move(part(svg, "mm"), [{ transform: "rotate(-1440deg)" }, { transform: "none" }], spin);
    void show.move(part(svg, "hh"), [{ transform: "rotate(-120deg)" }, { transform: "none" }], spin);
  }
  void show.move(bob(), BOUNCE, { duration: 240, iterations: 4 });

  const walkIn = [{ transform: OFFSTAGE }, { transform: "none" }];
  if (round.id === "taart") {
    fill(svg, "prop", cakeBox());
    const box = part(svg, "box");
    void show.move(box, [{ transform: "translate(-345px,34px)" }, { transform: "translate(-143px,34px)" }], {
      duration: 1000,
      easing: "ease-out",
    });
    await show.move(part(svg, "robot"), walkIn, { duration: 1000, easing: "ease-out" });
    await show.move(
      box,
      [{ transform: "translate(-143px,34px)" }, { transform: "translate(-60px,-60px)", offset: 0.55 }, { transform: "none" }],
      { duration: 450, easing: "ease-in-out" },
    );
    if (box) {
      box.style.transformBox = "fill-box";
      box.style.transformOrigin = "50% 100%";
    }
    tune([220, 240, 260, 280], 0.12, 0.06, "triangle");
    await show.move(
      box,
      [
        { transform: "none" },
        { transform: "rotate(-4deg)" },
        { transform: "rotate(4deg)" },
        { transform: "rotate(-6deg)" },
        { transform: "scale(1.15,.8)" },
      ],
      { duration: 620 },
    );
  } else {
    await show.move(part(svg, "robot"), walkIn, { duration: 900, easing: "ease-out" });
  }

  // 3. The reveal: the robot is proud, also when it is wrong.
  if (!outcome.there) fill(svg, "people", "");
  fill(svg, "prop", outcome.prop());
  paintRobot(svg, "proud");
  say(outcome.brag);
  tune([523, 659, 784, 1047], 0.09, 0.2);
  if (round.id === "taart") {
    const prop = part(svg, "prop");
    if (prop) {
      prop.style.transformBox = "fill-box";
      prop.style.transformOrigin = "50% 100%";
    }
    if (outcome.huge) {
      const shake = [0, -6, 6, -5, 4, 0].map((x) => ({ transform: `translate(${x}px,${x / 2}px)` }));
      void show.move(frame, shake, { duration: 450 });
    }
    await show.move(
      prop,
      [
        { transform: "scale(.2,0)" },
        { transform: "scale(.85,1.25)", offset: 0.45 },
        { transform: "scale(1.08,.92)", offset: 0.7 },
        { transform: "scale(1)" },
      ],
      { duration: 650, easing: "ease-out" },
    );
  } else {
    [...(part(svg, "board-text")?.children ?? [])].forEach((text, i) => {
      void show.move(
        text,
        [
          { opacity: 0, transform: "translateX(-12px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 220, delay: i * 260 },
      );
    });
    const roll = part(svg, "roll");
    if (outcome.long && roll) {
      roll.style.transformBox = "fill-box";
      roll.style.transformOrigin = "30% 0";
      void show.move(roll, [{ transform: "scale(.35,0)" }, { transform: "scale(.35,1)", offset: 0.4 }, { transform: "none" }], {
        duration: 1500,
      });
    }
    await show.wait(1700);
  }
  await show.wait(1100);

  // 4. The consequences, one by one.
  if (outcome.there) paintPeople(svg, round, outcome.mood);
  if (outcome.mistakes) paintRobot(svg, "oops");
  else {
    paintRobot(svg, "cheer");
    party(show, svg);
    tune([523, 659, 784, 1047, 784, 1047, 1319], 0.11, 0.2);
    await show.wait(800);
  }
  svg.querySelectorAll(".scene-yay").forEach((el, i) => {
    void show.move(el, [{ transform: "none" }, { transform: "translateY(-10px)" }, { transform: "none" }], {
      duration: 420,
      delay: i * 45,
      iterations: 4,
    });
  });
  for (const reaction of outcome.reactions) {
    const { at, text } = reaction;
    if (at === "bot") {
      say(text);
      tune([330, 262], 0.18, 0.25);
      await show.wait(1500);
      continue;
    }
    if (at === "mouse") {
      fill(svg, "extra", mouse);
      say("Eh… hallo?");
      await show.move(part(svg, "mouse"), [{ transform: "translateX(80px)" }, { transform: "none" }], {
        duration: 900,
        easing: "ease-out",
      });
    }
    const who = svg.querySelector(`.scene-p[data-i="${at}"]`);
    if (/Hatsjoe/.test(text)) {
      void show.move(
        who,
        [
          { transform: "none" },
          { transform: "translateY(-7px)", offset: 0.5 },
          { transform: "translateY(7px)", offset: 0.65 },
          { transform: "none" },
        ],
        { duration: 600 },
      );
      tone(900, 0.3, 0.25, "sawtooth", 0.06);
    } else {
      void show.move(who, [{ transform: "none" }, { transform: "translateY(-6px)" }, { transform: "none" }], {
        duration: 260,
      });
      tune(outcome.mistakes ? [392, 330] : [660, 880], 0.1, 0.14);
    }
    // One speaks at a time.
    if (isTall(stage, round)) say("");
    paintReaction(stage, round, reaction);
    void show.move(
      bubble,
      [
        { opacity: 0, scale: 0.6 },
        { opacity: 1, scale: 1 },
      ],
      { duration: 180 },
    );
    if (at === "mouse") {
      for (let i = 0; i < 4; i++) {
        await show.wait(320);
        tone(700, 0, 0.04, "square", 0.03);
        void show.move(
          part(svg, "mouse"),
          [{ transform: "none" }, { transform: "translateX(-9px)" }, { transform: "none" }],
          { duration: 220 },
        );
      }
    }
    await show.wait(1500);
  }
  if (isTall(stage, round)) bubble.hidden = true;
  say(
    outcome.mistakes
      ? outcome.mistakes === 1
        ? "Bijna! Wat had ik moeten weten?"
        : "Oeps. Wat had ik moeten weten?"
      : "Zo gezegd, zo gedaan!",
  );
}

function party(show: Show, svg: SVGSVGElement) {
  if (show.quick) return;
  fill(svg, "conf", confetti());
  [...(part(svg, "conf")?.children ?? [])].forEach((piece, i) => {
    void show.move(
      piece,
      [
        { transform: "none" },
        { transform: `translate(${((i * 53) % 60) - 30}px,390px) rotate(${(i * 67) % 720}deg)` },
      ],
      { duration: 1700 + ((i * 47) % 1100), delay: (i * 29) % 600, easing: "cubic-bezier(.3,.1,.7,1)" },
    );
  });
}
