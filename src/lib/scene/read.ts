/**
 * Reads an assignment with fixed rules (no AI). Whatever it does not find,
 * the robot has to guess. Pure functions, so the rounds can be tested.
 */

const NUMBER_WORDS: Record<string, number> = {
  twee: 2,
  drie: 3,
  vier: 4,
  vijf: 5,
  zes: 6,
  zeven: 7,
  acht: 8,
  negen: 9,
  tien: 10,
  elf: 11,
  twaalf: 12,
  dertien: 13,
  veertien: 14,
  vijftien: 15,
  twintig: 20,
  dertig: 30,
  vijftig: 50,
  honderd: 100,
  duizend: 1000,
};
const ALL_NUMBERS = Object.keys(NUMBER_WORDS).join("|");
/** A time of day: digits, or "twee" up to "twaalf". */
const HOURS = "\\d{1,2}|" + Object.keys(NUMBER_WORDS).slice(0, 11).join("|");
const DAYS = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];

const toNumber = (word: string) => NUMBER_WORDS[word] || Number(word);

export type Taste = "cream" | "choc" | "lemon" | "berry";

export type CakeOrder = {
  cake: boolean;
  /** What goes on the cake. */
  text: string | null;
  /** Number of people. */
  count: number | null;
  day: string | null;
  /** Hours since midnight, 9.5 is half past nine. */
  hour: number | null;
  noNuts: boolean;
  wantsNuts: boolean;
  taste: Taste;
};

export function readCake(raw: string): CakeOrder {
  let rest = " " + raw.replace(/\s+/g, " ") + " ";

  // The text for the cake comes out first, so its words are not read as a day or a number.
  let label: string | null = null;
  const takeLabel = (pattern: RegExp) => {
    if (label) return;
    const match = rest.match(pattern);
    const found = match?.[1].trim();
    if (match && found) {
      label = found;
      rest = rest.replace(match[0], " ");
    }
  };
  takeLabel(/["“”„«]([^"“”„»]{1,40})["“”»]/);
  takeLabel(/[\s:]['‘](?!s\s)([^'’]{2,40})['’](?=[\s.,!?])/);
  takeLabel(/(?:tekst|opschrift)\s*:?\s*(?:is\s|moet zijn\s)?([^.,;!?]{2,40}?)(?=\s+(?:voor|en|op|om)\s|[.,;!?]|\s*$)/i);
  takeLabel(/(?:zet|schrijf)\s+(?:er\s+)?([^.,;!?]{2,40}?)\s+(?:erop|op)\s/i);
  takeLabel(/\s(gefeliciteerd[^.,;!?]{0,20}?)(?=\s+(?:erop|op|voor|en|om)\s|[.,;!?]|\s*$)/i);

  rest = rest.toLowerCase();

  let hour: number | null = null;
  let match: RegExpMatchArray | null;
  if ((match = rest.match(new RegExp(`half (${HOURS})(?!\\w)( uur)?`)))) hour = toNumber(match[1]) - 0.5;
  else if ((match = rest.match(/(\d{1,2})[:.](\d{2})( uur)?/))) hour = Number(match[1]) + Number(match[2]) / 60;
  else if ((match = rest.match(new RegExp(`(?:om )?(?<!\\w)(${HOURS}) ?(?:uur|u(?!\\w))`)))) hour = toNumber(match[1]);
  else if ((match = rest.match(new RegExp(` om (${HOURS})(?!\\w)`)))) hour = toNumber(match[1]);
  if (match) rest = rest.replace(match[0], " ");
  if (hour !== null && hour < 8 && /middag|avond/.test(rest)) hour += 12;
  if (hour !== null && hour >= 24) hour = null;

  const day = DAYS.find((d) => rest.includes(d)) ?? null;

  // An age is not a number of people.
  rest = rest.replace(/\d+ jaar/g, " ");
  const counted = rest.match(new RegExp(`(?<!\\w)(\\d{1,5}|${ALL_NUMBERS})(?!\\w)`));
  const count = counted && toNumber(counted[1]) > 0 ? toNumber(counted[1]) : null;

  const noNuts =
    /(zonder|geen|niet met)[^.]{0,18}(noten|nootjes)|notenvrij|noot-?vrij|notenallerg|allerg[^.]{0,25}noten|noten[^.]{0,20}(allerg|niet|weglaten)/.test(
      rest,
    );
  const has = (word: string) => new RegExp(`(?<!geen |zonder )${word}`).test(rest);

  return {
    cake: /taart|cake|gebak/.test(rest),
    text: label,
    count,
    day,
    hour,
    noNuts,
    wantsNuts: !noNuts && /noten|nootjes/.test(rest),
    taste: has("choco") ? "choc" : has("citroen") ? "lemon" : has("aardbei|framboos") ? "berry" : "cream",
  };
}

export type WeekOrder = {
  /** An overview, summary or list was asked for. */
  overview: boolean;
  /** Maximum number of points. */
  points: number | null;
  /** Names with the tasks. */
  who: boolean;
  /** Who is away. */
  away: boolean;
  /** The surprise party stays secret. */
  secret: boolean;
};

export function readWeek(raw: string): WeekOrder {
  const text = " " + raw.toLowerCase().replace(/\s+/g, " ") + " ";
  const counted = text.match(
    new RegExp(
      `(?<!\\w)(\\d{1,4}|${ALL_NUMBERS}) ?(?:\\w+ )?(?:punten|puntjes|regels|dingen|zinnen|bullets|bullet ?points|taken|onderwerpen)`,
    ),
  );
  const points = counted
    ? toNumber(counted[1])
    : /(?<!\w)(kort|korte|beknopt|half a4)(?!\w)/.test(text)
      ? 5
      : null;
  const secretWord = "(?:feest|verrassing|privé|prive|geheim)";
  const leaveOut = "(?:geen|zonder|niet|niks|laat|weg|eruit|verklap|verzwijg)";
  return {
    overview: /overzicht|samenvat|vat .*samen|lijst|planning/.test(text),
    points,
    who: /wie (er )?(wat|iets|welke|waar|verantwoordelijk)|wat (iedereen|ieder) |per (persoon|collega)|naam erbij|met namen|taakverdeling|deadline/.test(
      text,
    ),
    away: /ziek|vakantie|afwezig|verlof|(?<!\w)vrij(?!\w)|er niet (is|zijn)|(is|zijn) er niet|weg is|weg zijn/.test(text),
    secret: new RegExp(`${leaveOut}[^.!?]{0,45}${secretWord}|${secretWord}[^.!?]{0,45}${leaveOut}`).test(text),
  };
}

/** 9.5 becomes "9:30". */
export const clock = (hour: number) => Math.floor(hour) + ":" + String(Math.round((hour % 1) * 60)).padStart(2, "0");
