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
  zestien: 16,
  zeventien: 17,
  achttien: 18,
  negentien: 19,
  twintig: 20,
  dertig: 30,
  vijftig: 50,
  honderd: 100,
  duizend: 1000,
};
/** "met z'n twaalven" */
const GROUP_WORDS: Record<string, number> = {
  tweeën: 2,
  drieën: 3,
  vieren: 4,
  vijven: 5,
  zessen: 6,
  zevenen: 7,
  achten: 8,
  negenen: 9,
  tienen: 10,
  elven: 11,
  twaalven: 12,
  dertienen: 13,
  veertienen: 14,
  vijftienen: 15,
};
const ALL_NUMBERS = Object.keys(NUMBER_WORDS).join("|");
/** A time of day: digits, or "twee" up to "twaalf". */
const HOURS = "\\d{1,2}|twee|drie|vier|vijf|zes|zeven|acht|negen|tien|elf|twaalf";
const DAYS = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];
const MONTHS = "januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december";

const toNumber = (word: string) => NUMBER_WORDS[word] ?? GROUP_WORDS[word] ?? Number(word);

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
  /** “middag” was said, so a guessed hour is one in the afternoon. */
  afternoon: boolean;
  noNuts: boolean;
  wantsNuts: boolean;
  /** Nuts are mentioned, but not clearly for or against. */
  unclearNuts: boolean;
  taste: Taste;
};

/** Every way readCake reads a time, with "om" kept apart. Amounts of money are left alone. */
const SAID_TIME = new RegExp(
  `(?<![\\p{L}\\d€]|€ )(om )?(?:(?:kwart (?:voor|over)|half) (?:${HOURS})(?: uur)?|\\d{1,2}[:.]\\d{2}(?: uur)?|(?:${HOURS}) ?(?:uur|u)|(?<=om )(?:${HOURS}))` +
    `(?![\\p{L}\\d]| euro)(?: ['’]s (?:ochtends|morgens|middags|avonds|nachts))?`,
  "giu",
);
const SAID_DAY = new RegExp(`(?:${DAYS.join("|")})(?:ochtend|morgen|middag|avond|nacht)?`, "gi");

/** The text with every day and time in it changed to these; the words for on the cake stay. */
export function putWhen(text: string, day: string, hour: number): string {
  const label = readCake(text).text?.replace(/!$/, "");
  const swap = (input: string, said: RegExp, by: (found: string, om?: string) => string) => {
    const from = label ? input.indexOf(label) : -1;
    return input.replace(said, (found: string, ...rest: unknown[]) => {
      const at = rest.at(-2) as number;
      const inLabel = from >= 0 && at >= from && at < from + label!.length;
      return inLabel ? found : by(found, rest.length > 2 ? (rest[0] as string | undefined) : undefined);
    });
  };
  const timed = swap(text, SAID_TIME, (_, om) => `${om ?? ""}${hour} uur`);
  return swap(timed, SAID_DAY, (found) => (found[0] === found[0].toUpperCase() ? day[0].toUpperCase() + day.slice(1) : day));
}

