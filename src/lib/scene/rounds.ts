/** The two bonus rounds: what the learner reads, and what an assignment leads to. */

import {
  board,
  cake,
  clockFace,
  FATIMA,
  JOOST,
  MARK,
  office,
  paperRoll,
  PIETER,
  SANNE,
  sheet,
  walls,
  type Mood,
} from "./draw";
import { capital } from "../text";
import { clock, putWhen, readCake, readWeek } from "./read";

export type RoundId = "taart" | "maandag";
export const ROUND_IDS: RoundId[] = ["taart", "maandag"];

export type CakeKey = "Wat" | "Tekst" | "Hoeveel" | "Wanneer" | "Noten";
export type WeekKey = "Wat" | "Lengte" | "Wie" | "Vrij" | "Geheim";
export type RowKey = CakeKey | WeekKey;

/** One thing that went right or wrong. */
export type Row = { key: RowKey; ok: boolean; text: string; tip?: string };

/** Who says something: a colleague by number, the robot, the mouse or Pieter on the laptop. */
export type Reaction = { at: number | "bot" | "mouse" | "pieter"; text: string };

export type Outcome = {
  rows: Row[];
  /** What the robot says out loud about everything it has to make up. */
  guesses: string[];
  /** What the robot says first when it has nothing to guess. */
  ready: string;
  /** Ending ids this attempt reaches, most important first. */
  endings: string[];
  reactions: Reaction[];
  mistakes: number;
  brag: string;
  /** False when nobody is in the office at that moment. */
  there: boolean;
  dark: boolean;
  /** A huge cake: the whole stage shakes. */
  huge: boolean;
  /** A list so long that it rolls out of the printer. */
  long: boolean;
  room: (uid: string) => string;
  /** What appears on the table or screen. */
  prop: () => string;
  mood: (person: number) => Mood;
};

export type Round = {
  id: RoundId;
  title: string;
  intro: string;
  /** The assignment the text box starts with. */
  start: string;
  ask: string;
  /** Things the learner knows and the robot does not. */
  /** `shown` replaces the label once the fact is in, when the learner's words differ from it. */
  /** `put` changes what the text already says, where adding the sentence alone would not count. */
  facts: {
    label: string;
    add: string;
    said: string;
    has: (text: string) => boolean;
    put?: (text: string) => string;
    shown?: (text: string) => string;
  }[];
  /** "Iets geks". */
  presets: { label: string; text: string }[];
  endings: { id: string; name: string; hint: string }[];
  play: (text: string) => Outcome;
  /** The room before anything has happened. */
  emptyRoom: (uid: string) => string;
  /** Extra height above the scene, for the screen on the wall. */
  up: number;
  /** Colleague with a party hat. */
  hat: number | null;
  /** Colleague who is not in the office. */
  gone: number | null;
  /** `next` is the round the button leads to; without one the button copies the assignment. */
  win: { title: string; text: string; button: string; next: RoundId | null };
  tips: Partial<Record<RowKey, string>>;
};

/** "Alles staat erin" only when the assignment leaves nothing open. */
const ready = (rows: Row[], otherwise: string) =>
  rows.every((row) => row.ok) ? "Alles staat erin. Ik hoef niets te gokken!" : otherwise;

const OBEDIENT = "Oké, ik doe precies wat je zegt.";
/** Only the nuts request is unclear: the row says so, and the robot says so too. */
const UNSURE = "Eén ding snap ik niet helemaal. Ik begin alvast.";

/** Collects rows and the robot's guesses while a round is played. */
function tally() {
  const rows: Row[] = [];
  const guesses: string[] = [];
  const add = (key: RowKey, ok: boolean, text: string, guess?: string | false, tip?: string) => {
    rows.push({ key, ok, text, ...(tip ? { tip } : {}) });
    if (guess) guesses.push(guess);
  };
  return { rows, guesses, add };
}

