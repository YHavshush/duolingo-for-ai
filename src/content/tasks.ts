import type { PerPersona } from "./types";

/** The one-sentence assignment on the "Jouw beurt" screen, per level. Matches lib/coach/rubric.ts. */
export const TASKS: Record<string, PerPersona<string>> = {
  "0.1": {
    kantoor: "Vraag de assistent om in 3 zinnen uit te leggen wat hij is, voor iemand die op kantoor werkt en AI nog nooit heeft gebruikt.",
    student: "Vraag de assistent om in 3 zinnen uit te leggen wat hij is, voor een student die AI nog nooit heeft gebruikt.",
  },
  "0.2": {
    kantoor: "Vertel wat voor werk je doet en vraag om 3 dingen waarmee de assistent je deze week kan helpen.",
    student: "Vertel wat je studeert en vraag om 3 dingen waarmee de assistent je deze week kan helpen.",
  },
  "0.3": {
    kantoor: "Vertel dat je nieuw bent en vraag de assistent om je te begroeten en te vragen wat voor werk je doet.",
    student: "Vertel dat je nieuw bent en vraag de assistent om je te begroeten en te vragen wat je studeert.",
  },
  "0.4": {
    kantoor: "Vraag de assistent om uit een paar berichten van collega's een lijstje te maken van wie wat vraagt en voor wanneer.",
    student: "Vraag de assistent om een lastig begrip uit je studie uit te leggen alsof je het voor het eerst hoort.",
  },
  "0.5": {
    kantoor: "Vraag de assistent wat hij over jouw organisatie en team weet, en laat hem eerlijk zeggen wat hij niet weet.",
    student: "Vraag de assistent wat hij over jouw opleiding en vakken weet, en laat hem eerlijk zeggen wat hij niet weet.",
  },
  "0.6": {
    kantoor: "Noem 3 taken uit je week en vraag per taak waarmee de assistent kan helpen en wat je zelf moet controleren.",
    student: "Noem 3 taken uit je studieweek en vraag per taak waarmee de assistent kan helpen en wat je zelf moet controleren.",
  },
  "0.7": {
    kantoor: "Vertel dat je een teamdag voor je collega's plant en vraag welke dingen mensen dan vaak vergeten.",
    student: "Vertel over een groepsproject dat je gaat doen en vraag welke dingen mensen dan vaak vergeten.",
  },
  "0.8": {
    kantoor: "Laat de assistent een korte tekst over je rol en team maken die je steeds opnieuw kunt plakken, zonder namen en zonder verzinsels.",
    student: "Laat de assistent een korte tekst over je opleiding en project maken die je steeds opnieuw kunt plakken, zonder namen en zonder verzinsels.",
  },
  "0.9": {
    kantoor: "Vraag de assistent om een foto van je notitie uit te typen, er een actielijstje van te maken en te zeggen wat hij niet goed kon lezen.",
    student: "Vraag de assistent om een foto van je notitie uit te typen, er 3 oefenvragen bij te maken en te zeggen wat hij niet goed kon lezen.",
  },
  "0.10": {
    kantoor: "Vraag om een checklist van 4 vragen die je stelt voordat je werkinformatie met een AI-assistent deelt.",
    student: "Vraag om een checklist van 4 vragen die je stelt voordat je studie- of onderzoeksgegevens met een AI-assistent deelt.",
  },
  "0.check": {
    kantoor: "Vraag de assistent om je met 5 korte vragen, één voor één, te testen of je AI slim en veilig gebruikt op je werk.",
    student: "Vraag de assistent om je met 5 korte vragen, één voor één, te testen of je AI slim en veilig gebruikt bij je studie.",
  },
  "1.1": {
    kantoor: "Vertel wat je op je werk wilt doen en vraag de assistent om je eerst 3 korte vragen te stellen.",
    student: "Vertel wat je studeert en wilt doen, en vraag de assistent om je eerst 3 korte vragen te stellen.",
  },
  "1.2": {
    kantoor: "Vraag de assistent om een tekst samen te vatten in 3 punten, met daaronder wat jij zelf moet doen.",
    student: "Vraag de assistent om van je aantekeningen 5 oefenvragen te maken en de antwoorden pas te geven als je erom vraagt.",
  },
  "1.3": {
    kantoor: "Vraag om een korte mail aan iemand, en vertel wat er speelt en wat de lezer moet doen.",
    student: "Vraag om een kort bericht aan iemand, en vertel wat er speelt en wat de lezer moet doen.",
  },
  "1.4": {
    kantoor: "Vraag de assistent om een onderwerp uit te leggen dat je aan je team gaat vertellen, en zeg hoe het antwoord eruit moet zien.",
    student: "Vraag de assistent om een onderwerp voor je toets uit te leggen, en zeg hoe het antwoord eruit moet zien.",
  },
  "1.5": {
    kantoor: "Vraag de assistent om je tekst te lezen als een klant met weinig tijd en er een vriendelijke, korte versie van te maken.",
    student: "Vraag de assistent om je tekst te lezen als een strenge maar eerlijke docent en je 3 belangrijkste vragen te stellen.",
  },
  "1.6": {
    kantoor: "Geef een eerder bericht als voorbeeld en vraag om een nieuw bericht met dezelfde opbouw en toon.",
    student: "Geef een eerdere samenvatting als voorbeeld en vraag om je nieuwe aantekeningen in dezelfde stijl samen te vatten.",
  },
  "1.7": {
    kantoor: "Vraag om 3 versies van een korte uitnodiging, elk met een andere toon.",
    student: "Vraag om 3 ideeën voor de titel van jullie verslag, elk in een andere stijl.",
  },
  "1.8": {
    kantoor: "Vraag om maximaal 3 tips die passen bij jouw situatie op het werk.",
    student: "Vraag om maximaal 3 tips die passen bij jouw situatie in je studie.",
  },
  "1.9": {
    kantoor: "Vraag om een samenvatting van een tekst in 5 punten, met bij elk punt de zin uit de tekst waarop het steunt.",
    student: "Vraag om een samenvatting van je aantekeningen in 5 zinnen, met bij elke zin de regel waarop die steunt.",
  },
  "1.10": {
    kantoor: "Vraag om een maandagoverzicht van de berichten van je team, met drie kopjes en zonder verzinsels.",
    student: "Vraag om uit je aantekeningen en groepsapp de les, je to-do's en het werk van de anderen op een rij te zetten, zonder verzinsels.",
  },
  "1.check": {
    kantoor: "Beschrijf een echte taak van deze week en vraag de assistent om je eerst de vragen te stellen die hij nodig heeft.",
    student: "Beschrijf een echte studietaak van deze week en vraag de assistent om je eerst de vragen te stellen die hij nodig heeft.",
  },
};

/**
 * Levels whose first prompt is weak on purpose: the example on "Jouw beurt" is then this one,
 * which does what the assignment asks.
 */
export const EXAMPLES: Readonly<Record<string, string>> = {
  "1.8": "Mijn situatie: [3 dingen]. Geef maximaal 3 tips die daarbij passen.",
};
