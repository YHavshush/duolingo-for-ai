# Todo

Eén lijst voor alles wat nog moet: open punten, bevindingen uit reviews en beloftes. Werk hem af tot hij leeg is.

- Beloof je iets of vindt een review iets wat je niet meteen oplost: zet het hier.
- Is een klus klaar: loop de lijst na, pak het volgende punt dat op niemand wacht, en meld in je bericht wat nog open staat.
- Een punt gaat pas weg met een uitkomst: opgelost, vervallen, of door Yonathan besloten. Zet het dan onder "Afgehandeld" met datum en uitkomst.

## Open
- [ ] Twaalf lesteksten (0.1, 0.8, 1.2, 1.7, 1.8, 1.10 en de ingekorte voorbeeldantwoorden, C8): voorstel oud naast nieuw staat klaar (https://claude.ai/artifact/1URU8WGLucvD3DtiqUgKyn). Wacht op Yonathan.
- [ ] Hele app nog één keer doorlopen, zodra de nieuwe beoordelingsregels van de AI in de testversie staan. Neem mee wat nog niet bekeken is: echte AI-feedback, 1.9, 1.10 en de eindschermen in donker.
- [ ] Volgende ronde, samen met de lesteksten (docs/ui-reviews, hand-lijst4, 26 dec). Middel: het antwoordpaneel zweeft op een laptop bij een korte vraag 97px boven de rand met rechte onderhoeken. Laag: punten 2 t/m 8, en de ballon van de robot die na de taart boven beeld valt.
- [ ] Blad "Wat we meten" op een laptop: onder het witte vlak steekt een donker randje van "Begin" uit (hand-lijst3, punt 14).
- [ ] Eigen check van de app (zonder AI): negen kleine missers in taak en lezer, hand10-33, 54, 55, 59, 60, 63, 66, 67 en 68, en "maken voor klant weet niet hoe" als taak. Na de nieuwe beoordelingsregels van de AI.
- [ ] Jouw beurt, uit de rapporten van 25 december (`ui-review/jouw-beurt/` in de gedeelde projectmap). Ronde 1: de tabel in het AI-antwoord valt op de telefoon buiten beeld (7), geen knop om opnieuw te checken tot je iets wijzigt (9), het AI-antwoord komt buiten beeld (10), smalle kolom op de laptop (11), onderdeel zonder kleur of citaat (4, 5), voorbeeldantwoord dwaalt af (6), laag 12 t/m 22. Nakijken of herladen de getypte prompt nog weggooit (8).
- [ ] Jouw beurt, latere rondes: een prompt over iets heel anders krijgt toch een vinkje bij "Taak"; "Dit past nog niet bij de opdracht" staat ook bij halve antwoorden, met een lange kop; "checklist ai" krijgt "Vorm: nog niet"; de eigen check (zonder AI) mist een slordige vraag in 0.6 ("mails, planning, notulen wat kan jij doen en wat ik"); bij "test mij" in 0.check zegt niets dat het onderwerp ontbreekt; citaat dat met een komma begint. Nakijken: via Instellingen en terug begint het level opnieuw.
- [ ] Jouw beurt, eigen regel voor "dit is een opdracht" (`clearRequest`), randgevallen: "Als het druk is, kun je weinig doen" en "begrijp je wel?" tellen nog als opdracht; "Kun je voor mij [taak]?" ook, maar daar zegt de kop al dat de lege plek ingevuld moet worden. "... een overleg kun je een agenda maken" zonder leestekens telt niet, dan geldt het oordeel van de AI.
- [ ] Jouw beurt, ronde 5: in 1.3 krijgt "De lezer moet [actie]" een vinkje bij "Je doel" (2) en telt een doel in gewone woorden soms niet (3); bij onzintekst zegt de kop "je moet een onderwerp uitleggen", terwijl de assistent dat moet doen (4); AI-tips met rechte aanhalingstekens (7).
- [ ] Jouw beurt, ronde 6: doortypen tijdens "Even kijken…" geeft feedback op de oude tekst en daarna geen checkknop (2); bij een ander onderwerp helpen de tips de verkeerde prompt verbeteren (3); een half ingevulde template krijgt in 1.4 vinkjes voor lege plekken (4); "je moet een onderwerp uitleggen" ook bij een gewone mailprompt (5); "Voeg nog toe: “Doel”." leest stroef, met een sip robotje (6).
- [ ] Jouw beurt zonder AI: de eigen regels tellen "ik moet mijn team uitleggen hoe het werkt" nog als "Taak", de AI niet meer (`PARTS.taak` in `rubric.ts`). Alleen te zien als de AI niet antwoordt of uit staat. En: de tip bij "Taak" noemt soms de vorm die er al staat (ronde 7).
- [ ] Jouw beurt, ronde 8: in het ingevulde voorbeeld van 1.4 telt "maximaal 5 punten" als "Taak" in plaats van "Vorm" (1); een citaat begint met een komma (2); half ster-restje van de robot na "Pas je prompt aan" op de telefoon (3); eindscherm: ongelijke ruimte tussen de kaarten (4); voorbeeld "Met vorm" staat op een regel (5).
- [ ] Jouw beurt, ronde 9: in 0.6 staat soms "Context: nog niet in je prompt" terwijl de opdracht daar niet om vraagt en de drie taken er staan (2); "Nieuwe kaart!" op de telefoon: de onderste 5 à 6px van de paarse kaart vervaagt onder de rand boven de knop (3).
- [ ] Jouw beurt, ronde 10: in 0.6 telt "in mijn werk" als context terwijl de drie taken ontbreken (1); de AI-kop bij een complete prompt is soms krom Nederlands (2), en kan in theorie nog om iets vragen (codecontrole; niet gezien in 169 echte antwoorden). Voorstel: een vaste korte kop als alles er staat. Tip praat over taken die de assistent voorstelt (3).
- [ ] Live gaan op luktie.nl, of een andere manier waarop testers binnenkomen. Wacht op Yonathan. Daarbij: uurschema voor herinneringen aanzetten en de adressen in Supabase nakijken (`docs/known-issues.md`, "E-mail").
- [ ] Bij het live gaan beslissen dat nieuwe bezoekers van luktie.nl op de landingspagina (/kort) binnenkomen in plaats van op het startscherm van de app. Wacht op Yonathan.
- [ ] Als luktie.nl draait, vóór de eerste testers: wachtwoordmail opnieuw testen met Gmail en Outlook.
- [ ] Zakelijke gegevens op de site aanvullen vóór de app openbaar is: op `/privacy` staat nog geen adres en geen btw-id (nodig zodra Yonathan btw-plichtig is) (`docs/known-issues.md`). Wacht op Yonathan.
- [ ] Geluid en trilling op een echte telefoon proberen. Wacht op Yonathan.
- [ ] De verwerkersovereenkomst met Vercel regelen vóór de lancering, of naar een andere host.
- [ ] De ongebruikte sleutel `COACH_TEST_KEY` in Vercel weghalen. Wacht op akkoord van Yonathan.
- [ ] Kopie van de app op Cloudflare bouwen en testen, en melden of die slaagt.
- [ ] GitHub-repo hernoemen naar Luktie: aan Yonathan melden als de lopende taken klaar zijn.
- [ ] PostHog: projectnaam aanpassen vóór de lancering.
- [ ] Jouw beurt: de kop van de eenvoudige feedback is vijf regels en mist een punt in het lijstje (punt 2). Bron: docs/ui-reviews (hand-akkoord, 25 dec).
- [ ] Op de telefoon staat er op /kort tussen de eerste en laatste knop lang geen knop (meelopende knop overwegen).
- [ ] 1.7 invulvraag op een heel klein scherm (360x640): bij het openen staan de woorden grotendeels achter "Meer"; na het invullen staan ze in beeld. Op 390x664 staan ze bij openen en na invullen in beeld.
- [ ] /kort: de telefoonplaatjes bij "Met voorbeelden die je kent" en "Elke dag een klein stapje" zijn ouder dan de app (terugpijl 5px naast de tekst). Geen script in de repo maakt ze; opnieuw maken. Bron: eigen controle van de gewijzigde schermen, punt 12. Ook: de gekleurde stukken bij "Je leert door te doen" raken elkaar (app: 6px ertussen), en het plan op /kort zegt 114 vragen tegen 115 in de app (kan per keuze verschillen). Bron: handcontrole lijst 2, punt 11 en twijfel 1.
- [ ] "Jouw beurt" met een lange prompt op een kleine telefoon: bovenste regel 4px onder de rand, het begin valt weg zonder teken (vervaging zoals bij "Meer") en "Laat een voorbeeld zien" valt onder het scherm. Bron: handcontrole lijst 2, punt 8.
- [ ] 1.7 nakijken: door het vinkje schuiven "aan." en de punt op; ruimte voor het vinkje vooraf vrijhouden. Bron: handcontrole lijst 2, punt 10.
- [ ] /kort: twee telefoonplaatjes zijn onderaan midden door een tekstregel afgesneden; tussen twee regels afsnijden. Bron: handcontrole lijst 2, punt 12.

## Afgehandeld
- [x] `docs/known-issues.md` nagelopen op 25 december: getest wat te testen was, verouderde regels weg. Wat overblijft staat hierboven.
- [x] Beoordelingsregels van de coach en de sorteervraag in 0.10: door Yonathan goedgekeurd op 25 december. Vier regels aangepast, de drie bakken blijven.
- [x] `server_crashed`: komt sinds 25 december ook vanaf Vercel in PostHog aan.
- [x] Landingspagina voor Luktie: op 25 december de simpele versie gekozen, op /kort (besluit van Yonathan).
- [x] Algemene UI-reviewer en todo-regel in de toolkit: samengevoegd op 25 december, alleen algemene regels (besluit van Yonathan).
- [x] Acht lesteksten (0.1, 0.8, 0.10, 1.2, 1.5, 1.7, 1.10) en het dagdoel en de bonuseindes bij het account: door Yonathan goedgekeurd en op 25 december gebouwd; volgorde in 0.1 (hand7-6) daarmee opgelost. Stand per punt van de 128: `ui-review/volledig/status.md` in de gedeelde projectmap.
- [x] Derde ronde, punten 2, 4 t/m 7, 9, 10 en 12 t/m 15, en uit de codereview de aanhalingstekens in 1.1 en 1.6 en het waarom na een foute bouwvraag: opgelost op 25 december. De handcontrole staat hierboven.
- [x] De drie kolommen voor dagdoel en bonuseindes op het echte Supabase-project: door Yonathan goedgekeurd en op 25 december toegepast.
- [x] 25 december opgelost: wachtwoordlink meldt vóór het invullen dat hij verlopen is (A25), toestemmingsvel zegt wie nakijkt, robot op Jouw beurt, terugpijl, eindschermen, ruimte in 1.2 en 1.7, score bij waar of niet waar, gekrulde aanhalingstekens, chatvenster in 0.3, bonusrondes (tijd, uitroepteken, tekstwolkjes, taart) en de punten van /kort. Gast na 0.1 nagemeten: de route verspringt niet (vervallen).
- [x] Codereview van de regel hierboven: niet alles klopte nog (rechte aanhalingstekens bij het citaatelement, herhaalmateriaal en de titel van check 0; privacylink half achter de knoppen; 1.7 woorden achter "Meer"; robot afgesneden en tekstveld onzichtbaar in de bonusrondes; gat op het eindscherm; wachtwoordlink kon de niet opgeslagen voortgang van een ander wissen). Opgelost op 26 december.
- [x] Voorgelegd aan Yonathan als "blijft zoals het is", met de acht lesteksten goedgekeurd op 25 december: uitleg op laptop in het midden (hand7-20), doelregel op het plan (hand8-2, uirev6-2), voorbeeldantwoord blijft open (hand-merge-2), woorden bij de herinnering (hand10-28).
- [x] Drie handcontroles op 26 december (hand-lijst, hand-lijst2, hand-lijst3), geen zware punten. Opgelost: welk account bij de wachtwoordlink, lage schermen bij Jouw beurt, vage notenwens, sluiten van de privacypagina, vinkjes in 0.3 en kleuren in 1.2, ruimte op het eindscherm, en punten 1 t/m 13 van de derde controle.
