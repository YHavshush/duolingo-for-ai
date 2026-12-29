/** "Begin gratis" on /kort: those visitors have just read what the app is, so no welcome screen. */
export const START_LINK = "/?start";

export const skipsWelcome = (params: { has(name: string): boolean }) => params.has("start");

/**
 * Whether a device without progress gets the landing page on "/": not after "Begin gratis", not with
 * an account, and not right after deleting one, where the welcome screen says that it is gone.
 */
export const showsLanding = (skip: boolean, signedIn: boolean, deleted: boolean) => !skip && !signedIn && !deleted;

/** The screen the start questions open on: 0 is the welcome, 1 to 3 are the questions. */
export function firstStep(signedIn: boolean, personaAsked: boolean, skip: boolean): number {
  // Work or study is not asked twice.
  if (signedIn) return personaAsked ? 2 : 1;
  return skip ? 1 : 0;
}
