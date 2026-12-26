# Todo

Eén lijst voor alles wat nog moet: open punten, bevindingen uit reviews en beloftes. Werk hem af tot hij leeg is.

- Beloof je iets of vindt een review iets wat je niet meteen oplost: zet het hier.
- Is een klus klaar: loop de lijst na, pak het volgende punt dat op niemand wacht, en meld in je bericht wat nog open staat.
- Een punt gaat pas weg met een uitkomst: opgelost, vervallen, of door Yonathan besloten. Zet het dan onder "Afgehandeld" met datum en uitkomst.

## Open
- [ ] Eigen check van de app (zonder AI): negen kleine missers in taak en lezer, hand10-33, 54, 55, 59, 60, 63, 66, 67 en 68, en "maken voor klant weet niet hoe" als taak. Na de nieuwe beoordelingsregels van de AI.
- [ ] Bonusrondes: tekstwolkjes en grote taart liggen over figuren en kalender (hand10-14, 18, 39, 52). Eén ontwerpklus.
- [ ] Bonusronde maandag: "zaterdagmiddag" wordt 6:00, en een uitroepteken valt weg uit je tekst op de taart (hand10-6, 51).
- [ ] De taart: het ballonnetje van Sanne ligt over de slinger en de rand van het raam (derde ronde, punt 11).
- [ ] 1.8, vraag 1: vijf antwoorden met elk vijf knoppen is veel scrollen op een telefoon. Terug naar drie, met akkoord van Yonathan.
- [ ] 1.8, vraag 1 fout: "Waarom" geeft geen reden (derde ronde, punt 8). Een nieuwe tekst heeft een ja van Yonathan nodig.
- [ ] De hele app is na de fixes in drie rondes met de hand bekeken, zonder zware punten. Nog te bekijken: Jouw beurt, de eindschermen (ook in donker), 1.9 en 1.10. Gebeurt bij de handcontrole van de goedgekeurde teksten en het dagdoel.
- [ ] Keuze van Yonathan, klein: robot half in beeld op Jouw beurt (hand7-16), vette woorden op de kaart van 0.10 (hand7-18), uitleg op laptop midden of boven (hand7-20), doelregel op het plan (hand8-2, uirev6-2), voorbeeldantwoord inklappen (hand-merge-2), woorden bij de herinnering (hand10-28), melding bij de schakelaar (hand10-47).
- [ ] Gast na 0.1 met drie herhaalvragen: nameten of de route verspringt (hand-merge-1).
- [ ] Een oude wachtwoordlink meldt zich pas na het invullen (A25): eerder controleren verbruikt de link.
- [ ] Voorbeeldantwoorden in 1.8 en 1.10 zijn ingekort, met een opmerking erbij (C8): herschrijven tot korte, hele antwoorden.
- [ ] Jouw beurt, uit de rapporten van 25 december (`ui-review/jouw-beurt/` in de gedeelde projectmap). Ronde 1: de tabel in het AI-antwoord valt op de telefoon buiten beeld (7), geen knop om opnieuw te checken tot je iets wijzigt (9), het AI-antwoord komt buiten beeld (10), smalle kolom op de laptop (11), onderdeel zonder kleur of citaat (4, 5), voorbeeldantwoord dwaalt af (6), laag 12 t/m 22. Nakijken of herladen de getypte prompt nog weggooit (8).
- [ ] Jouw beurt, latere rondes: een prompt over iets heel anders krijgt toch een vinkje bij "Taak"; "Dit past nog niet bij de opdracht" staat ook bij halve antwoorden, met een lange kop; "checklist ai" krijgt "Vorm: nog niet"; de eigen check (zonder AI) mist een slordige vraag in 0.6 ("mails, planning, notulen wat kan jij doen en wat ik"); bij "test mij" in 0.check zegt niets dat het onderwerp ontbreekt; citaat dat met een komma begint. Nakijken: via Instellingen en terug begint het level opnieuw.
- [ ] Jouw beurt, eigen regel voor "dit is een opdracht" (`clearRequest`), randgevallen: "Als het druk is, kun je weinig doen" en "begrijp je wel?" tellen nog als opdracht; "Kun je voor mij [taak]?" ook, maar daar zegt de kop al dat de lege plek ingevuld moet worden. "... een overleg kun je een agenda maken" zonder leestekens telt niet, dan geldt het oordeel van de AI.
- [ ] Jouw beurt, ronde 5: in 1.3 krijgt "De lezer moet [actie]" een vinkje bij "Je doel" (2) en telt een doel in gewone woorden soms niet (3); bij onzintekst zegt de kop "je moet een onderwerp uitleggen", terwijl de assistent dat moet doen (4); AI-tips met rechte aanhalingstekens (7).
- [ ] Jouw beurt, ronde 6: doortypen tijdens "Even kijken…" geeft feedback op de oude tekst en daarna geen checkknop (2); bij een ander onderwerp helpen de tips de verkeerde prompt verbeteren (3); een half ingevulde template krijgt in 1.4 vinkjes voor lege plekken (4); "je moet een onderwerp uitleggen" ook bij een gewone mailprompt (5); "Voeg nog toe: “Doel”." leest stroef, met een sip robotje (6).
- [ ] Jouw beurt zonder AI: de eigen regels tellen "ik moet mijn team uitleggen hoe het werkt" nog als "Taak", de AI niet meer (`PARTS.taak` in `rubric.ts`). Alleen te zien als de AI niet antwoordt of uit staat. En: de tip bij "Taak" noemt soms de vorm die er al staat (ronde 7).
- [ ] Jouw beurt, ronde 8: in het ingevulde voorbeeld van 1.4 telt "maximaal 5 punten" als "Taak" in plaats van "Vorm" (1); een citaat begint met een komma (2); half ster-restje van de robot na "Pas je prompt aan" op de telefoon (3); eindscherm: ongelijke ruimte tussen de kaarten (4); voorbeeld "Met vorm" staat op een regel (5).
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
- [ ] Toestemmingsvel en privacypagina zeggen niet hetzelfde over wie je tekst nakijkt (punt 3). Bron: docs/ui-reviews (hand-akkoord, 25 dec).
- [ ] Jouw beurt: robotje half uit beeld en de voorbeeldknop niet te zien op 390 x 664 (punt 5, ook hand7-16). Bron: docs/ui-reviews (hand-akkoord, 25 dec).
- [ ] Verschillende aanhalingstekens in vragen, uitleg en Jouw beurt: overal gekrulde dubbele (punt 6). Bron: docs/ui-reviews (hand-akkoord, 25 dec).
- [ ] Pijl terug staat niet op dezelfde plek als het kruisje, op plan, startvragen en privacy (punt 7). Bron: docs/ui-reviews (hand-akkoord, 25 dec).
- [ ] Eindscherm eerste level: "herhaling." alleen op een regel en de reeks staat er twee keer (punt 8). Bron: docs/ui-reviews (hand-akkoord, 25 dec).
- [ ] 0.1, kaart "AI is breder dan chatten": "Daar gaat deze cursus over" is onduidelijk; lestekst, wacht op akkoord van Yonathan (punt 11). Bron: docs/ui-reviews (hand-akkoord, 25 dec).
- [ ] 0.1, laatste vraag: antwoorden passen niet bij de vraag; lestekst, wacht op akkoord van Yonathan (punt 12). Bron: docs/ui-reviews (hand-akkoord, 25 dec).
- [ ] Op de telefoon staat er op /kort tussen de eerste en laatste knop lang geen knop (meelopende knop overwegen).
- [ ] /kort geeft `?via=` niet door aan de app: zonder dat meten we niet via welke link iemand op de landingspagina kwam (src/lib/share.ts).
- [ ] Kleine punten uit de review van /kort: "Liever niet" in het vel "Wat we meten" valt op 390 x 664 bijna van het scherm; startvraag 3 noemt "level 1.9"; de terugpijl staat 10px naast de kantlijn; de kleurvlakken op /kort zijn op laptop niet even hoog.
- [ ] 1.7 invulvraag: "Zo blijft het goede staan" legt de fout niet uit; lestekst, wacht op akkoord van Yonathan (punt 2). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).
- [ ] 1.10: de uitleg zegt "opnieuw lezen", het stuk zegt "niet gelezen"; lestekst, wacht op akkoord van Yonathan (punt 6). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).
- [ ] 1.10 "Welke vraag stel je eerst?": zeg dat het een vraag aan jezelf is; lestekst, wacht op akkoord van Yonathan (punt 7). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).
- [ ] 1.10: de reden noemt "de lengte" terwijl antwoord C over het aantal berichten gaat; lestekst, wacht op akkoord van Yonathan (punt 8). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).
- [ ] 1.10 bouwvraag: "het sterkste stuk" terwijl er meer stukken goed zijn; lestekst, wacht op akkoord van Yonathan (punt 9). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).
- [ ] 1.7: "Vul aan" zegt niet dat je je bericht aan de assistent maakt; lestekst, wacht op akkoord van Yonathan (punt 10). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).
- [ ] 0.8: de extra regel over het weekbericht lijkt een tweede vraag; lestekst, wacht op akkoord van Yonathan (punt 13). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).
- [ ] 1.2: de drie "Sterker"-regels lezen als één lap (punt 5). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).
- [ ] 1.7 op de telefoon: twee van de zes woorden staan achter "Meer" (punt 11). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).
- [ ] 1.5 na een fout: de tweede fout staat uit beeld (punt 12). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).
- [ ] Eindscherm 0.10: losse woorden op een regel en het vlammetje staat ver van de tekst (punt 14). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).

