import { describe, expect, it } from "vitest";
import {
  checkAnswer,
  gradeItems,
  isComplete,
  isFinished,
  isVague, toolFor,
  lessonXp,
  nextStreak,
  recordAnswer,
  startRun,
  XP_PER_CORRECT,
  PERFECT_BONUS,
  barDone,
  barNudges,
  barShare,
  leadingPunctuation,
  nameSentence,
  restoreRun,
  splitRemark,
  unquoteAlike,
  unquoteList,
  type Answer,
  type SavedRun,
} from "./game";
import { levels } from "@/content/levels";
import type { Puzzle } from "@/content/types";

const allPuzzles = levels.flatMap((l) => l.puzzles.flatMap((s) => [s.kantoor, s.student]));

/** The right answer, read from the content. */
function solve(p: Puzzle): Answer {
  switch (p.type) {
    case "wat-mist-er":
      return { type: p.type, choiceIds: [...p.correctIds] };
    case "vul-aan":
      return { type: p.type, chipIds: [...p.answerIds] };
    case "waar-of-niet-waar":
      return { type: p.type, values: Object.fromEntries(p.statements.map((s) => [s.id, s.isTrue])) };
    case "wat-is-dit-stuk":
    case "koppel":
    case "sorteer":
    case "welke-functie":
      return { type: p.type, mapping: Object.fromEntries(p.items.map((i) => [i.id, i.targetId])) };
    case "bouw":
      return { type: p.type, picks: p.gaps.map((g) => ({ optionId: g.options.find((o) => !o.weak)!.id })) };
    default:
      return { type: p.type, choiceId: p.correctId };
  }
}

/** Every answer that differs from the right one in one place. */
function mistakes(p: Puzzle): Answer[] {
  switch (p.type) {
    case "wat-mist-er": {
      const wrong = p.options.filter((o) => !p.correctIds.includes(o.id)).map((o) => o.id);
      return [
        { type: p.type, choiceIds: p.correctIds.slice(1) },
        ...wrong.map((id): Answer => ({ type: p.type, choiceIds: [...p.correctIds, id] })),
      ];
    }
    case "vul-aan":
      return p.answerIds.flatMap((right, i) =>
        p.chips
          .filter((c) => c.id !== right)
          .map((c): Answer => ({ type: p.type, chipIds: p.answerIds.map((id, j) => (i === j ? c.id : id)) })),
      );
    case "waar-of-niet-waar":
      return p.statements.map((s): Answer => ({
        type: p.type,
        values: Object.fromEntries(p.statements.map((x) => [x.id, x.id === s.id ? !x.isTrue : x.isTrue])),
      }));
    case "wat-is-dit-stuk":
    case "koppel":
    case "sorteer":
    case "welke-functie":
      return p.items.flatMap((item) =>
        p.targets
          .filter((t) => t.id !== item.targetId)
          .map((t): Answer => ({
            type: p.type,
            mapping: Object.fromEntries(p.items.map((i) => [i.id, i.id === item.id ? t.id : i.targetId])),
          })),
      );
    case "bouw":
      return p.gaps.map((gap, i): Answer => ({
        type: p.type,
        picks: p.gaps.map((g, j) => ({ optionId: g.options.find((o) => (i === j ? o.weak : !o.weak))!.id })),
      }));
    default:
      return p.options.filter((o) => o.id !== p.correctId).map((o): Answer => ({ type: p.type, choiceId: o.id }));
  }
}

describe("checkAnswer", () => {
  it("covers all thirteen puzzle types in the content", () => {
    expect(new Set(allPuzzles.map((p) => p.type)).size).toBe(13);
  });
  it("accepts the right answer and rejects every near miss, for every puzzle", () => {
    for (const p of allPuzzles) {
      const label = `${p.type}: ${p.question}`;
      expect(checkAnswer(p, solve(p)), label).toBe(true);
      expect(isComplete(p, solve(p)), label).toBe(true);
      expect(mistakes(p).length, label).toBeGreaterThan(0);
      for (const wrong of mistakes(p)) expect(checkAnswer(p, wrong), label).toBe(false);
    }
  });
  it("ignores the order of picks in wat-mist-er, and duplicates do not count", () => {
    const p = allPuzzles.find((x) => x.type === "wat-mist-er" && x.multiple);
    if (p?.type !== "wat-mist-er") throw new Error("no multi puzzle");
    expect(checkAnswer(p, { type: "wat-mist-er", choiceIds: [...p.correctIds].reverse() })).toBe(true);
    const [first] = p.correctIds;
    expect(checkAnswer(p, { type: "wat-mist-er", choiceIds: [first, first, first] })).toBe(false);
  });
  it("rejects an answer of another type", () => {
    const p = allPuzzles.find((x) => x.type === "stuur-bij");
    if (p?.type !== "stuur-bij") throw new Error("no stuur-bij");
    expect(checkAnswer(p, { type: "welke-is-beter", choiceId: p.correctId })).toBe(false);
  });
});

