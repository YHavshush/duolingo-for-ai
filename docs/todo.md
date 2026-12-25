# Todo

Eén lijst voor alles wat nog moet: open punten, bevindingen uit reviews en beloftes. Werk hem af tot hij leeg is.

- Beloof je iets of vindt een review iets wat je niet meteen oplost: zet het hier.
- Is een klus klaar: loop de lijst na, pak het volgende punt dat op niemand wacht, en meld in je bericht wat nog open staat.
- Een punt gaat pas weg met een uitkomst: opgelost, vervallen, of door Yonathan besloten. Zet het dan onder "Afgehandeld" met datum en uitkomst.

## Open
- [ ] UI-review, wacht op Yonathan: acht lesteksten (0.1, 0.8, 0.10, 1.2, 1.5, 1.7, 1.10) en het dagdoel en de gevonden bonuseindes bij het account bewaren (databasewijziging). Voorstel, oud naast nieuw: https://claude.ai/artifact/SvaRvU7MbaDVay5Vk7uQnG. Na een ja op de database: "op dit apparaat" weer weghalen bij het dagdoel. Stand per punt van de 128: `ui-review/volledig/status.md` in de gedeelde projectmap.
- [ ] Eigen check van de app (zonder AI): negen kleine missers in taak en lezer, hand10-33, 54, 55, 59, 60, 63, 66, 67 en 68, en "maken voor klant weet niet hoe" als taak. Na de nieuwe beoordelingsregels van de AI.
- [ ] Bonusrondes: tekstwolkjes en grote taart liggen over figuren en kalender (hand10-14, 18, 39, 52). Eén ontwerpklus.
- [ ] Bonusronde maandag: "zaterdagmiddag" wordt 6:00, en een uitroepteken valt weg uit je tekst op de taart (hand10-6, 51).
- [ ] 1.8, vraag 1: vijf antwoorden met elk vijf knoppen is veel scrollen op een telefoon. Terug naar drie, met akkoord van Yonathan.
- [ ] De hele app is na de fixes in drie rondes met de hand bekeken, zonder zware punten. Nog te bekijken: Jouw beurt, de eindschermen (ook in donker), 1.9 en 1.10. Gebeurt bij de handcontrole van de goedgekeurde teksten en het dagdoel.
- [ ] Rest van de derde ronde (`docs/ui-reviews/20261225T192722-hand-slot3.md`, punten 2 en 4 t/m 15): vraag herhalen in 0.1, eigen foute antwoord in beeld, ruimte tussen stukken in de bouwvraag, tikvlak "Meer", linkerlijn. Plus uit de codereview: in 1.1 en 1.6 houdt antwoord B zijn aanhalingstekens niet, A en C wel; na een foute bouwvraag ontbreekt het waarom.
- [ ] Keuze van Yonathan, klein: volgorde in 0.1 (hand7-6), robot half in beeld op Jouw beurt (hand7-16), vette woorden op de kaart van 0.10 (hand7-18), uitleg op laptop midden of boven (hand7-20), doelregel op het plan (hand8-2, uirev6-2), voorbeeldantwoord inklappen (hand-merge-2), woorden bij de herinnering (hand10-28), melding bij de schakelaar (hand10-47).
- [ ] Gast na 0.1 met drie herhaalvragen: nameten of de route verspringt (hand-merge-1).
- [ ] Een oude wachtwoordlink meldt zich pas na het invullen (A25): eerder controleren verbruikt de link.
- [ ] Voorbeeldantwoorden in 1.8 en 1.10 zijn ingekort, met een opmerking erbij (C8): herschrijven tot korte, hele antwoorden.
- [ ] Jouw beurt, uit `docs/ui-reviews` (hand-jouwbeurt): de tabel in het AI-antwoord valt op de telefoon buiten beeld (punt 7), herladen gooit de getypte prompt weg (8), geen knop om opnieuw te checken tot je iets wijzigt (9), het AI-antwoord komt buiten beeld (10), smalle kolom op de laptop (11), onderdeel zonder kleur of citaat (4, 5), voorbeeldantwoord dwaalt af bij een vaag onderwerp (6), en de lage punten 12 t/m 22.
- [ ] Landingspagina voor Luktie. (taak "Maak een landingspagina voor Luktie")
- [ ] Live gaan op luktie.nl, of een andere manier waarop testers binnenkomen. Wacht op Yonathan. Daarbij: uurschema voor herinneringen aanzetten en de adressen in Supabase nakijken (`docs/known-issues.md`, "E-mail").
- [ ] Als luktie.nl draait, vóór de eerste testers: wachtwoordmail opnieuw testen met Gmail en Outlook.
- [ ] Zakelijke gegevens op de site aanvullen vóór de app openbaar is: adres, telefoonnummer en btw-id (`docs/known-issues.md`).
- [ ] Geluid en trilling op een echte telefoon proberen. Wacht op Yonathan.
- [ ] De verwerkersovereenkomst met Vercel regelen vóór de lancering, of naar een andere host.
- [ ] De ongebruikte sleutel `COACH_TEST_KEY` in Vercel weghalen. Wacht op akkoord van Yonathan.
- [ ] Kopie van de app op Cloudflare bouwen en testen, en melden of die slaagt.
- [ ] GitHub-repo hernoemen naar Luktie: aan Yonathan melden als de lopende taken klaar zijn.
- [ ] PostHog: projectnaam aanpassen vóór de lancering.

## Afgehandeld
- [x] `docs/known-issues.md` nagelopen op 25 december: getest wat te testen was, verouderde regels weg. Wat overblijft staat hierboven.
- [x] Beoordelingsregels van de coach en de sorteervraag in 0.10: door Yonathan goedgekeurd op 25 december. Vier regels aangepast, de drie bakken blijven.
- [x] `server_crashed`: komt sinds 25 december ook vanaf Vercel in PostHog aan.
- [x] Algemene UI-reviewer en todo-regel in de toolkit: samengevoegd op 25 december, alleen algemene regels (besluit van Yonathan).