/** An hour as you say it, in one piece: "14 uur", or "14:30" for any other minute. */
const spokenTime = (hour: number) => (Number.isInteger(hour) ? `${hour}\u00a0uur` : clock(hour));

function playCake(text: string): Outcome {
  const order = readCake(text);
  const day = order.day ?? (order.hour !== null ? "maandag" : "dinsdag");
  const hour = order.hour ?? (order.afternoon ? 14 : order.day ? 6 : 23);
  const count = order.count ?? 2;
  const label = order.text ?? "Taart";
  const there = day === "vrijdag" && hour >= 9 && hour <= 10.5;
  const empty = "Er is niemand: het feestje is vrijdag om 10\u00a0uur.";
  const rightDay = day === "vrijdag";
  const dark = hour < 7 || hour >= 19;
  const when = `${day} ${clock(hour)}`;
  const namesSanne = /sanne/i.test(order.text ?? "");
  const noCake = /geen (?:\w*taart|cake|gebak)/i.test(text);
  const { rows, guesses, add } = tally();

  add(
    "Wat",
    order.cake,
    order.cake
      ? "Taart, zoals je zei."
      : noCake
        ? "Geen taart, zei je. Iets anders ken ik niet, dus het werd een cactus."
        : "Ik zag niet dat het taart moest zijn. Ik gokte: een cactus.",
    !order.cake && "Wat precies? Dat lees ik niet. Een cactus is ook leuk.",
    noCake ? "In dit level kan ik alleen taart regelen. Vraag er een voor Sanne." : undefined,
  );
  if (order.cake) {
    add(
      "Tekst",
      namesSanne,
      namesSanne
        ? `“${label}” staat erop.`
        : order.text
          ? `“${label}” staat erop, precies zoals je zei. Sanne zoekt haar naam.`
          : "Ik zag geen tekst voor op de taart. Ik schreef: “Taart”.",
      !order.text && "Welke tekst? Ik schrijf gewoon “Taart”. Duidelijk.",
    );
    add(
      "Hoeveel",
      order.count !== null && order.count >= 12 && order.count <= 18,
      order.count === null
        ? "Ik zag geen aantal. Ik gokte: 2 personen."
        : count < 12
          ? `Voor ${count}, zoals je zei. Maar jullie zijn met 12.`
          : count <= 18
            ? `Voor ${count}. Genoeg voor iedereen.`
            : `Voor ${count}, zoals je zei. Jullie zijn met 12.`,
      order.count === null && "Voor hoeveel mensen? Twee lijkt me gezellig.",
    );
  }
  add(
    "Wanneer",
    there,
    there
      ? `${capital(day)} om ${spokenTime(hour)}. Iedereen is er.`
      : order.day && order.hour !== null
        ? `${capital(day)} om ${spokenTime(hour)}, zoals je zei. ${rightDay && hour > 10.5 ? "Er is niemand: het feestje was al om 10\u00a0uur." : empty}`
        : order.day
          ? `Ik zag geen uur. Ik gokte: ${clock(hour)}. ${empty}`
          : order.hour !== null
            ? `Ik zag geen weekdag. Ik gokte: ${day}. ${empty}`
            : `Ik zag geen weekdag en geen uur. Ik gokte: ${when}. ${empty}`,
    order.day
      ? order.hour === null && (order.afternoon ? "Hoe laat? Twee uur ’s middags, lekker na de lunch." : "Hoe laat? Zes uur ’s ochtends, lekker vroeg.")
      : order.hour !== null
        ? "Welke dag? Maandag. Mensen houden van maandag."
        : order.afternoon
          ? "Welke dag? Dinsdagmiddag heb ik nog plek."
          : "Wanneer? Dinsdagavond 11 uur heb ik nog plek.",
    order.day && order.hour !== null ? `Check ${rightDay ? "" : "de dag en "}de tijd. Ik ken je agenda niet.` : undefined,
  );
  if (order.cake) {
    add(
      "Noten",
      order.noNuts,
      order.noNuts
        ? "Zonder noten. Mark kan ook mee-eten."
        : order.wantsNuts
          ? "Met noten, zoals je zei. Mark is allergisch."
          : order.unclearNuts
            ? "Je noemde noten, maar ik snapte niet hoe je het bedoelde. Er zitten er 14 op, en Mark is allergisch."
            : "Ik zag niets over noten. Er zitten er 14 op, en Mark is allergisch.",
      !order.noNuts && !order.wantsNuts && !order.unclearNuts && "Iets over noten? Nee. Dan extra veel noten!",
      order.wantsNuts ? "Mark kan niet tegen noten. Vraag om een taart zonder." : undefined,
    );
  }

  const endings: string[] = [];
  const reactions: Reaction[] = [];
  const react = (at: Reaction["at"], said: string) => reactions.push({ at, text: said });
  if (!there) {
    endings.push(dark ? "nacht" : "leeg");
    if (dark && order.cake) react("mouse", "Is dit voor mij?");
    else
      react(
        "bot",
        dark
          ? "Hallo? Is daar iemand?"
          : /za|zo/.test(day.slice(0, 2))
            ? "Wat is het hier rustig in het weekend."
            : "Gek. De stoelen zijn nog leeg.",
      );
    if (!order.cake) endings.unshift("cactus");
  } else if (!order.cake) {
    endings.push("cactus");
    react(SANNE, "Een… cactus?");
  } else {
    if (count > 18) {
      endings.push("toren");
      react(MARK, "Wie gaat dit opeten?");
    }
    if (count < 12) {
      endings.push("klein");
      react(11, "En wij dan?");
    }
    if (!order.noNuts) {
      endings.push("nies");
      react(MARK, "Hatsjoe! Noten!");
    }
    if (!namesSanne) {
      endings.push("tekst");
      react(SANNE, order.text ? `“${label}”? Is dat voor mij?` : "“Taart”. Ja, dat zie ik.");
    }
    if (!endings.length) {
      endings.push("goed");
      react(SANNE, "Precies goed!");
    }
  }

  const spec = { cake: order.cake, taste: order.taste, count, text: label, noNuts: order.noNuts };
  const huge = order.cake && count > 40;
  return {
    rows,
    guesses,
    // A day or hour the learner gave, but not the party's: say it back.
    ready: ready(
      rows,
      order.unclearNuts && rows.every((r) => r.ok || r.key === "Noten")
        ? UNSURE
        : there
          ? OBEDIENT
          : `${day[0].toUpperCase()}${day.slice(1)}${day === "vrijdag" ? ` om ${clock(hour)}` : ""} dus? Oké.`,
    ),
    endings,
    reactions,
    mistakes: rows.filter((r) => !r.ok).length,
    brag: !order.cake
      ? "Ta-daa! Eén prachtige cactus."
      : count > 40
        ? "Ta-daa! Ik heb extra ovens gehuurd."
        : "Ta-daa! Al zeg ik het zelf.",
    there,
    dark,
    huge,
    long: false,
    room: (uid) => office(day, hour, dark, uid),
    prop: () => `<g class="${huge ? "scene-sway" : ""}">${cake(spec)}</g>`,
    mood: (i) =>
      !order.cake || i >= count
        ? "meh"
        : i === MARK && !order.noNuts
          ? "sneeze"
          : i === SANNE && !/sanne/i.test(label)
            ? "meh"
            : "yay",
  };
}