describe("bouw", () => {
  const p = allPuzzles.find((x) => x.type === "bouw")!;
  if (p.type !== "bouw") throw new Error("no bouw puzzle");
  const good = p.gaps.map((g) => ({ optionId: g.options.find((o) => !o.weak)!.id }));
  const withOwn = (text: string): Answer => ({ type: "bouw", picks: [{ text }, ...good.slice(1)] });

  it("counts own words as filled, and as strong unless they are vague", () => {
    expect(checkAnswer(p, withOwn("Zet de afspraken op een rij"))).toBe(true);
    for (const vague of ["actiepunten", "doe er iets mee", "iets van een lijstje of zo"]) {
      expect(isComplete(p, withOwn(vague)), vague).toBe(true);
      expect(checkAnswer(p, withOwn(vague)), vague).toBe(false);
      expect(gradeItems(p, withOwn(vague)), vague).toMatchObject({ "0": false, "1": true });
    }
    expect(isVague("maak er wat je wilt van")).toBe(true);
    expect(isVague("in een tabel")).toBe(false);
  });

  it("is not complete with an empty gap, blank text or an unknown option", () => {
    expect(isComplete(p, { type: "bouw", picks: [null, ...good.slice(1)] })).toBe(false);
    expect(isComplete(p, withOwn("   "))).toBe(false);
    expect(isComplete(p, { type: "bouw", picks: [{ optionId: "z" }, ...good.slice(1)] })).toBe(false);
  });
});

describe("isComplete", () => {
  it("needs every part filled in", () => {
    for (const p of allPuzzles) {
      expect(isComplete(p, null)).toBe(false);
      if (p.type === "vul-aan") expect(isComplete(p, { type: p.type, chipIds: p.answerIds.slice(1) })).toBe(false);
      if (p.type === "waar-of-niet-waar") expect(isComplete(p, { type: p.type, values: {} })).toBe(false);
      if (p.type === "koppel" || p.type === "sorteer") expect(isComplete(p, { type: p.type, mapping: {} })).toBe(false);
      if (p.type === "wat-mist-er") expect(isComplete(p, { type: p.type, choiceIds: [] })).toBe(false);
    }
  });
});

describe("lesson run", () => {
  const level = levels[0];
  const ids = level.puzzles.map((p) => p.id);

  it("puts a wrong answer back at the end", () => {
    const run = recordAnswer(startRun(level), false);
    expect(run.queue).toEqual([...ids.slice(1), ids[0]]);
    expect(run.mistakes).toBe(1);
    expect(run.correct).toBe(0);
  });
  it("finishes only when every puzzle has been answered right", () => {
    let run = recordAnswer(startRun(level), false);
    for (let i = 0; i < ids.length - 1; i++) run = recordAnswer(run, true);
    expect(isFinished(run)).toBe(false);
    expect(run.queue).toEqual([ids[0]]);
    // Missed again with nothing else left: another puzzle comes in between.
    run = recordAnswer(run, false);
    expect(run.queue).toEqual([ids[1], ids[0]]);
    run = recordAnswer(recordAnswer(run, true), true);
    expect(isFinished(run)).toBe(true);
    expect(run).toEqual({ queue: [], done: [...ids.slice(2), ids[1], ids[0]], correct: ids.length, mistakes: 2 });
    expect(recordAnswer(run, true)).toBe(run);
  });
});

describe("lessonXp", () => {
  it("gives XP per correct answer plus a perfect bonus", () => {
    expect(lessonXp(4, 0)).toBe(4 * XP_PER_CORRECT + PERFECT_BONUS);
    expect(lessonXp(3, 1)).toBe(3 * XP_PER_CORRECT);
  });
});

