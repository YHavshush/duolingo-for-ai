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
  | "bron";

type Part = {
  label: string;
  tip: string;
  /** What counts as this part; shown to the model coach. */
  examples: string;
  test: (prompt: string) => boolean;
  /** Every piece of text that makes `test` pass; absent when the part is about the whole text. */
  find?: (prompt: string) => string[];
};

const has = (pattern: RegExp) => ({
  test: (prompt: string) => pattern.test(prompt),
  find: (prompt: string) => Array.from(prompt.matchAll(new RegExp(pattern.source, `${pattern.flags}g`)), (m) => m[0]),
});
const words = (prompt: string) => prompt.split(/\s+/).filter(Boolean).length;

const VERBS =
  // Split verbs first, so the quote is the whole instruction ("vat … samen") and not one word.
  /\bvat\b[^.?!\n]*?\bsamen\b|\bleg\b[^.?!\n]*?\buit\b|\b(schrijf|maak|vat|vergelijk|leg|controleer|bedenk|noem|geef|zet|stel|help|herschrijf|typ|lees|kijk|zeg|neem|check|begroet|vraag|maken|schrijven|samenvatten|uitleggen|helpen)\b|\?/i;

export const PARTS: Record<PartId, Part> = {
  zin: {
    label: "Hele zinnen",
    tip: "Schrijf in hele zinnen, zoals tegen een nieuwe collega. Losse woorden laten de assistent raden.",
    examples: '"Kun je mijn collega mailen dat het overleg later begint?" of "Help me with my schedule for next week."',
    test: (p) => words(p) >= 6,
  },
  taak: {
    label: "Taak",
    tip: "Zeg wat de assistent moet doen. Begin met een doe-woord: schrijf, vat samen, vergelijk, leg uit.",
    examples: '"Maak een overzicht voor maandag." of "Which of these two quotes is better?"',
    ...has(VERBS),
  },
  context: {
    label: "Context",
    tip: "Vertel wat er speelt: wie je bent, waar het over gaat of welk materiaal je hebt.",
    examples: '"Je bent mijn assistent. Gebruik de berichten hieronder." of "Ik begin maandag aan een nieuw project."',
    ...has(
      /\b(alsof ik|of ik|op kantoor|op (mijn )?werk|ik (ben|werk|studeer|moet|wil|heb|begin|zit|schrijf)|mijn|ons|onze|situatie|project|team|vak|opleiding|organisatie|aantekeningen|tekst|berichten|notitie|werkinformatie|studie)\b|\[plak|voorbeeld:|:\s*\S+.*\?/i,
    ),
  },
  doel: {
    label: "Doel",
    tip: "Zeg waar het voor is: wat moet de lezer doen of weten?",
    examples: '"Ik wil dat mijn team weet wat er verandert." of "om te kiezen welke offerte we nemen"',
    ...has(/\b(doel|zodat|omdat|waarom|voor (een|de|het|mijn|ons|onze)|ik wil dat|om te)\b/i),
  },
  lezer: {
    label: "Lezer",
    tip: "Zeg wie het leest, bijvoorbeeld een klant, je docent of iemand die nieuw is.",
    examples: '"voor een nieuwe collega" of "Mail aan de klant"',
    ...has(
      /\b(lezer|klant(en)?|docent|collega('s|s)?|team|leidinggevende|manager|student(en)?|groep(sgenoten)?|iemand die|alsof|aan \[?\w+)\b/i,
    ),
  },
  toon: {
    label: "Toon",
    tip: "Zeg hoe het moet klinken: kort, vriendelijk, formeel of los.",
    examples: '"Houd het vriendelijk." of "niet te formeel"',
    ...has(/\b(toon|vriendelijk\w*|formeel|informeel|zakelijk\w*|kort\w*|los|beleefd\w*|streng\w*|eerlijk\w*|grappig\w*|enthousiast\w*|rustig\w*)\b/i),
  },
  vorm: {
    label: "Vorm",
    tip: "Zeg hoe het antwoord eruit moet zien: lengte, punten, tabel of kopjes.",
    examples: '"Maximaal 10 regels, in drie kopjes." of "als tabel"',
    ...has(
      /\b(\d+|één|twee|drie|vier|vijf)[ -]?(korte? )?(\w+ )?(zin(nen)?|punt(en)?|regels?|woorden|versies|ideeën|vragen|dingen|tips|kopjes|variaties)\b|\b(tabel|lijst(je)?|actielijstje|opsomming|kopjes|stappen|checklist|overzicht|maximaal|kort\w*|één voor één|eerste versie|vaste achtergrond|oefenvragen)\b/i,
    ),
  },
  voorbeeld: {
    label: "Voorbeeld",
    tip: "Plak een voorbeeld erbij, met namen weggehaald.",
    examples: '"Hieronder staat mijn mail van vorige week." of "Zoals dit: Hoi allen, drie dingetjes."',
    ...has(/\bvoorbeeld\b|\bzoals (dit|deze|hieronder)\b|\bhieronder staat\b/i),
  },
  overnemen: {
    label: "Wat overnemen",
    tip: "Zeg wat de assistent van je voorbeeld moet overnemen: de opbouw, de toon of de vorm.",
    examples: '"Neem de opbouw en de toon over." of "Gebruik alleen dezelfde indeling."',
    ...has(/\b(overnemen|neem .+ over|neem .* over|dezelfde|hetzelfde (soort)?|in mijn stijl|opbouw|alleen (voor )?(de )?(stijl|vorm))/i),
  },
  vragen: {
    label: "Eerst vragen",
    tip: "Weet je het nog niet precies? Vraag de assistent om je eerst een paar vragen te stellen.",
    examples: '"Stel me eerst een paar vragen." of "Vraag door als je iets mist."',
    ...has(/\bstel (me |mij )?(eerst )?.*vragen\b|\bvraag (me|mij)\b|\beerst .*vragen\b|\bvragen die je nodig hebt\b/i),
  },
  eerlijk: {
    label: "Niet verzinnen",
    tip: 'Voeg toe: "Verzin niets. Zeg het als je iets niet weet of niet zeker bent."',
    examples: '"Verzin niets." of "Zet bij twijfel: navragen."',
    ...has(
      /verzin niets|niet verzinnen|niet zeker|navragen|eerlijk|niet (goed )?(weet|kon lezen|duidelijk)|(wat )?(ik )?zelf (moet )?(controleren|checken)/i,
    ),
  },
  bron: {
    label: "Terug te checken",
    tip: "Vraag bij elk punt de zin uit de bron, dan kun je het nakijken.",
    examples: '"Zet bij elk punt de zin uit de tekst." of "Zeg waar dat staat."',
    ...has(/\b(zin|regel|citaat|bron|passage)\b.*\b(tekst|steunt|baseert|bron)\b|\bwaar .*(staat|op baseert)\b|\b(met|noem) (de )?bron/i),
  },
};

/** What each level asks for in its "Jouw beurt". */
export const RUBRICS: Record<string, PartId[]> = {
  "0.1": ["zin", "taak", "lezer"],
  "0.2": ["taak", "context", "vorm"],
  "0.3": ["taak", "context"],
  "0.4": ["taak", "context"],
  "0.5": ["taak", "context", "eerlijk"],
  "0.6": ["taak", "context", "eerlijk"],
  "0.7": ["zin", "context", "taak"],
  "0.8": ["context", "vorm", "eerlijk"],
  "0.9": ["taak", "vorm", "eerlijk"],
  "0.10": ["taak", "context", "vorm"],
  "0.check": ["taak", "context", "vorm"],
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