## Afgehandeld
- [x] `docs/known-issues.md` nagelopen op 25 december: getest wat te testen was, verouderde regels weg. Wat overblijft staat hierboven.
- [x] Beoordelingsregels van de coach en de sorteervraag in 0.10: door Yonathan goedgekeurd op 25 december. Vier regels aangepast, de drie bakken blijven.
- [x] `server_crashed`: komt sinds 25 december ook vanaf Vercel in PostHog aan.
- [x] Landingspagina voor Luktie: op 25 december de simpele versie gekozen, op /kort (besluit van Yonathan).
- [x] Algemene UI-reviewer en todo-regel in de toolkit: samengevoegd op 25 december, alleen algemene regels (besluit van Yonathan).
- [x] Acht lesteksten (0.1, 0.8, 0.10, 1.2, 1.5, 1.7, 1.10) en het dagdoel en de bonuseindes bij het account: door Yonathan goedgekeurd en op 25 december gebouwd; volgorde in 0.1 (hand7-6) daarmee opgelost. Stand per punt van de 128: `ui-review/volledig/status.md` in de gedeelde projectmap.
- [x] Derde ronde, punten 2, 4 t/m 7, 9, 10 en 12 t/m 15, en uit de codereview de aanhalingstekens in 1.1 en 1.6 en het waarom na een foute bouwvraag: opgelost op 25 december. De handcontrole staat hierboven.
- [x] De drie kolommen voor dagdoel en bonuseindes op het echte Supabase-project: door Yonathan goedgekeurd en op 25 december toegepast.