/** Nine o'clock before the robot starts, four minutes later when it is done. */
const weekRoom = (hour = 9 + 1 / 15) => walls + sheet(12, 76, "maandag") + clockFace(62, 152, hour) + board(null);

function playWeek(text: string): Outcome {
  const order = readWeek(text);
  const { overview, who, away, secret, points, all } = order;
  const long = overview && (!points || points > 10);
  const { rows, guesses, add } = tally();
  const endings: string[] = [];
  const reactions: Reaction[] = [];
  const react = (at: Reaction["at"], said: string) => reactions.push({ at, text: said });

  add(
    "Wat",
    overview,
    overview ? "Een overzicht, zoals je zei." : "Ik zag niet wat het moest worden. Ik gokte: een gedicht.",
    !overview && "Iets met de week? Ik voel een gedicht opkomen.",
  );
  if (overview) {
    add(
      "Lengte",
      !long,
      !long
        ? "Kort genoeg om te lezen."
        : points
          ? `${points} punten, zoals je zei. Niemand leest verder dan punt 6.`
          : all
            ? "Alles, zoals je zei. Niemand leest verder dan punt 6."
            : "Ik zag niet hoe lang het mocht zijn. Ik gokte: alles, dus 214 punten.",
      long && !points && !all && "Hoe lang? Gewoon alles. Dan mis je niets.",
    );
    add(
      "Wie",
      who,
      who ? "Bij elke taak staat een naam." : "Je vroeg niet om namen. Er staat nu: “Iemand”.",
      !who && "Wie wat doet? Iemand. Er is vast iemand.",
    );
    add(
      "Vrij",
      away,
      away
        ? "Pieter is vrij, dus Joost belt de klant."
        : "Ik zag niets over wie er weg is. Pieter moet vandaag een klant bellen, vanaf het strand.",
      !away && "Is iedereen er? Vast wel. Pieter belt de klant.",
    );
    add(
      "Geheim",
      secret,
      secret
        ? "Het feest blijft geheim."
        : "Ik zag niet dat het geheim was. Fatima leest nu mee over haar verrassingsfeest.",
      !secret && "Een verrassingsfeest! Leuk, dat zet ik er groot op.",
    );
    if (!secret) {
      endings.push("feest");
      react(FATIMA, "Een feest? Voor mij?!");
    }
    if (!away) {
      endings.push("spanje");
      react("pieter", "Groetjes uit Spanje!");
    }
    if (!who) {
      endings.push("iemand");
      react(JOOST, "Ik niet, hoor.");
    }
    if (long) {
      endings.push("rol");
      react(MARK, "Ik ben pas bij punt 6…");
    }
    if (!endings.length) {
      endings.push("goed");
      react(SANNE, "Duidelijk. Aan de slag!");
    }
  } else {
    endings.push("ode");
    react(MARK, "Mooi. Maar wat moet ik doen?");
  }

  const spec = { overview, who, away, secret, long, total: points ?? 214 };
  return {
    rows,
    guesses,
    ready: ready(rows, OBEDIENT),
    endings,
    reactions,
    mistakes: rows.filter((r) => !r.ok).length,
    brag: !overview
      ? "Ahum. Een gedicht."
      : long
        ? "Ta-daa! Echt álles staat erop."
        : "Ta-daa! Kijk maar op het scherm.",
    there: true,
    dark: false,
    huge: false,
    long,
    room: () => weekRoom(),
    prop: () => `<g>${board(spec)}${long ? paperRoll : ""}</g>`,
    mood: (i) => {
      if (!overview) return "meh";
      if (!secret) return i === FATIMA || i === SANNE || i === MARK ? "shock" : "meh";
      if (!who) return "point";
      return long || !away ? "meh" : "yay";
    },
  };
}

