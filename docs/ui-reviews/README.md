# Niemand zet schermen online die niet bekeken zijn

Elke wijziging die op een scherm te zien kan zijn, wordt eerst met de hand gebruikt door de agent `ui-reviewer` (`.claude/agents/ui-reviewer.md`). Dat hoeft niemand te onthouden: `node scripts/ui-review.mjs check` kijkt per bestand onder `src` of precies deze versie in de app zat die de reviewer gebruikte. De check draait op elke pull request naar `beta-preview` en `main`, en in de build van Vercel. Zonder review komt een nieuwe versie van die twee branches niet online; de vorige blijft staan. Merge dus nooit met een rode check: dan staat ook het werk van anderen stil.

## Zo gaat het
1. Je wijziging is klaar en `npm run play` is groen. Merge eerst de laatste `beta-preview` in je branch.
2. `npm run play:up`, en start dan de `ui-reviewer`. Geef mee: wat er veranderd is, `HAND_OUT` (een eigen lege map, waarin ook `rapport.md` komt) en bij AI-feedback `COACH_URL` (de deellink van de preview van je branch). Vertel niet welke fouten je vermoedt. Kent je sessie de agent nog niet, start dan een `general-purpose` agent op Opus die eerst het agentbestand leest.
3. Los in elk geval op wat **hoog** is, en laat dezelfde reviewer die schermen opnieuw bekijken tot er `Hoog open: 0` staat. De rest los je op of meld je aan wie het scherm maakt. Verander je nog iets, draai dan `npm run play:up` opnieuw en laat dat ook bekijken.
4. `node scripts/ui-review.mjs record <map>/rapport.md` en commit wat er in deze map bijkomt.

`record` weigert een rapport als er nog iets hoogs open staat, of als er niet op telefoon én laptop, licht én donker is gekeken. Dat leest het uit `actions.log`, waarin elke stap van de browser staat. Wat de check niet ziet: een verwijderd bestand, een nieuwe versie van een pakket, en twee bekeken wijzigingen die samen iets anders doen. Laat de reviewer daar zelf naar kijken.

Schrijf nooit zelf een rapport of een regel in een json-bestand: dan is er niet gekeken.

`000-start.json` bevat de versies van voor deze regel. Die staan er alleen in zodat de check ergens kan beginnen.