/** Tried in order; the first hit is the text for the cake. */
const LABELS = [
  /["“”„«]([^"“”„»]{1,40})["“”»]/,
  /[\s:]['‘](?!s\s)([^'’]{2,40})['’](?=[\s.,!?])/,
  // After a colon: one comma may belong to the text ("Gefeliciteerd, Sanne!").
  /(?:tekst|opschrift|(?<!(?:geen|niet(?! vergeten)) [^.,:!?]{0,30})(?:er ?op|op de taart|op (?:te )?staan))\s*:\s*([^.,;!?]{2,30}(?:,\s?[^.,;!?\d]{2,15}(?=[.!?]|\s*$))?)/i,
  /(?:tekst|opschrift)\s+(?:op de taart\s+|erop\s+)?(?:is\s+|wordt\s+|moet zijn\s+)?([^.,;!?]{2,40}?)(?=\s+(?:voor|en|op|om)\s|[.,;!?]|\s*$)/i,
  /\ser (?:moet|mag|komt?)\s+(?!(?:geen|niet|niks|niets|iets)\s)([^.,;:!?]{2,40}?)\s+op(?=\s(?:te )?(?:staan|komen)|[.,!?]|\s*$)/i,
  /(?:zet|schrijf)\s+(?:er ?op|op de taart)\s+(?!(?:dat|geen|zonder|niet|niks|niets|iets)\s)([^.,;:!?]{2,40}?)(?=\s+(?:voor|en|om)\s|[.,;!?]|\s*$)/i,
  /(?:zet|schrijf)\s+(?!de taart|het op|hem op)(?:er\s+)?([^.,;:!?]{2,40}?)\s+(?:erop|op)(?=[\s.,!?])/i,
  // "Laat de bakker er Proficiat Sanne op schrijven": with a capital, so "er kaarsjes op zetten" is not a text.
  /\s[Ee]r\s+(?!Noten|Nootjes)(\p{Lu}[^.,;:!?]{1,39}?)\s+op\s+(?:te )?(?:laten )?(?:schrijven|zetten|spuiten)(?!\p{L})/u,
  /\s[Mm]et\s+(?!Noten|Nootjes)(\p{Lu}[^.,;:!?]{2,40}?)\s+erop(?=[\s.,!?])/u,
  /\s(gefeliciteerd,?[^.,;!?]{0,20}?)(?=\s+(?:erop|op|voor|en|om)\s|[.,;!?]|\s*$)/i,
];

