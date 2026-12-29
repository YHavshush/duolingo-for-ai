/** The building blocks the lessons teach, recognised with plain word rules. */

export type PartId =
  | "zin"
  | "taak"
  | "context"
  | "doel"
  | "lezer"
  | "toon"
  | "vorm"
  | "voorbeeld"
  | "overnemen"
  | "vragen"
  | "eerlijk"
  | "controleren"
  | "bron";

type Part = {
  label: string;
  /** The part as it reads in a sentence: "Dit mist nog: je doel." */
  name: string;
  tip: string;
  /** What counts as this part; shown to the model coach. */
  examples: string;
  test: (prompt: string) => boolean;
  /** The words that do this part, surest first; absent when the part is about the whole text. */
  find?: (prompt: string) => string[];
};

/** Where a group of words ends: a comma or full stop, or a word that starts something new. */
const STOP = "[.?!;,\\n]|:(?=\\s)|\\s(?=(?:en|maar|zodat|omdat|want)\\s)";
/** A task runs on over "en" when it still asks: "… en wat je kunt", "… en geef een voorbeeld". */
const MORE_TASK = "(?:wat|waar|hoe) (?:je|jij|hij) |(?:geef|noem|vertel) ";
const TASK_END =
  `[.?!;,\\n]|:(?=\\s)|\\s(?=(?:maar|zodat|omdat|want|en(?! (?:${MORE_TASK})))\\s)|` +
  // Not right after "wat (je)": in "wat jij voor iets bent" the question is not over.
  `(?<! wat(?: je| jij| hij)?)\\s(?=(?:voor|waar\\p{L}*|die|met|aan(?! (?:hem|haar|mij|me|hen|hun|ze)\\s)|als|alsof|om te|zoals)\\s)`;
/** What people ask an assistant to do, as it stands at the end of a question: "kun je … vertellen". */
const ASKED = "(?:uitleggen|vertellen|beschrijven|schrijven|maken|geven|samenvatten|opstellen|bedenken|zeggen|helpen|laten weten)";
/** After "die …" the description runs on, also over "en" and "met". */
const CLAUSE_END =
  "[.?!;,\\n]|:(?=\\s)|\\s(?=(?:uit|over) (?:wat|hoe|waar\\p{L}*|dat|wie)\\s)|" +
  `\\s(?=(?:(?:\\(?ff\\)?|even|eens|heel|kort|simpel|duidelijk|in \\S+ (?:\\p{L}+e )?zinnen|in het kort) ){0,4}${ASKED})`;
const MIN_WORDS = 3;

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** The match plus the words after it, up to `end`; a lone "maak" runs on to the next stop. */
function runOn(prompt: string, from: number, matched: number, end: string): string {
  let to = prompt.length;
  for (const stop of prompt.slice(from + matched).matchAll(new RegExp(end, "giu"))) {
    to = from + matched + stop.index;
    // Punctuation always ends the group, a connecting word only once there is enough.
    if (/\S/.test(stop[0]) || words(prompt.slice(from, to)) >= MIN_WORDS) break;
    to = prompt.length;
  }
  return prompt.slice(from, to).trim();
}

/** Each rule gives the words it matches, or with an `end` everything up to there. */
const has = (...rules: (RegExp | [start: RegExp, end: string])[]) => {
  const find = (prompt: string) =>
    rules.flatMap((rule) => {
      const [pattern, end] = Array.isArray(rule) ? rule : [rule, ""];
      return Array.from(prompt.matchAll(new RegExp(pattern.source, "giu")), (m) =>
        end ? runOn(prompt, m.index, m[0].length, end) : m[0].trim(),
      );
    });
  return { find, test: (prompt: string) => find(prompt).length > 0 };
};

// \b does not know letters like "é", so the rules use these instead.
const WORD = "(?<![\\p{L}\\p{N}])";
const END = "(?![\\p{L}\\p{N}])";
const word = (source: string) => new RegExp(WORD + "(?:" + source + ")" + END, "iu");

