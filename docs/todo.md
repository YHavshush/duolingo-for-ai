# Todo

Eén lijst voor alles wat nog moet: open punten, bevindingen uit reviews en beloftes. Werk hem af tot hij leeg is.

- Beloof je iets of vindt een review iets wat je niet meteen oplost: zet het hier.
- Is een klus klaar: loop de lijst na, pak het volgende punt dat op niemand wacht, en meld in je bericht wat nog open staat.
- Een punt gaat pas weg met een uitkomst: opgelost, vervallen, of door Yonathan besloten. Zet het dan onder "Afgehandeld" met datum en uitkomst.

## Open
- [ ] Eigen check van de app (zonder AI): negen kleine missers in taak en lezer, hand10-33, 54, 55, 59, 60, 63, 66, 67 en 68, en "maken voor klant weet niet hoe" als taak. Na de nieuwe beoordelingsregels van de AI.
- [ ] 1.8, vraag 1: vijf antwoorden met elk vijf knoppen is veel scrollen op een telefoon. Terug naar drie, met akkoord van Yonathan.
- [ ] 1.8, vraag 1 fout: "Waarom" geeft geen reden (derde ronde, punt 8). Een nieuwe tekst heeft een ja van Yonathan nodig.
- [ ] De hele app is na de fixes in drie rondes met de hand bekeken, zonder zware punten. Nog te bekijken: Jouw beurt, de eindschermen (ook in donker), 1.9 en 1.10. Gebeurt bij de handcontrole van de goedgekeurde teksten en het dagdoel.
- [ ] Keuze van Yonathan, klein: vette woorden op de kaart van 0.10 (hand7-18), uitleg op laptop midden of boven (hand7-20), doelregel op het plan (hand8-2, uirev6-2), voorbeeldantwoord inklappen (hand-merge-2), woorden bij de herinnering (hand10-28), melding bij de schakelaar (hand10-47).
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
- [ ] 0.1, kaart "AI is breder dan chatten": "Daar gaat deze cursus over" is onduidelijk; lestekst, wacht op akkoord van Yonathan (punt 11). Bron: docs/ui-reviews (hand-akkoord, 25 dec).
- [ ] 0.1, laatste vraag: antwoorden passen niet bij de vraag; lestekst, wacht op akkoord van Yonathan (punt 12). Bron: docs/ui-reviews (hand-akkoord, 25 dec).
- [ ] Op de telefoon staat er op /kort tussen de eerste en laatste knop lang geen knop (meelopende knop overwegen).
- [ ] 1.7 invulvraag: "Zo blijft het goede staan" legt de fout niet uit; lestekst, wacht op akkoord van Yonathan (punt 2). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).
- [ ] 1.10: de uitleg zegt "opnieuw lezen", het stuk zegt "niet gelezen"; lestekst, wacht op akkoord van Yonathan (punt 6). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).
- [ ] 1.10 "Welke vraag stel je eerst?": zeg dat het een vraag aan jezelf is; lestekst, wacht op akkoord van Yonathan (punt 7). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).
- [ ] 1.10: de reden noemt "de lengte" terwijl antwoord C over het aantal berichten gaat; lestekst, wacht op akkoord van Yonathan (punt 8). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).
- [ ] 1.10 bouwvraag: "het sterkste stuk" terwijl er meer stukken goed zijn; lestekst, wacht op akkoord van Yonathan (punt 9). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).
- [ ] 1.7: "Vul aan" zegt niet dat je je bericht aan de assistent maakt; lestekst, wacht op akkoord van Yonathan (punt 10). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).
- [ ] 0.8: de extra regel over het weekbericht lijkt een tweede vraag; lestekst, wacht op akkoord van Yonathan (punt 13). Bron: docs/ui-reviews (hand-akkoord2, 25 dec).
- [ ] 1.7 invulvraag op een heel klein scherm (360x640): bij het openen staan de woorden grotendeels achter "Meer"; na het invullen staan ze in beeld. Op 390x664 staan ze bij openen en na invullen in beeld.
- [ ] /kort: de telefoonplaatjes bij "Met voorbeelden die je kent" en "Elke dag een klein stapje" zijn ouder dan de app (terugpijl 5px naast de tekst). Geen script in de repo maakt ze; opnieuw maken. Bron: eigen controle van de gewijzigde schermen, punt 12. Ook: de gekleurde stukken bij "Je leert door te doen" raken elkaar (app: 6px ertussen), en het plan op /kort zegt 114 vragen tegen 115 in de app (kan per keuze verschillen). Bron: handcontrole lijst 2, punt 11 en twijfel 1.
- [ ] "Jouw beurt" met een lange prompt op een kleine telefoon: bovenste regel 4px onder de rand, het begin valt weg zonder teken (vervaging zoals bij "Meer") en "Laat een voorbeeld zien" valt onder het scherm. Bron: handcontrole lijst 2, punt 8.
- [ ] 1.7 nakijken: door het vinkje schuiven "aan." en de punt op; ruimte voor het vinkje vooraf vrijhouden. Bron: handcontrole lijst 2, punt 10.
- [ ] /kort: twee telefoonplaatjes zijn onderaan midden door een tekstregel afgesneden; tussen twee regels afsnijden. Bron: handcontrole lijst 2, punt 12.

## Afgehandeld
- [x] Landingspagina voor Luktie: op 25 december de simpele versie gekozen, op /kort (besluit van Yonathan).
- [x] Algemene UI-reviewer en todo-regel in de toolkit: samengevoegd op 25 december, alleen algemene regels (besluit van Yonathan).
- [x] Acht lesteksten (0.1, 0.8, 0.10, 1.2, 1.5, 1.7, 1.10) en het dagdoel en de bonuseindes bij het account: door Yonathan goedgekeurd en op 25 december gebouwd; volgorde in 0.1 (hand7-6) daarmee opgelost. Stand per punt van de 128: `ui-review/volledig/status.md` in de gedeelde projectmap.
- [x] Derde ronde, punten 2, 4 t/m 7, 9, 10 en 12 t/m 15, en uit de codereview de aanhalingstekens in 1.1 en 1.6 en het waarom na een foute bouwvraag: opgelost op 25 december. De handcontrole staat hierboven.
- [x] De drie kolommen voor dagdoel en bonuseindes op het echte Supabase-project: door Yonathan goedgekeurd en op 25 december toegepast.
- [x] 25 december opgelost: wachtwoordlink meldt vóór het invullen dat hij verlopen is (A25), toestemmingsvel zegt wie nakijkt, robot op Jouw beurt, terugpijl, eindschermen, ruimte in 1.2 en 1.7, score bij waar of niet waar, gekrulde aanhalingstekens, chatvenster in 0.3, bonusrondes (tijd, uitroepteken, tekstwolkjes, taart) en de punten van /kort. Gast na 0.1 nagemeten: de route verspringt niet (vervallen).
- [x] Codereview van de regel hierboven: niet alles klopte nog (rechte aanhalingstekens bij het citaatelement, herhaalmateriaal en de titel van check 0; privacylink half achter de knoppen; 1.7 woorden achter "Meer"; robot afgesneden en tekstveld onzichtbaar in de bonusrondes; gat op het eindscherm; wachtwoordlink kon de niet opgeslagen voortgang van een ander wissen). Opgelost op 26 december; nog niet met de hand bekeken door de ui-reviewer.
