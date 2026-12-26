import { describe, expect, it } from "vitest";
import { levels } from "./levels";
import { familyOf, models } from "./models";
import { PERSONAS, type Level, type Puzzle } from "./types";

const unique = (ids: string[]) => new Set(ids).size === ids.length;

function learnerStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (!value || typeof value !== "object") return [];
  return Object.values(value).flatMap(learnerStrings);
}

function checkPuzzle(p: Puzzle, where: string) {
  expect(p.question.trim(), where).not.toBe("");
  switch (p.type) {
    case "welke-is-beter":
    case "wat-check-je-eerst":
    case "stuur-bij":
    case "klopt-dit":
    case "waar-tik-je": {
      const ids = p.options.map((o) => o.id);
      expect(ids.length, where).toBeGreaterThanOrEqual(2);
      expect(unique(ids), where).toBe(true);
      expect(unique(p.options.map((o) => o.text)), where).toBe(true);
      expect(ids.filter((id) => id === p.correctId), where).toHaveLength(1);
      expect(p.why.trim(), where).not.toBe("");
      const extra = p.type === "welke-is-beter" ? p.outputs : p.type === "stuur-bij" ? p.results : undefined;
      if (extra) expect(Object.keys(extra), where).toEqual(ids);
      break;
    }
    case "wat-mist-er": {
      const ids = p.options.map((o) => o.id);
      expect(unique(ids), where).toBe(true);
      expect(unique(p.correctIds), where).toBe(true);
      expect(p.correctIds.length, where).toBeGreaterThan(0);
      expect(p.correctIds.length, where).toBeLessThan(ids.length);
      for (const id of p.correctIds) expect(ids, where).toContain(id);
      if (!p.multiple) expect(p.correctIds, where).toHaveLength(1);
      break;
    }
    case "vul-aan": {
      const ids = p.chips.map((c) => c.id);
      expect(unique(ids), where).toBe(true);
      expect(unique(p.chips.map((c) => c.text)), where).toBe(true);
      expect(p.answerIds, where).toHaveLength(p.template.split("___").length - 1);
      expect(p.answerIds.length, where).toBeGreaterThan(0);
      expect(unique(p.answerIds), where).toBe(true);
      for (const id of p.answerIds) expect(ids, where).toContain(id);
      break;
    }
    case "bouw":
      expect(p.gaps.length, where).toBeGreaterThanOrEqual(2);
      expect(p.gaps.length, where).toBeLessThanOrEqual(3);
      expect(p.template.split("___"), where).toHaveLength(p.gaps.length + 1);
      for (const gap of p.gaps) {
        expect(gap.options, where).toHaveLength(3);
        expect(gap.options.filter((o) => o.weak), where).toHaveLength(1);
        expect(unique(gap.options.map((o) => o.id)), where).toBe(true);
        expect(unique(gap.options.map((o) => o.text)), where).toBe(true);
      }
      expect(p.why.trim(), where).not.toBe("");
      break;
    case "waar-of-niet-waar":
      expect(p.statements.length, where).toBeGreaterThan(0);
      expect(unique(p.statements.map((s) => s.id)), where).toBe(true);
      for (const s of p.statements) {
        expect(typeof s.isTrue, where).toBe("boolean");
        expect(s.why.trim(), where).not.toBe("");
      }
      break;
    case "wat-is-dit-stuk":
    case "koppel":
    case "sorteer":
    case "welke-functie": {
      const targets = p.targets.map((t) => t.id);
      expect(unique(targets), where).toBe(true);
      expect(unique(p.targets.map((t) => t.text)), where).toBe(true);
      expect(p.items.length, where).toBeGreaterThanOrEqual(2);
      expect(unique(p.items.map((i) => i.id)), where).toBe(true);
      expect(unique(p.items.map((i) => i.text)), where).toBe(true);
      for (const item of p.items) expect(targets, where).toContain(item.targetId);
      break;
    }
  }
}