/** "de test" and "ik schrijf" are no task. */
const NOT_A_NOUN = "(?<!(?:de|het|een|mijn|onze|deze|die|dit|ik|we|wij) )";
const TASKS =
  // Split verbs first, so the words are the whole instruction ("vat … samen").
  "vat [^.?!\\n]*?samen|leg [^.?!\\n]*?uit|test (?:me|mij)|" +
  "schrijf|maak|vat|vergelijk|leg|controleer|bedenk|noem|geef(?! les)|herschrijf|typ|lees|kijk|begroet|" +
  "vertel|overhoor|adviseer|analyseer|beoordeel|zoek|vertaal|verbeter|corrigeer|formuleer|" +
  "beschrijf|orden|sorteer|bekijk|" +
  // Also nouns ("ik heb morgen toets"), so only where an instruction starts.
  "(?<=(?:^|[.?!;:,\\n]|(?:^|\\s)(?:en|dan|daarna|eerst|hoi|hallo|graag|alsjeblieft|aub|svp))\\s*)(?:test|toets|leer|check|plan|mail|app|bel|stuur)";
/** Also used for other parts ("stel me vragen", "zeg eerlijk"), so they come last. */
const WEAK_VERBS = "zet|stel|help|neem|vraag|zeg(?! (?:het |er |dan )?(?:eerlijk|als|dat|wat je niet))";
const WEAK_TASKS =
  `${WEAK_VERBS}|(?:kun|kan|wil|zou) (?:je|jij)|maken|schrijven|samenvatten|uitleggen|helpen|(?:een )?samenvatting`;
const VERB = word(`${NOT_A_NOUN}(?:${TASKS})`);

/** "Ik kan je helpen" offers help, it asks for none. */
const OFFER = /(?<![\p{L}\p{N}])(?:ik|we|wij) (?:kan|kun|kunnen) (?:je|jij|jou|u)(?: \p{L}+){0,3}? helpen(?![\p{L}\p{N}])/giu;

/** Greetings that may open a request, each with an optional name of the assistant. */
const GREETING =
  "(?:hoi|hallo|hey|hi|alsjeblieft|aub|svp|goedemorgen|goedemiddag|goedenavond|beste|dag)" +
  "(?: (?:Claude|ChatGPT|Copilot|AI))?,?\\s+";

/** "Ik heb … nodig" asks for something. */
const NEEDS = /(?<!\p{L})heb(?!\p{L})[^.?!;\n]*?(?<!\p{L})nodig(?!\p{L})/iu;
/** Words with which a learner says what they would like: such a prompt does not ask nothing. */
const WISH = new RegExp(
  "(?<!\\p{L})(?:ik wil|wil ik|ik zou(?: \\p{L}+)? graag|zou ik(?: \\p{L}+)? graag|ik zoek|zoek ik|ik ben benieuwd)(?!\\p{L})|" +
    // "graag" alone only where it opens: after a form or a tone ("in 5 punten graag") it asks nothing.
    `(?<=(?:^|[.?!\\n])\\s*(?:${GREETING})?)graag(?!\\p{L})`,
  "iu",
);

export const wishes = (prompt: string) => WISH.test(prompt) || NEEDS.test(prompt);

/**
 * A clause about what the learner does themselves ("ik moet mijn team uitleggen hoe het werkt",
 * "maken voor klant weet niet hoe"), up to where the assistant is addressed.
 */
const OWN_JOB =
  /(?<!\p{L})(?:ik|we|wij) (?:moet|moeten|ga|gaan|zal|zullen|geef|geven)(?!\p{L})(?! (?:graag )?(?:je|jij|jou|dat)(?!\p{L}))(?:(?!(?<!\p{L})(?:(?:kun|kan|wil|zou) (?:je|jij|u)|ik wil)(?!\p{L}))[^.?!;,\n])*|[^.?!;,\n]*(?<!ik )weet niet hoe[^.?!;,\n]*/giu;
/** In such a clause these say what the learner does, so they ask nothing. */
const INFINITIVE = /(?<!\p{L})(?:maken|schrijven|samenvatten|uitleggen|helpen)(?!\p{L})/giu;