export function readCake(raw: string): CakeOrder {
  let rest = " " + raw.replace(/\s+/g, " ") + " ";

  // The text for the cake comes out first, so its words are not read as a day or a number.
  let label: string | null = null;
  for (const pattern of LABELS) {
    const match = rest.match(pattern);
    const found = match?.[1].trim();
    if (!match || !found) continue;
    // An exclamation mark right after the words belongs to them.
    label = rest[rest.indexOf(found, match.index) + found.length] === "!" ? `${found}!` : found;
    rest = rest.replace(match[0], " ");
    break;
  }
  rest = rest.toLowerCase();

  // Numbers that are not people: dates, ages, money, layers, candles.
  rest = rest
    .replace(new RegExp(`\\d{1,2} (?:${MONTHS})`, "g"), " ")
    .replace(/€ ?\d+(?:[.,]\d+)?|\d+ euro|\d+ jaar|wordt \d+/g, " ")
    .replace(new RegExp(`(?:\\d+|${ALL_NUMBERS}) (?:lagen|laagjes|kaars\\w*)`, "g"), " ");

  // "half 1" and "kwart voor 1" are in the day, not after midnight.
  const inDay = (hour: number) => (hour < 1 ? hour + 12 : hour);
  const times: [RegExp, (m: RegExpMatchArray) => number][] = [
    [new RegExp(`kwart (voor|over) (${HOURS})(?!\\w)`), (m) => inDay(toNumber(m[2]) + (m[1] === "voor" ? -0.25 : 0.25))],
    [new RegExp(`half (${HOURS})(?!\\w)(?: uur)?`), (m) => inDay(toNumber(m[1]) - 0.5)],
    [/(\d{1,2})[:.](\d{2})(?: uur)?/, (m) => Number(m[1]) + Number(m[2]) / 60],
    [new RegExp(`(?:om )?(?<!\\w)(${HOURS}) ?(?:uur|u(?!\\w))`), (m) => toNumber(m[1])],
    [new RegExp(` om (${HOURS})(?!\\w)`), (m) => toNumber(m[1])],
  ];
  let hour: number | null = null;
  for (const [pattern, value] of times) {
    const match = rest.match(pattern);
    if (!match) continue;
    hour = value(match);
    rest = rest.replace(match[0], " ");
    break;
  }
  if (hour !== null && hour < 8 && /middag|avond/.test(rest)) hour += 12;
  if (hour !== null && hour >= 24) hour = null;

  const day = DAYS.find((d) => rest.includes(d)) ?? null;

  // A number next to people counts first, a loose number last.
  const number = `(?<!\\w)(\\d{1,5}|${ALL_NUMBERS})`;
  const counted =
    rest.match(new RegExp(`(?:z'?n|zijn) (\\d{1,5}|${Object.keys(GROUP_WORDS).join("|")})(?:en|n)?(?!\\w)`)) ??
    rest.match(new RegExp(`${number} (?:\\w+ )?(?:mensen|personen|man|collega|gasten|stuks|stukken|punten|eters|porties)`)) ??
    rest.match(new RegExp(`(?:voor|met|zijn) ${number}(?!\\w)`)) ??
    rest.match(new RegExp(`${number}(?!\\w)`));
  const count = counted && toNumber(counted[1]) > 0 ? toNumber(counted[1]) : null;

  const nuts = "(?:noten|nootjes)";
  // A vague remark is no wish: "iets met noten" names no side, and "weet ik niet meer" is doubt, not "no".
  const sure = rest
    .replace(new RegExp(`(?<!\\w)iets (?:met|over) (?:de )?(?=${nuts})`, "g"), "")
    .replace(/(?<!\w)weet (?:ik )?(?:het |dat )?niet(?: meer)?(?: precies| zeker)?/g, " ");
  const noNuts = new RegExp(
    `(?:zonder|geen|niet met|vrij van|niet tegen|nooit|niemand (?:mag|kan|wil|lust)|(?:niks|niets)(?= noo?t)|niks met|niets met|rekening met|proble\\w+ met|last van)(?:(?! met )[^.!?]){0,18}${nuts}` +
      `|(?:pas op|let op|kijk uit|voorzichtig)[,:]? (?:met |voor )?(?:de )?${nuts}(?! (?:erop|erbij|graag(?! (?:vermijden|weg|niet|eruit))|moeten))` +
      `|notenvrij|noot-?vrij|notenallerg|allerg[^.]{0,25}${nuts}` +
      `|${nuts}[^.]{0,20}(?:allerg|niet(?! vergeten)|weg|eruit|vermijd)|${nuts} (?:zijn|mogen)[^.]{0,40}(?:allerg|geen|niet(?! vergeten))`,
  ).test(sure);
  const wantsNuts = !noNuts && new RegExp(`(?<!\\w)(?:met|extra|veel|vol|wel|en|plus) (?:\\w+ )?${nuts}|${nuts} (?:zijn|mogen) (?:wel |ook )?(?:prima|goed|oké|ok|lekker|welkom|erop|er op)`).test(sure);
  const has = (word: string) => new RegExp(`(?<!geen |zonder )${word}`).test(rest);

  return {
    // "Geen taart" is no; "geen chocoladetaart, wel …" still is a cake.
    cake: /taart|cake|gebak/.test(rest.replace(/geen (?:\w*taart|cake|gebak)/g, " ")),
    text: label,
    count,
    day,
    hour,
    afternoon: /(?<!voor)middag/.test(rest),
    noNuts,
    wantsNuts,
    unclearNuts: !noNuts && !wantsNuts && new RegExp(nuts).test(rest),
    taste: has("choco") ? "choc" : has("citroen") ? "lemon" : has("aardbei|framboos") ? "berry" : "cream",
  };
}

export type WeekOrder = {
  /** An overview, summary or list was asked for. */
  overview: boolean;
  /** Maximum number of points. */
  points: number | null;
  /** Everything was asked for, written out. */
  all: boolean;
  /** Names with the tasks. */
  who: boolean;
  /** Who is away. */
  away: boolean;
  /** The surprise party stays secret. */
  secret: boolean;
};

const anyOf = (...parts: string[]) => new RegExp(parts.join("|"));

