import { expect, test } from "vitest";
import { isScreenFile, missing, unreviewed } from "./ui-review.mjs";

test("everything that can show on a screen counts, tests and the server do not", () => {
  expect(["src/app/globals.css", "src/content/levels/s0-01.ts", "src/lib/coach/rubric.ts"].every(isScreenFile)).toBe(true);
  expect(["src/lib/game.test.ts", "src/app/api/coach/route.ts", "src/lib/analytics/events.ts", "e2e/hand.sh"].some(isScreenFile)).toBe(false);
});

test("a file is reviewed only in exactly the version that was looked at", () => {
  const reviews = [{ files: { "src/a.tsx": "1" } }, { files: { "src/a.tsx": "2", "src/b.tsx": "1" } }];
  expect(unreviewed({ "src/a.tsx": "2", "src/b.tsx": "1" }, reviews)).toEqual([]);
  // Two reviewed changes merged into one file, and another file with a known hash.
  expect(unreviewed({ "src/a.tsx": "3", "src/c.tsx": "1" }, reviews)).toEqual(["src/a.tsx", "src/c.tsx"]);
});

test("a report counts only when someone looked, everywhere, and nothing serious is open", () => {
  const log = "12:00:00 open \n12:00:05 look start\n";
  const done = "# Review\nHoog open: 0\n";
  expect(missing(done, { "phone-dark": log, "laptop-light": log })).toEqual([]);
  expect(missing("Hoog open: 2\n", { "phone-dark": log, "laptop-light": log })).toHaveLength(1);
  // Opened on the laptop, but nothing was looked at there.
  expect(missing(done, { "phone-dark": log, "laptop-light": "12:00:00 open \n" })).toEqual([
    'nothing was looked at on "laptop"',
    'nothing was looked at on "light"',
  ]);
  expect(missing(done, {})).toHaveLength(4);
});