/**
 * The same rules, blind to an offer and to the learner's own job; a prompt that also says it needs
 * something keeps the latter. The full stop keeps the quotes pieces of the prompt.
 */
const onlyAsked = ({ find, test }: ReturnType<typeof has>) => {
  const asked = (prompt: string) => {
    const text = prompt.replace(OFFER, ".");
    return NEEDS.test(text) ? text : text.replace(OWN_JOB, (job) => job.replace(INFINITIVE, "."));
  };
  return { find: (prompt: string) => find(asked(prompt)), test: (prompt: string) => test(asked(prompt)) };
};

/**
 * At least two words before the "?": "Hoe laat?" is a task, "Hoi?" and "Hoi ??" are not. A dot or
 * colon inside a word ("3.5", "9:30") does not end the question.
 */
const IN_QUESTION = "(?:[^.?!;:\\n]|[.:](?=[\\p{L}\\p{N}]))";
const QUESTION = new RegExp(
  `(?=(?:(?!\\s)${IN_QUESTION})+\\s+[^\\s.?!;:]${IN_QUESTION}*\\?)${IN_QUESTION}+(?=\\?)`,
  "u",
);

/** Dutch asks with the verb first: "kun je" opens a clause, or follows a question word that does. */
const OPENS_CLAUSE =
  "(?<=(?:^|[.?!;:,\\n•…)\"“„'‘]|(?:^|\\s)[-–—*])\\s*(?:[\"“„'‘]\\s*)?(?:" + GREETING + ")?" +
  "(?:(?:waar(?:mee|voor|bij|in|op|aan|over|om)?|wat|hoe|wanneer|welke?(?: \\p{L}+)?)\\s+)?)";

/** What clearly asks for something. A verb inside a description ("en help klanten") does not. */
const REQUESTS = [
  QUESTION,
  // Not "Als het druk is, kun je geen kant op" or "Door de storing, kun je weinig doen", which only say
  // how things are. A greeting's comma does not count, and with a "?" it is a QUESTION above.
  new RegExp(
    `${OPENS_CLAUSE}(?!(?<=(?<!\\p{L})(?:als|wanneer) [^.?!\\n]*,\\s*)(?:kun|kan|wil|zou) (?:je|jij|u) (?:geen|nooit)${END})` +
      `(?!(?<=,\\s*)(?<!(?:^|[.?!\\n])\\s*${GREETING})(?:kun|kan|wil|zou) (?:je|jij|u) (?:weinig|niets|niks)${END})` +
      `(?:kun|kan|wil|zou) (?:je|jij|u)${END}`,
    "iu",
  ),
  word("(?:help|test) (?:me|mij)"),
  // An instruction verb that opens the prompt or a sentence, also after a greeting.
  new RegExp(
    `(?<=(?:^|[.?!\\n])\\s*(?:${GREETING})?)(?:${TASKS}|${WEAK_VERBS})${END}`,
    "iu",
  ),
];

/** "…, snap je?" and "begrijp je wel?" ask for nothing. */
const TAG = /(?:^|[,.!…])\s*(?:weet je(?: wel)?|snap je(?: wel)?|begrijp je(?: wel)?|ok|oke|oké|okay|toch|hè|hé|he)\s*\?+/giu;

/** A line break inside a sentence: after a word that cannot end one, or a comma before a small letter. */
const WRAPPED = [
  /(?<=(?<!\p{L})(?:en|of|maar|want|omdat|zodat|dat|die|als|de|een|mijn|onze|ik|we|wij|om|te|van|naar|met))[^\S\n]*\n[^\S\n]*/giu,
  // Not after a comma when the next line starts an instruction ("Beste Claude,\nmaak een agenda").
  // Joined when the verb is followed by ik, we or wij: "Als ik op kantoor ben,\ncontroleer ik eerst de mail."
  new RegExp(`(?<=,)[^\\S\\n]*\\n[^\\S\\n]*(?=\\p{Ll})(?!(?:${TASKS})${END}(?!\\s+(?:ik|we|wij)${END}))`, "gu"),
];