/** Texts a tip may not repeat. Sorting and labelling name their targets on screen, so there only the items count. */
function rightAnswers(p: Puzzle): string[] {
  switch (p.type) {
    case "wat-mist-er":
      return p.options.filter((o) => p.correctIds.includes(o.id)).map((o) => o.text);
    case "vul-aan":
      return p.chips.filter((c) => p.answerIds.includes(c.id)).map((c) => c.text);
    case "welke-is-beter":
    case "wat-check-je-eerst":
    case "stuur-bij":
    case "klopt-dit":
    case "waar-tik-je":
      return p.options.filter((o) => o.id === p.correctId).map((o) => o.text);
    case "waar-of-niet-waar":
      return p.statements.map((s) => s.text);
    case "bouw":
      return p.gaps.flatMap((g) => g.options.filter((o) => !o.weak).map((o) => o.text));
    default:
      return p.items.map((i) => i.text);
  }
}

const inSection = (section: number): Level[] => levels.filter((l) => l.section === section);

describe("curriculum", () => {
  it("has 10 levels and one check per section, in path order", () => {
    const expected = [0, 1].flatMap((s) => [...Array.from({ length: 10 }, (_, i) => `${s}.${i + 1}`), `${s}.check`]);
    expect(levels.map((l) => l.id)).toEqual(expected);
    for (const s of [0, 1]) {
      expect(inSection(s).filter((l) => l.kind === "level")).toHaveLength(10);
      expect(inSection(s).filter((l) => l.kind === "check")).toHaveLength(1);
    }
  });

  it("says on a section check how many questions come", () => {
    for (const level of levels.filter((l) => l.kind === "check")) {
      for (const card of level.cards) {
        for (const text of Object.values(card.text)) {
          const said = /(\d+) vragen/.exec(text ?? "");
          if (said) expect(Number(said[1]), level.id).toBe(level.puzzles.length);
        }
      }
    }
  });
  it("has unique puzzle ids", () => {
    expect(unique(levels.flatMap((l) => l.puzzles.map((p) => p.id)))).toBe(true);
  });

  // Saved reviews ask by id, so a question added later must not shift the ones after it.
  it("keeps the ids of 0.10 as they were before its second true-or-false question", () => {
    const ids = levels.find((l) => l.id === "0.10")!.puzzles.map((p) => [p.id, p.kantoor.type]);
    expect(ids).toEqual([
      ["0.10-p1", "sorteer"],
      ["0.10-p2", "welke-is-beter"],
      ["0.10-p3", "wat-check-je-eerst"],
      ["0.10-p4", "waar-of-niet-waar"],
      ["0.10-p6", "waar-of-niet-waar"],
      ["0.10-p5", "klopt-dit"],
    ]);
  });

  for (const level of levels) {
    describe(`level ${level.id}`, () => {
      it("never shows an explanation as one block of text", () => {
        for (const card of level.cards) {
          for (const persona of PERSONAS) {
            const text = card.text[persona];
            if (card.example || card.screen || card.tiles || /\|---/.test(text)) continue;
            expect(text.split(/\s+/).length, text).toBeLessThanOrEqual(30);
            expect(text).not.toMatch(/\n(- |\d\. )/);
          }
        }
      });

      it("has a title, puzzles and cards placed between them", () => {
        expect(level.title).not.toBe("");
        if (level.kind === "level") expect(level.learn).toBeTruthy();
        expect(level.puzzles.length).toBeGreaterThanOrEqual(4);
        const positions = level.cards.map((c) => c.afterPuzzle);
        expect(positions).toEqual([...positions].sort((a, b) => a - b));
        expect(positions[0]).toBe(0);
        for (const card of level.cards) {
          expect(card.afterPuzzle).toBeLessThan(level.puzzles.length);
          for (const persona of PERSONAS) expect(card.text[persona] || card.screen).toBeTruthy();
        }
      });

      it("keeps a tip to one short line that does not give away the answer", () => {
        for (const { id, tip, ...slot } of level.puzzles) {
          if (tip === undefined) continue;
          expect(tip.split(/\s+/).length, id).toBeLessThanOrEqual(25);
          for (const persona of PERSONAS) {
            for (const answer of rightAnswers(slot[persona])) expect(tip.toLowerCase(), id).not.toContain(answer.toLowerCase());
          }
        }
      });

      it("practises first: at most one explanation between the questions", () => {
        if (level.kind === "level") expect(level.cards.filter((c) => c.afterPuzzle > 0).length).toBeLessThanOrEqual(1);
      });

      // What moved out of the mid-level explanations must be read by everyone.
      it("ends with a card of three short points", () => {
        if (level.kind !== "level") return;
        expect(level.remember?.points).toHaveLength(3);
        const texts = level.remember!.points.flatMap(({ text }) => (typeof text === "string" ? [text] : PERSONAS.map((p) => text[p])));
        for (const text of texts) {
          expect(text.split(/\s+/).length, text).toBeLessThanOrEqual(26);
          expect(text, text).toMatch(/\*\*[^*]+\*\*/);
        }
      });

      it("resolves every puzzle for both personas, with one right answer", () => {
        for (const slot of level.puzzles) {
          for (const persona of PERSONAS) {
            expect(slot[persona], `${slot.id} ${persona}`).toBeDefined();
            checkPuzzle(slot[persona], `${slot.id} ${persona}`);
          }
          expect(slot.kantoor.type, slot.id).toBe(slot.student.type);
        }
      });

      it("says in every question what to do", () => {
        for (const slot of level.puzzles) {
          for (const persona of PERSONAS) {
            const { question } = slot[persona];
            // Yonathan did not understand this heading: it does not say what to tap.
            expect(question, slot.id).not.toBe("Klopt dit?");
            // The last one is a heading Yonathan approved word for word.
            expect(question, slot.id).toMatch(/\?$|(^|[.?!:] )(Tik|Vul|Kies|Koppel|Label|Bouw)\b|^Maak je bericht aan de assistent af$/);
          }
        }
      });

      it("shows the chat that the learner is asked to find", () => {
        for (const slot of level.puzzles) {
          for (const persona of PERSONAS) {
            const p = slot[persona];
            if (p.type === "waar-tik-je" && p.correctId === "history-item") expect(p.context, slot.id).toContain(p.historyTitle);
          }
        }
      });

      it("writes situations and options as sentences, not loose fragments", () => {
        for (const slot of level.puzzles) {
          for (const persona of PERSONAS) {
            const p = slot[persona];
            if (p.context) expect(p.context, slot.id).toMatch(/^[A-Z"'É][^]*[.?!:"]$/);
            if ("options" in p) for (const o of p.options) expect(o.text, slot.id).not.toMatch(/^\p{Ll}/u);
          }
        }
      });

      it("has a Jouw beurt for both personas", () => {
        for (const persona of PERSONAS) {
          expect(level.yourTurn[persona].intro).toBeTruthy();
          expect(level.yourTurn[persona].prompt).toBeTruthy();
        }
      });

      it("shows no editor marks to learners", () => {
        const { verify, ...shown } = level;
        for (const text of learnerStrings(shown)) {
          expect(text).not.toMatch(/\[verify|verify (voor|per)|Note:|✅/i);
        }
        for (const note of verify) expect(note.trim()).not.toBe("");
      });
    });
  }
});

describe("models.json", () => {
  it("knows the maker of every model in the match puzzle", () => {
    for (const name of models.matchPuzzle) expect(familyOf(name).models).toContain(name);
  });
  it("names models without version numbers", () => {
    for (const name of models.families.flatMap((f) => f.models)) expect(name).not.toMatch(/\d/);
  });
});
