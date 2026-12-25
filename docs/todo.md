# Todo

Eén lijst voor alles wat nog moet: open punten, bevindingen uit reviews en beloftes. Werk hem af tot hij leeg is.

- Beloof je iets of vindt een review iets wat je niet meteen oplost: zet het hier.
- Is een klus klaar: loop de lijst na, pak het volgende punt dat op niemand wacht, en meld in je bericht wat nog open staat.
- Een punt gaat pas weg met een uitkomst: opgelost, vervallen, of door Yonathan besloten. Zet het dan onder "Afgehandeld" met datum en uitkomst.

## Open
- [ ] De migratie `20261225200000_practice_and_found.sql` toepassen op het echte Supabase-project (vraag eerst Yonathan). Tot dan blijven dagdoel en bonuseindes op het apparaat.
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
- [ ] Live gaan op luktie.nl, of een andere manier waarop testers binnenkomen. Wacht op Yonathan. Daarbij: uurschema voor herinneringen aanzetten en de adressen in Supabase nakijken (`docs/known-issues.md`, "E-mail").
- [ ] Bij het live gaan beslissen dat nieuwe bezoekers van luktie.nl op de landingspagina (/kort) binnenkomen in plaats van op het startscherm van de app. Wacht op Yonathan.
- [ ] Als luktie.nl draait, vóór de eerste testers: wachtwoordmail opnieuw testen met Gmail en Outlook.
- [ ] Zakelijke gegevens op de site aanvullen vóór de app openbaar is (`docs/known-issues.md`).
- [ ] Alles in `docs/known-issues.md` dat nog getest of opgelost moet worden nalopen, zoals "Not verified yet", geluid en trilling op een echte telefoon, en de verwerkersovereenkomst met Vercel vóór de lancering.
- [ ] De beoordelingsregels van de coach per level en de sorteervraag met drie bakken in level 0.10 laten goedkeuren. Wacht op Yonathan.
- [ ] Kopie van de app op Cloudflare bouwen en testen, en melden of die slaagt.
- [ ] GitHub-repo hernoemen naar Luktie: aan Yonathan melden als de lopende taken klaar zijn.
- [ ] PostHog: projectnaam aanpassen vóór de lancering en de gebeurtenis `server_crashed` controleren.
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
- [x] Landingspagina voor Luktie: op 25 december de simpele versie gekozen, op /kort (besluit van Yonathan).
- [x] Algemene UI-reviewer en todo-regel in de toolkit: samengevoegd op 25 december, alleen algemene regels (besluit van Yonathan).
- [x] Acht lesteksten (0.1, 0.8, 0.10, 1.2, 1.5, 1.7, 1.10) en het dagdoel en de bonuseindes bij het account: door Yonathan goedgekeurd en op 25 december gebouwd; volgorde in 0.1 (hand7-6) daarmee opgelost. Stand per punt van de 128: `ui-review/volledig/status.md` in de gedeelde projectmap.
- [x] Derde ronde, punten 2, 4 t/m 7, 9, 10 en 12 t/m 15, en uit de codereview de aanhalingstekens in 1.1 en 1.6 en het waarom na een foute bouwvraag: opgelost op 25 december. De handcontrole staat hierboven.