/**
 * "Kun je [taak]?": what is asked is still to be filled in. `[]` marks a blank. A comma after the
 * blank ends the request, except for a name with an aside: "Kun je [naam], onze nieuwe collega, een mail sturen".
 */
const BLANK_REQUEST =
  /(?:(?:kun|kan|wil|zou) (?:je|jij|u)|help (?:me|mij))(?: (?:me|mij|even|eens|alsjeblieft|aub|svp))*(?:\s*\[\])+(?!\s*,[^,.?!;\n]+,[^,.?!;\n]*\p{L}en\s*(?:[.?!;\n]|$))(?: (?:voor (?:me|mij)|doen|even|alsjeblieft|aub|svp))*(?:\s*,\s*(?:alsjeblieft|aub|svp))?(?=\s*(?:[.?!;\n,]|$))/giu;

/** Takes the prompt with each unfilled blank written as `[]`. */
export function clearRequest(prompt: string): boolean {
  const oneLine = WRAPPED.reduce((text, wrap) => text.replace(wrap, " "), prompt);
  const text = oneLine.replace(TAG, ".").replace(BLANK_REQUEST, ".").replaceAll("[]", " ");
  return REQUESTS.some((request) => request.test(text));
}

/** Ways to say "check it yourself"; "na moet kijken" is the split form. */
const VERIFY =
  "(?:controleren|controleer|dubbelchecken|dubbelcheck|checken|check|nagaan|nakijken|nakijk|nalopen|natrekken|verifiëren|na (?:moet |kan )?(?:kijken|gaan|lopen|trekken))";

/** The clause stops here: in "na de vergadering" the word "na" is not the end of "nakijken". */
const CLAUSE_CLOSES =
  "(?=[^\\S\\n]*(?:[.,;:?!…)\"'”’–—\\n]|$)|[^\\S\\n]+-|-(?![\\p{L}\\p{N}])|[^\\S\\n]+(?:en|of|per|voordat|als)(?![\\p{L}\\p{N}]))";

const ONE_TO_TEN = "\\d+|één|een|twee|drie|vier|vijf|zes|zeven|acht|negen|tien";
const OUR = "(?:mijn|ons|onze)";

/** Who may read it. */
/** Where they work is part of who they are: "de dames van de receptie", "de stagiair op de administratie". */
const FROM_WHERE = "(?: (?:van|op) (?:de|het) (?!hoogte)\\p{L}+)?";
const FAMILY = `(?:\\p{L}*(?:moeder|vader|buurman|buurvrouw)|\\p{L}*zus|oma|opa|tante|oom|broer|vrouw|man|partner|kinderen)${FROM_WHERE}`;
const PERSON =
  "(?:lezers?|klant(?:en)?|docent(?:en)?|collega(?:['’]s|s)?|team|leidinggevende|manager|baas|directeur|student(?:en)?|receptionist(?:e)?|publiek|groep(?:sgenoten)?|medewerkers?|beginners?|receptie|afdeling|ouders|ouderen|stagiair|vriend(?:in|en)?|iemand|dames|heren|conciërge|secretaresse)" +
  FROM_WHERE;

/** Who you are "met" is company ("ruzie met mijn buurman"), unless you share it or talk about it. */
const NOT_AFTER_MET = `(?<!(?<!\\p{L})met (?:(?:een|de|het|alle|jouw|${OUR}) )?(?:\\p{L}+(?:e|jaars) )?)`;
const SHARED_WITH = "(?:deel|deelt|delen|gedeeld|bespreek|bespreekt|bespreken|besproken|praat|praten|gepraat)(?: \\p{L}+){0,4}? met ";