describe("nextStreak", () => {
  it("starts at 1 with no history", () => {
    expect(nextStreak(0, null, "2026-12-21")).toBe(1);
  });
  it("does not double count the same day", () => {
    expect(nextStreak(5, "2026-12-21", "2026-12-21")).toBe(5);
  });
  it("increments on the next day, across a month end", () => {
    expect(nextStreak(5, "2026-12-31", "2027-01-01")).toBe(6);
  });
  it("resets after a missed day", () => {
    expect(nextStreak(5, "2026-12-19", "2026-12-21")).toBe(1);
  });
});

describe("gradeItems", () => {
  const multi = allPuzzles.filter((p) => "items" in p || ["wat-mist-er", "vul-aan", "waar-of-niet-waar"].includes(p.type));

  it("marks every item right for the right answer", () => {
    for (const p of multi) {
      const grades = Object.values(gradeItems(p, solve(p)));
      expect(grades.length).toBeGreaterThan(0);
      expect(grades.every(Boolean)).toBe(true);
    }
  });

  it("marks only the misplaced item wrong in a mapping puzzle", () => {
    for (const p of allPuzzles) {
      if (!("items" in p)) continue;
      const [first, ...rest] = p.items;
      const other = p.targets.find((t) => t.id !== first.targetId)!;
      const mapping = Object.fromEntries(p.items.map((i) => [i.id, i.targetId]));
      const grades = gradeItems(p, { type: p.type, mapping: { ...mapping, [first.id]: other.id } });
      expect(grades[first.id]).toBe(false);
      expect(rest.every((i) => grades[i.id])).toBe(true);
    }
  });

  it("marks a missed and a wrongly tapped option in wat-mist-er", () => {
    const p = allPuzzles.find((q) => q.type === "wat-mist-er" && q.options.length > q.correctIds.length + 1);
    if (p?.type !== "wat-mist-er") throw new Error("no wat-mist-er puzzle");
    const [missed, ...tapped] = p.correctIds;
    const [extra, left] = p.options.filter((o) => !p.correctIds.includes(o.id));
    const grades = gradeItems(p, { type: p.type, choiceIds: [...tapped, extra.id] });
    expect(grades[missed]).toBe(false);
    expect(grades[extra.id]).toBe(false);
    expect(grades[left.id]).toBe(true);
    expect(tapped.every((id) => grades[id])).toBe(true);
  });

  it("gives no per-item marks for single choice", () => {
    const p = allPuzzles.find((q) => q.type === "welke-is-beter")!;
    expect(gradeItems(p, solve(p))).toEqual({});
  });
});

describe("toolFor", () => {
  const steer = allPuzzles.find((x) => x.type === "stuur-bij" && x.question.includes("Copilot"))!;

  it("answers as the assistant the question names", () => {
    expect(toolFor(steer)).toBe("Copilot");
  });

  it("gives every puzzle one assistant that stays when it comes back", () => {
    for (const p of allPuzzles) expect(toolFor(structuredClone(p))).toBe(toolFor(p));
  });
});

describe("barShare", () => {
  it("is empty at the start and full only at the end", () => {
    expect(barShare(0, 0, 8)).toBe(0);
    expect(barShare(7, 50, 8)).toBeLessThan(1);
    expect(barShare(8, 0, 8)).toBe(1);
  });
  it("moves on every explanation or miss, and never past the next step", () => {
    const shares = [0, 1, 2, 3, 12].map((n) => barShare(2, n, 8));
    expect(shares).toEqual([...shares].sort((a, b) => a - b));
    expect(new Set(shares).size).toBe(shares.length);
    expect(shares.at(-1)).toBeLessThan(barShare(3, 0, 8));
  });
  it("never goes back, also when a repeat is missed and the last new question is then right", () => {
    let run = startRun(levels.find((l) => l.puzzles.length === 8)!);
    let nudges = 0;
    const shares: number[] = [];
    // Seven right, the eighth wrong, the question in between wrong too, then the eighth right.
    for (const ok of [true, true, true, true, true, true, true, false, false, true, true]) {
      nudges = barNudges(run, ok, nudges, 8);
      shares.push(barShare(barDone(run, ok, 8), nudges, 8));
      run = recordAnswer(run, ok);
    }
    expect(run.queue).toEqual([]);
    expect(shares).toEqual([...shares].sort((a, b) => a - b));
    expect(shares.at(-1)).toBe(1);
  });
});

