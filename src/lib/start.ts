/** "Begin gratis" on /kort: those visitors have just read what the app is, so no welcome screen. */
export const START_LINK = "/?start";

export const skipsWelcome = (params: { has(name: string): boolean }) => params.has("start");

/** The screen the start questions open on: 0 is the welcome, 1 to 3 are the questions. */
export function firstStep(signedIn: boolean, personaAsked: boolean, skip: boolean): number {
  // Work or study is not asked twice.
  if (signedIn) return personaAsked ? 2 : 1;
  return skip ? 1 : 0;
}