export const PARTS: Record<PartId, Part> = {
  zin: {
    label: "Hele zinnen",
    name: "hele zinnen",
    tip: "Schrijf in hele zinnen, zoals tegen een nieuwe collega. Losse woorden laten de assistent raden.",
    examples: '"Kun je mijn collega mailen dat het overleg later begint?" of "Help me with my schedule for next week."',
    // "wat ben jij" is a whole sentence too.
    test: (p) =>
      words(p) >= 6 ||
      (words(p) >= 4 && VERB.test(p)) ||
      (words(p) >= 3 && /^(?:wat|wie|hoe|waar|waarom|wanneer) /iu.test(p.trim())),
  },
  taak: {
    label: "Taak",
    name: "wat de assistent moet doen",
    tip: "Zeg wat de assistent moet doen. Begin met een doe-woord: schrijf, vat samen, vergelijk, leg uit.",
    examples: '"Maak een overzicht voor maandag." of "Which of these two quotes is better?"',
    ...onlyAsked(has(
      // A whole question first: "kun je … vertellen wat je bent".
      [word(`(?:kun|kan|wil|zou) (?:je|jij|u) [^.?!\\n]*?${ASKED}`), TASK_END],
      [VERB, TASK_END],
      [
        word(
          "(?:kun|kan|wil|zou) (?:je|jij)|mag ik|ik (?:wil|zou)(?: \\p{L}+){0,2} (?:weten|horen|begrijpen|snappen)|ik (?:snap|begrijp|weet) niet (?:wat|hoe)|ik ben benieuwd|(?:ik (?:zou|wil|zoek|heb)|graag|doe)(?: (?:graag|eens|even))? een (?:\\p{L}+e )?(?:uitleg|antwoord|overzicht|samenvatting|tekst|mail|lijst|lijstje|voorbeeld)",
        ),
        TASK_END,
      ],
      /(?:[^\s.?!;:,]+ ){2,}[^\s.?!;:,]+(?=\?)/,
      QUESTION,
      [word(NOT_A_NOUN + `(?:${WEAK_TASKS})`), TASK_END],
      [word("ik wil(?: graag)? dat (?:je|jij)"), "[.?!;,\\n]"],
    )),
  },
  context: {
    label: "Context",
    name: "je context",
    tip: "Vertel wat er speelt: wie je bent, waar het over gaat of welk materiaal je hebt.",
    examples:
      '"Ik begin maandag aan een nieuw project." of "Gebruik de berichten van mijn team hieronder."',
    ...has(
      [
        word(
          "(?<!(?:wat|die|dat|of|hoe|zodat|als|waar\\p{L}*) )(?:ik (?:ben|was|werk|studeer|doe|volg|heb|begin|zit|sta|leid|run|geef|organiseer|plan|zoek|moet|wil(?! dat)|ga|schrijf|maak)|(?:we|wij) (?!(?:willen dat|een|geen|aan|van|in|dan|hen|hun|samen|alleen|morgen)(?![\\p{L}]))\\p{L}+n)",
        ),
        STOP,
      ],
      [word("alsof ik|(?:mijn |de )?situatie"), "[.?!;\\n]"],
      word(`op kantoor|op ${OUR} werk|op het werk|bij ${OUR} (?:werk|studie|opleiding)`),
      // "Wacht op mijn antwoord" says nothing about you.
      word(
        `${OUR} (?!(?:antwoord|reactie|vraag|vragen|prompt|taal|niveau)${END})(?:\\p{L}+e )?(?!(?:en|of|is|in|voor|met|van|die|dat|op|om)${END})(?!(?<=ons )\\p{L}+en${END})[\\p{L}-]+(?:['’]s)?`,
      ),
      word(
        "(?:(?:de|deze|dit|het|dat) )?(?<!een )(?:berichten|notitie|tekst|aantekeningen|werkinformatie|project|team|vak|opleiding|organisatie|studie)(?: hieronder)?",
      ),
      /\[plak[^\]\n]*\]?/,
      // Material behind a colon: "wie vraagt wat? Sanne: kun je …?" A list of nothing but blanks there
      // is taken by itself, so that it is seen as still to be filled in.
      /(?<=[^.?!:\n]:\s*)(?:(?:\[[^\]\n]*\][\s,;]*(?:en\s+)?)+(?=[.?!\n])(?=[^\n]*\?)|[^\s:][^\n]*\?)/,
    ),
  },
  doel: {
    label: "Doel",
    name: "wat de lezer moet doen of weten",
    tip: "Zeg waar het voor is: wat moet de lezer doen of weten?",
    examples: '"Ik wil dat mijn team weet wat er verandert." of "om te kiezen welke offerte we nemen"',
    ...has([word("ik wil dat|we willen dat|zodat|om te|waarom"), "[.?!;,\\n]"], [word("doel"), "[.?!;\\n]"],
      [word("(?:vraag|vragen) (?:ze|hem|haar|hen) (?:om|of)"), STOP],
      // What the reader has to do: "ze moeten vandaag iemand sturen".
      word("(?:ze|hij|zij|u) (?:moet|moeten)(?: \\p{L}+){0,4} (?:sturen|doen|weten|komen|bellen|reageren|beslissen|kiezen)"), [
      word("voor (?:een|de|het|mijn|ons|onze)"),
      STOP,
    ]),
  },
  lezer: {
    label: "Lezer",
    name: "je lezer",
    tip: "Zeg wie het leest, bijvoorbeeld een klant, je docent of iemand die nieuw is.",
    examples: '"voor een nieuwe collega" of "Mail aan de klant"',
    // Only the person, not the words after it: those are often the task again.
    ...has(
      // "Bedoeld voor …" and "de lezer is …" say it outright.
      word(
        `(?<=(?:bedoeld|bestemd|(?:dit|het|tekst|mail|uitleg) is) )voor (?:(?:een|de|het|alle|jouw|${OUR}) )?(?:\\p{L}+e )?(?:${PERSON}|${FAMILY})|` +
          `(?<=(?:doelgroep|lezers?)(?: is| zijn|:) )(?:(?:een|de|het|alle|jouw|${OUR}) )?(?:\\p{L}+e )?(?:${PERSON}|${FAMILY})`,
      ),
      // In "alsof je het aan mijn vader vertelt" only "aan mijn vader" is the reader.
      [word(`alsof (?:ik|je|jij)(?![^.?!;,\\n]* aan (?:(?:een|de|het|alle|jouw|${OUR}) )?(?:\\p{L}+e )?(?:${PERSON}|${FAMILY}))`), STOP],
      // Someone described with "die" runs to the end of that description, "en" included.
      [word(`${NOT_AFTER_MET}(?:(?:voor |aan |tegen )?(?:iemand|mensen)(?: [\\p{L}\\p{N}]+){0,3} die|(?:(?:voor|aan|tegen|als) (?:een|de(?! hand)|onze|mijn)|mijn(?= (?:\\p{L}+e )?(?:${PERSON}|${FAMILY}))) (?:[\\p{L}\\p{N}]+ ){1,4}die)`), CLAUSE_END],
      // "Je bent een docent" is a role, not the reader.
      word(`(?<!je bent (?:een |mijn )?)${NOT_AFTER_MET}(?:(?:voor|aan|tegen|als) )?(?:(?:een|de|mijn|ons|onze|het|alle|jouw) )?(?:\\p{L}+(?:e|jaars) )?${PERSON}`),
      // "Een tekst over mijn moeder" is about them, not for them.
      word(
        `(?<!(?:over|van|ben) )${NOT_AFTER_MET}(?:(?:voor|aan|tegen|als) (?:${OUR} |een |de |jouw )?|(?:${OUR}|jouw) )(?:\\p{L}+e )?${FAMILY}`,
      ),
      // Also company when you go on to speak of "hem" or "haar".
      word(`(?<=met )${OUR} (?:\\p{L}+e )?${FAMILY}(?=[\\s\\S]*(?<!\\p{L})(?:hem|haar)(?!\\p{L}))`),
      word(`(?<=${SHARED_WITH})(?:(?:een|de|het|alle|jouw|${OUR}) )?(?:\\p{L}+(?:e|jaars) )?(?:${PERSON}|${FAMILY})`),
      /(?<![\p{L}\p{N}])aan (?!het |tafel|de slag|de hand|\d)(?:(?:een|de|mijn|onze|alle) (?:\p{L}+(?:ële|ele|se|nde|we|ijke) )?)?\[?[\p{L}\p{N}]+/u,
      word("ik (?:heb|ben|weet|werk) (?:[\\p{L}\\p{N}]+ ){0,4}(?:nog nooit|nieuw|niks|niets|weinig (?:ervaring|kennis|verstand)|beginner|leek)(?: [\\p{L}\\p{N}]+){0,3}"),
      word("alsof"),
    ),
  },
  toon: {
    label: "Toon",
    name: "de toon",
    tip: "Zeg hoe het moet klinken: kort, vriendelijk, formeel of los.",
    examples: '"Houd het vriendelijk." of "niet te formeel"',
    ...has(
      word(
        "(?:niet te |een beetje )?(?:toon|vriendelijk\\p{L}*|(?:in)?form(?:eel|ele?r?)|zakelijk\\p{L}*|kort(?:e|er|ere|st|ste)?|los|beleefd\\p{L}*|streng\\p{L}*|eerlijk\\p{L}*|grappig\\p{L}*|enthousiast\\p{L}*|rustig\\p{L}*|warm|luchtig\\p{L}*)(?: toon)?(?: graag)?",
      ),
    ),
  },
  vorm: {
    label: "Vorm",
    name: "de vorm",
    tip: "Zeg hoe het antwoord eruit moet zien: lengte, punten, tabel of kopjes.",
    examples: '"Maximaal 10 regels, in drie kopjes.", "als tabel", "noem 3 tips" of "maak een checklist"',
    ...has(
      word(
        `(?<!\\[)(?:in |als |met )?(?:(?:maximaal|hooguit|max) )?(?:${ONE_TO_TEN})[ -]?(?:korte? )?(?:\\p{L}+ )?(?:zin(?:nen)?|punt(?:en)?|puntjes|regels?|woorden|versies?|ideeën|(?:(?:controle|check|meerkeuze|test|toets|oefen|quiz|kennis)-?)?vragen|dingen|taken|tips|titels|namen|voorbeelden|stappen|kopjes|variaties|alinea['’]?s?|bullets?)`,
      ),
      word(
        "(?:als |in )?(?:een |één )?(?:\\p{L}+e )?(?:tabel|lijst(?:je)?|actielijstje|opsomming|kopjes|stappen|checklist|overzicht|oefenvragen)|(?:één|een|1) voor (?:één|een|1)|stap voor stap|eerste versie|vaste achtergrond|(?:maximaal|hooguit)(?: \\p{N}+ \\p{L}+)?|(?:graag )?kort(?:e|er|ere|st|ste)?(?: graag)?",
      ),
    ),
  },
  voorbeeld: {
    label: "Voorbeeld",
    name: "een voorbeeld",
    tip: "Plak een voorbeeld erbij, met namen weggehaald.",
    examples: '"Hieronder staat mijn mail van vorige week." of "Zoals dit: Hoi allen, drie dingetjes."',
    ...has([word("hieronder staat|zoals (?:dit|deze|hieronder)|(?:dit is )?(?:een |mijn )?voorbeeld"), TASK_END]),
  },
  overnemen: {
    label: "Wat overnemen",
    name: "wat de assistent moet overnemen",
    tip: "Zeg wat de assistent van je voorbeeld moet overnemen: de opbouw, de toon of de vorm.",
    examples: '"Neem de opbouw en de toon over." of "Gebruik alleen dezelfde indeling."',
    ...has(word("neem [^.?!\\n]+? over"), [
      word("dezelfde|hetzelfde|in mijn stijl|alleen (?:voor )?(?:de )?(?:stijl|vorm)"),
      TASK_END,
    ], word("(?:de )?opbouw|overnemen")),
  },
  vragen: {
    label: "Eerst vragen",
    name: "de vraag om eerst vragen te stellen",
    tip: "Weet je het nog niet precies? Vraag de assistent om je eerst een paar vragen te stellen.",
    examples: '"Stel me eerst een paar vragen." of "Vraag door als je iets mist."',
    ...has(word("stel (?:me |mij )?(?:eerst )?[^.?!\\n]*?vragen"), [word("vraag (?:me|mij|door)"), STOP], word("eerst [^.?!\\n]*?vragen|vragen die je nodig hebt")),
  },
  eerlijk: {
    label: "Niet verzinnen",
    name: "de vraag om niets te verzinnen",
    tip: 'Voeg toe: "Verzin niets. Zeg het als je iets niet weet of niet zeker bent."',
    examples: '"Verzin niets." of "Zet bij twijfel: navragen."',
    ...has(
      [word("verzin (?:(?:er|zelf|dan|maar|alsjeblieft|aub|svp|echt|ook|verder) )*(?:niets|niks|geen)"), STOP],
      word("(?:niets|niks|niet|geen \\p{L}+) (?:zelf )?(?:verzinnen|gokken|raden)|gok niet|raad niet"),
      [word("zeg (?:het |er |dan )?(?:eerlijk |erbij )?(?:als|dat|wat) je [^.?!;,\\n]*?niet"), STOP],
      [word("(?:zet )?bij twijfel"), "[.?!;,\\n]"],
      word("niet zeker|navragen|eerlijk|niet (?:goed )?(?:weet|kon lezen|duidelijk)|(?:wat )?(?:ik )?zelf (?:moet )?(?:controleren|checken)"),
    ),
  },
  controleren: {
    label: "Zelf controleren",
    name: "wat je zelf moet controleren",
    tip: 'Vraag erbij: "Wat moet ik zelf controleren?"',
    examples: '"Wat moet ik zelf controleren?" of "Zeg per taak wat ik zelf moet nakijken."',
    // A question about what "ik" (or "je zelf", the assignment's own wording) has to check; "ik ga het zelf controleren" asks nothing.
    ...has(
      word(`(?:wat|welke?|waar)(?: \\p{L}+){0,3}? (?:ik|je zelf)(?: \\p{L}+){0,5}? ${VERIFY}`),
      // The question order: "wat check ik zelf?", "wat kijk ik zelf na?".
      word(
        `(?:wat|welke?|waar)(?: \\p{L}+){0,3}? (?:(?:controleer|dubbelcheck|check|verifieer) (?:ik|je) zelf|(?:kijk|loop|ga|trek) (?:ik|je) zelf(?: \\p{L}+){0,3}? na${CLAUSE_CLOSES})`,
      ),
    ),
  },
  bron: {
    label: "Terug te checken",
    name: "de vraag om de bron",
    tip: "Vraag bij elk punt de zin uit de bron, dan kun je het nakijken.",
    examples: '"Zet bij elk punt de zin uit de tekst." of "Zeg waar dat staat."',
    ...has(
      word("(?:zet |geef |noem )?(?:bij elke? \\p{L}+ )?(?:de |het )?(?:zin|regel|citaat|bron|passage) [^.?!\\n]*?(?:tekst|steunt|baseert|bron)"),
      word("waar [^.?!\\n]*?(?:staat|op baseert|vandaan \\p{L}+)|(?:met|noem) (?:de )?bron(?:nen|vermelding)?"),
    ),
  },
};

