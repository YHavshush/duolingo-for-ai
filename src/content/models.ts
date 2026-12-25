import data from "./models.json";

/** Model names live in models.json so they can change without touching lessons. */
export const models = data;

export function familyOf(model: string) {
  const family = data.families.find((f) => (f.models as string[]).includes(model));
  if (!family) throw new Error(`Unknown model "${model}"`);
  return family;
}

/** Small, quick models; every other model in the sorting puzzle counts as large. */
export function isFast(model: string): boolean {
  return data.fast.includes(model);
}