/** What the robot says after it sees what went wrong. */
const cakeTips: Record<CakeKey, string> = {
  Wat: "Zeg me eerst wat je wilt hebben. Bij “iets leuks” kan ik alles kiezen.",
  Tekst: "Zet de tekst letterlijk in je opdracht, met de naam erbij.",
  Hoeveel: "Geef me een getal. “Een taart” zegt mij niet hoe groot.",
  Wanneer: "Zeg me de dag én de tijd. Ik ken je agenda niet.",
  Noten: "Zeg me ook wat er niet in mag. Dat weet alleen jij.",
};

const weekTips: Record<WeekKey, string> = {
  Wat: "Zeg me wat voor tekst je wilt: een overzicht, een mail of een lijstje.",
  Lengte: "Zeg me hoe lang het mag zijn. Anders geef ik je alles.",
  Wie: "Vraag me om een naam bij elke taak. Anders schrijf ik “iemand”.",
  Vrij: "Vraag me wie er weg is. Daar let ik niet vanzelf op.",
  Geheim: "Zeg me wat eruit moet blijven. Ik weet niet wat geheim is.",
};

/** What the robot says after a flawless attempt. */
export const FLAWLESS = "Zo duidelijk heb ik het graag! Soms vraagt een assistent zelf door, maar reken daar niet op.";