/** What each level asks for in its "Jouw beurt". */
export const RUBRICS: Record<string, PartId[]> = {
  "0.1": ["zin", "taak", "lezer"],
  "0.2": ["taak", "context", "vorm"],
  "0.3": ["taak", "context"],
  "0.4": ["taak", "context"],
  "0.5": ["taak", "context", "eerlijk"],
  "0.6": ["taak", "context", "controleren"],
  "0.7": ["zin", "context", "taak"],
  "0.8": ["context", "vorm", "eerlijk"],
  "0.9": ["taak", "vorm", "eerlijk"],
  "0.10": ["taak", "vorm"],
  "0.check": ["taak", "vorm"],
  "1.1": ["zin", "context", "vragen"],
  "1.2": ["zin", "taak"],
  "1.3": ["taak", "context", "doel"],
  "1.4": ["taak", "context", "vorm"],
  "1.5": ["taak", "lezer", "toon"],
  "1.6": ["taak", "voorbeeld", "overnemen"],
  "1.7": ["zin", "taak", "vorm"],
  "1.8": ["taak", "context", "vorm"],
  "1.9": ["taak", "vorm", "bron"],
  "1.10": ["taak", "context", "vorm", "eerlijk"],
  "1.check": ["taak", "context", "vragen"],
};
