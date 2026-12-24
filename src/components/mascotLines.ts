/** What the robot says: one short line each. Interface copy, not lesson content. */
export const mascotLines = {
  intro: ["Klaar? Daar gaan we!", "Deze is zo gepiept.", "Ik kijk met je mee.", "Even scherp, dan lukt het."],
  explain: ["Even uitleggen.", "Onthoud deze.", "Dit is handig om te weten.", "Nog eentje."],
  // Not "laat zien wat je kunt": that is the heading under it.
  check: "Jij kunt dit!",
  praise: ["Goed zo!", "Precies!", "Top!", "Helemaal goed!"],
  cheer: ["Lekker bezig!", "Zo doe je dat!", "Jij snapt hem!"],
  wrong: ["Nog niet helemaal", "Oei, net niet", "Kijk even mee"],
  typing: ["Typ maar, ik lees mee.", "Jouw woorden, ik kijk mee."],
  reading: ["Even lezen…", "Hmm, ik kijk even…"],
  strong: ["Alle onderdelen zitten erin!", "Compleet! Lees hieronder verder."],
  improve: ["Kijk hieronder even mee.", "Nog een paar dingen."],
  failed: ["Oeps, dat ging mis.", "Hè, er haperde iets."],
  result: ["Weer een stap verder!", "Dat heb je mooi gedaan.", "Knap werk!"],
  perfect: ["Alles in één keer goed!", "Foutloos, wat knap!"],
  signup: "Maak een account om verder te gaan",
  account: ["Hier staat jouw voortgang.", "Fijn dat je er bent."],
  settings: "Stel het in zoals jij wilt.",
} as const;

/** Picks a line from a number that changes between visits, so it does not repeat. */
export function pickLine(lines: readonly string[], n: number): string {
  return lines[Math.abs(Math.trunc(n)) % lines.length];
}