describe("restoreRun", () => {
  const level = levels.find((l) => l.id === "0.1")!;
  const [first] = level.puzzles;
  const right = solve(first.kantoor);
  const saved: SavedRun = {
    persona: "kantoor",
    owner: null,
    run: recordAnswer(startRun(level), false),
    seenCards: 1,
    page: 0,
    tried: [first.id],
    missed: [first.id],
    turn: 1,
    nudges: 2,
    again: false,
    materialRead: [],
    checked: null,
  };
  const stored = (change: Partial<SavedRun> = {}): unknown => JSON.parse(JSON.stringify({ ...saved, ...change }));
  const restore = (raw: unknown) => restoreRun(level, "kantoor", null, raw);

  it("continues where the reload happened", () => {
    expect(restore(stored())).toEqual(saved);
  });
  it("keeps a checked answer on screen", () => {
    const run = startRun(level);
    const checked = { answer: right, ok: true };
    expect(restore(stored({ run, checked }))?.checked).toEqual(checked);
  });
  it("asks again when the checked answer no longer grades the same", () => {
    const run = startRun(level);
    expect(restore(stored({ run, checked: { answer: right, ok: false } }))).toMatchObject({ run, checked: null });
  });
  it("starts over for another learner, persona, or changed questions", () => {
    expect(restoreRun(level, "student", null, stored())).toBeNull();
    expect(restoreRun(level, "kantoor", "someone", stored())).toBeNull();
    const fewer = { ...level, puzzles: level.puzzles.slice(1) };
    expect(restoreRun(fewer, "kantoor", null, stored())).toBeNull();
    const more = { ...level, puzzles: [...level.puzzles, { ...first, id: "0.1-new" }] };
    expect(restoreRun(more, "kantoor", null, stored())).toBeNull();
    expect(restore(null)).toBeNull();
    expect(restore({ persona: "kantoor", owner: null })).toBeNull();
  });
  it("never points past the explanations the level still has", () => {
    expect(restore(stored({ seenCards: 99 }))?.seenCards).toBe(level.cards.length);
  });
});

describe("answer texts", () => {
  it("takes a remark in brackets out of a quoted answer", () => {
    expect(splitRemark('"Ja, dat klopt." (zonder bewijs)')).toEqual({ answer: '"Ja, dat klopt."', remark: "zonder bewijs" });
    expect(splitRemark("Drie punten (ma, di). Klaar.")).toEqual({ answer: "Drie punten (ma, di). Klaar." });
  });
  it("drops the quote marks around a list, and only there", () => {
    expect(unquoteList('"• Een.\n• Twee."')).toBe("• Een.\n• Twee.");
    expect(unquoteList('"Een gewone zin."')).toBe('"Een gewone zin."');
    // Beside an unquoted list, an answer under bold labels is treated the same.
    expect(unquoteList('"**Thuis:** Joost.\n**Open:** wie zet \\"navragen\\"?"')).toBe('**Thuis:** Joost.\n**Open:** wie zet \\"navragen\\"?');
    expect(unquoteList('"**Proost!** Kom je ook?"')).toBe('"**Proost!** Kom je ook?"');
  });
  it("quotes the answers of one question alike", () => {
    expect(unquoteAlike(['"Een zin."', '"**Kort:** de les."'])).toEqual(["Een zin.", "**Kort:** de les."]);
    expect(unquoteAlike(['"Een zin."', '"Nog een."', "een lopende tekst."])).toEqual(['"Een zin."', '"Nog een."', "een lopende tekst."]);
  });
  it("finds the punctuation that belongs to the gap before it", () => {
    expect(leadingPunctuation(". En")).toEqual([".", " En"]);
    expect(leadingPunctuation(" verder")).toEqual(["", " verder"]);
  });
});

describe("naming the sentence that had to be tapped", () => {
  it("says what the question asked about it, never that it is good", () => {
    const named = new Map(
      allPuzzles.filter((p) => p.type === "klopt-dit").map((p) => [p.question, nameSentence(p.question, "2")]),
    );
    expect(Object.fromEntries(named)).toEqual({
      "Eén zin staat niet in de bron. Tik die aan.": "Zin 2 staat niet in de bron.",
      "Tik op de zin die niet uit de bron komt.": "Zin 2 komt niet uit de bron.",
      "Eén zin klopt niet met de bron. Tik die aan.": "Zin 2 klopt niet met de bron.",
      "Tik op de zin die niet klopt met de bron.": "Zin 2 klopt niet met de bron.",
      "Reken mee. Eén zin is fout. Tik die aan.": "Zin 2 is fout.",
    });
  });
});
