import data from "./models.json";

/** Model names live in models.json so they can change without touching lessons. */
export const models = data;

export function familyOf(model: string) {
  const family = data.families.find((f) => f.models.includes(model));
  if (!family) throw new Error(`Unknown model "${model}"`);
  return family;
}

/** Makers that appear in the match puzzle, in the order of the families list. */
export const matchMakers = data.families
  .filter((f) => f.models.some((m) => data.matchPuzzle.includes(m)))
  .map((f) => f.maker);