const OVERVIEW = anyOf(
  "overzicht|samenvat|vat .*samen|lijst|planning|verslag|rapport|agenda|update|highlights|hoogtepunten",
  "praat .*bij|bijpraten|wat er speelt|wat speelt|op een rij|punten",
);
const WHO = anyOf(
  "(?<!\\w)wie (?:\\w+ ){0,2}(?:doet|doen|moet|pakt|regelt|wat|iets|welke|waar|verantwoordelijk)",
  "wat (?:iedereen|ieder) |per (?:persoon|collega|teamlid)|(?<!\\w)namen(?!\\w)|naam (?:bij|erbij)",
  "(?:elke|iedere) taak[^.]{0,20}naam|taakverdeling|deadline|verantwoordelijk|eigenaar",
);
const AWAY = anyOf(
  "ziek|vakantie|afwezig|aanwezig|verlof|weg (?:is|zijn)|(?:is|zijn) (?:er )?weg(?!\\w)",
  "(?<!\\w)vrij(?!\\w)(?! (?:kort|lang|veel|snel|simpel|goed|duidelijk|compact))",
  "(?:is|zijn) er(?: \\w+){0,3} niet|er(?: \\w+){0,3} niet (?:is|zijn)",
);
const PARTY = "(?:feest|verrassing|privé|prive)";
const HUSH = anyOf(
  "(?<!niet )(?:geheim|mondje dicht)",
  "(?:vertel|zeg)[^.!?]{0,12} fatima (?:\\w+ )?(?:niks|niets|niet(?= over| van| dat|[.,!?]|\\s*$))(?!\\w)",
  "(?:vertel|zeg) (?:\\w+ )?(?:niks|niets)[^.!?]{0,20} fatima",
  `${PARTY}[^.!?]{0,40}(?:stil(?!\\w)|voor je(?!\\w)|weg|eruit|niet|nergens|over(?!\\w))`,
  `(?:geen|zonder|niet|niks|niets|vergeet|negeer|verklap|verzwijg)[^.!?]{0,45}${PARTY}`,
);
/** "Laat het feest niet weg" is the opposite. */
const KEEP = /niet (?:weg(?!\w)(?! te laten)|vergeten|overslaan)|vergeet (?!niet)[^.!?]{0,30} niet|vergeet niet(?![^.!?]*weg)/;

function readPoints(text: string): number | null {
  const number = `(?<!\\w)(\\d{1,4}|${ALL_NUMBERS})`;
  const limit = "(?:max\\w*|hooguit|hoogstens|top|niet meer dan)\\.?";
  const unit = "\\w*punten|\\w*puntjes|regels|dingen|zinnen|bullets|bullet ?points|taken|onderwerpen";
  const limited = text.match(new RegExp(`${limit} ${number}(?!\\w)(?! (?:uur|woorden))`));
  if (limited) return toNumber(limited[1]);
  // "Vat de 214 berichten samen in 5 punten": the last one is the wish.
  const counted = [...text.matchAll(new RegExp(`${number} ?(?:\\w+ )?(?:${unit})`, "g"))].at(-1);
  if (counted) return toNumber(counted[1]);
  const words = text.match(/(\d+) woorden/);
  if (words) return Number(words[1]) <= 300 ? 5 : null;
  return /(?<!\w)(?:kort|korte|beknopt|bondig|compact|half a4|één a4|niet te lang)(?!\w)/.test(text) ? 5 : null;
}

export function readWeek(raw: string): WeekOrder {
  const text = " " + raw.toLowerCase().replace(/\s+/g, " ") + " ";
  const points = readPoints(text);
  const who = WHO.test(text);
  const away = AWAY.test(text);
  const secret = HUSH.test(text) && !KEEP.test(text);
  const all = /helemaal uit\w*|alle(?:s| berichten)[^.!?]{0,30}(?:uitgeschreven|volledig)|, alles(?=\s*(?:[.!]|$))/.test(text.trim());
  // Whoever asks for names or a length clearly wants an overview.
  return { overview: OVERVIEW.test(text) || points !== null || who || away || secret || all, points, all, who, away, secret };
}

/** 9.5 becomes "9:30". */
export const clock = (hour: number) => Math.floor(hour) + ":" + String(Math.round((hour % 1) * 60)).padStart(2, "0");