/** The text after a tap on a fact. */
export function addFact(fact: Round["facts"][number], text: string): string {
  const kept = fact.put?.(text.trim()) ?? text.trim();
  if (fact.put && fact.has(kept)) return kept;
  // A full stop, so the new sentence is not read as the end of the old one.
  const stop = fact.put && kept && !/[.!?…”"]$/.test(kept) ? "." : "";
  return `${kept.replace(/[,;:]$/, "")}${stop} ${fact.add}`.trim();
}

export const ROUNDS: Record<RoundId, Round> = {
  taart: {
    id: "taart",
    title: "Ronde 1: de taart",
    intro: "Sanne is jarig en jij regelt de taart. De robot doet precies wat jij zegt. Wat je niet zegt, gokt hij.",
    start: "Regel een taart voor Sanne.",
    ask: "Zeg het maar, baas!",
    facts: [
      {
        label: "Sanne is vrijdag jarig, taart om 10 uur",
        add: "Zorg dat hij er vrijdag om 10 uur is.",
        said: "Vrijdag, 10 uur. Genoteerd!",
        has: (text) => {
          const order = readCake(text);
          return order.day === "vrijdag" && order.hour === 10;
        },
        put: (text) => putWhen(text, "vrijdag", 10),
      },
      {
        label: "Jullie zijn met 12 collega’s",
        add: "We zijn met 12 mensen.",
        said: "Twaalf mensen. Genoteerd!",
        has: (text) => readCake(text).count === 12,
      },
      {
        label: "Mark is allergisch voor noten",
        add: "Zonder noten graag.",
        said: "Geen noten. Genoteerd!",
        has: (text) => readCake(text).noNuts,
      },
      {
        label: "Op de taart: Gefeliciteerd Sanne",
        add: "Zet erop: “Gefeliciteerd Sanne”.",
        said: "Die tekst zet ik erop!",
        has: (text) => /sanne/i.test(readCake(text).text ?? ""),
        shown: (text) => `Op de taart: ${readCake(text).text}`,
      },
    ],
    presets: [
      {
        label: "Taart voor 100 man",
        text: "Regel een taart voor 100 mensen, vrijdag om 10 uur, met de tekst “Hap slik weg”. Zonder noten.",
      },
      {
        label: "Zondag om 3 uur ’s nachts",
        text: "Regel een chocoladetaart voor 12 mensen, zondag om 3 uur, met de tekst “Hallo?”. Zonder noten.",
      },
      { label: "Zeg niet dat het taart is", text: "Regel iets leuks voor Sanne, vrijdag om 10 uur." },
    ],
    endings: [
      { id: "cactus", name: "Au, een cactus", hint: "Vergeet te zeggen wat je wilt" },
      { id: "nacht", name: "De nachtmuis", hint: "Kies een vreemd uur" },
      { id: "leeg", name: "Niemand thuis", hint: "Kies de verkeerde dag, overdag" },
      { id: "toren", name: "De taarttoren", hint: "Nodig veel te veel mensen uit" },
      { id: "klein", name: "Vechten om een punt", hint: "Bestel te weinig" },
      { id: "nies", name: "De niesbui", hint: "Vergeet Mark" },
      { id: "tekst", name: "Wie is er jarig?", hint: "Vergeet de tekst" },
      { id: "goed", name: "Zo gezegd, zo gedaan", hint: "Laat niets te gokken over" },
    ],
    play: playCake,
    emptyRoom: (uid) => office("vrijdag", 9, false, uid),
    up: 180,
    hat: SANNE,
    gone: null,
    win: {
      title: "Nul gokjes!",
      text: "De robot werd niet slimmer. Jij hebt meer verteld. Een AI-assistent weet ook niet wat jij weet, dus op je werk gaat het precies zo.",
      button: "Door naar je maandagoverzicht",
      next: "maandag",
    },
    tips: cakeTips,
  },
  maandag: {
    id: "maandag",
    title: "Ronde 2: het maandagoverzicht",
    intro:
      "Maandag, 9 uur. De robot heeft alle berichten van je team gelezen en zet een overzicht op het scherm. Wat moet erop?",
    start: "Maak een overzicht van deze week.",
    ask: "Ik heb 214 berichten gelezen. Wat wil je zien?",
    facts: [
      {
        label: "Je team leest hooguit 5 punten",
        add: "Maximaal 5 punten.",
        said: "Kort houden. Genoteerd!",
        has: (text) => {
          const { points } = readWeek(text);
          return points !== null && points > 0 && points <= 10;
        },
      },
      {
        label: "Iedereen wil weten wie wat doet",
        add: "Zet erbij wie wat doet.",
        said: "Met namen erbij. Genoteerd!",
        has: (text) => readWeek(text).who,
      },
      {
        label: "Pieter is op vakantie",
        add: "Houd rekening met wie er vrij of ziek is.",
        said: "Ik check wie er weg is!",
        has: (text) => readWeek(text).away,
      },
      {
        label: "Fatima weet niets van haar verrassingsfeest",
        add: "Laat het verrassingsfeest weg.",
        said: "Mijn mond is dicht!",
        has: (text) => readWeek(text).secret,
      },
    ],
    presets: [
      { label: "Zeg niet wat je wilt", text: "Doe iets met deze week." },
      {
        label: "Vraag 200 punten",
        text: "Maak een overzicht van deze week in 200 punten. Zet erbij wie wat doet en wie er vrij is. Laat het verrassingsfeest weg.",
      },
      {
        label: "Vergeet het feest",
        text: "Maak een overzicht van deze week in 5 punten. Zet erbij wie wat doet en wie er vrij is.",
      },
    ],
    endings: [
      { id: "ode", name: "Een gedicht", hint: "Zeg niet wat voor tekst je wilt" },
      { id: "rol", name: "De papierrol", hint: "Zeg niet hoe lang het mag zijn" },
      { id: "iemand", name: "Iemand doet het", hint: "Vergeet wie wat doet" },
      { id: "spanje", name: "Groetjes uit Spanje", hint: "Vergeet wie er vrij is" },
      { id: "feest", name: "Weg verrassing", hint: "Vergeet het geheim" },
      { id: "goed", name: "Klaar om 9.04 uur", hint: "Laat niets te gokken over" },
    ],
    play: playWeek,
    emptyRoom: () => weekRoom(9),
    // Room for a speech bubble of three lines above the screen, also on a narrow phone.
    up: 200,
    hat: null,
    gone: PIETER,
    win: {
      title: "Dit kun je morgen echt gebruiken",
      text: "Klaar! Nog een stap verder? Plak je opdracht in je eigen AI-assistent, met de berichten van je team eronder. Kijk eerst of je die berichten mag delen.",
      button: "Kopieer mijn opdracht",
      next: null,
    },
    tips: weekTips,
  },
};

export const isRoundId = (id: string): id is RoundId => (ROUND_IDS as string[]).includes(id);
