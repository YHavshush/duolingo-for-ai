# Todo

Eén lijst voor alles wat nog moet: open punten, bevindingen uit reviews en beloftes. Werk hem af tot hij leeg is.

- Beloof je iets of vindt een review iets wat je niet meteen oplost: zet het hier.
- Is een klus klaar: loop de lijst na, pak het volgende punt dat op niemand wacht, en meld in je bericht wat nog open staat.
- Een punt gaat pas weg met een uitkomst: opgelost, vervallen, of door Yonathan besloten. Zet het dan onder "Afgehandeld" met datum en uitkomst.

## Open
- [ ] Jouw beurt, uit de rapporten van 25 december (`ui-review/jouw-beurt/` in de gedeelde projectmap). Ronde 1: onderdeel zonder kleur of citaat (4, 5), voorbeeldantwoord dwaalt af (6), je leest je prompt twee keer (13), een extraatje zonder kleur (14), de kop noemt "je rol" (15), "Voorbeeld bekijken" zegt niet waarvan (16).
- [ ] Jouw beurt, latere rondes. Nakijken: via Instellingen en terug begint het level opnieuw.
- [ ] Jouw beurt, ronde 5: in 1.3 telt een doel in gewone woorden soms niet (3).
- [ ] Jouw beurt, ronde 6: bij een ander onderwerp helpen de tips bij Context en Vorm nog de verkeerde prompt verbeteren (3). En ronde 11 (9): de tip bij "Taak" herhaalt dan de opdracht die er al boven staat.
- [ ] Jouw beurt, rondes 12 t/m 15 (`ui-review/jouw-beurt/`): een aanleiding ("voor de verjaardag van mijn oma") telt als lezer (15-2); lelijke regelbreuken in koppen (15-4); kop bij 1.3 noemt "wat de lezer moet doen of weten", de opdracht "moet doen" en de lijst "Doel" (middel); "3 zinnen" staat in de kop maar niet in de lijst, en "Vraag ook nog om 3 zinnen" klinkt als drie extra zinnen; "een drietal zinnen" telt niet als 3; in 1.3 zonder AI telt "mijn collega" al als context; dubbele tip bij [actie]; meervoud bij één lege plek.
- [ ] Jouw beurt zonder AI, kleine missers van de woordregels: "ik wil het met mijn oma delen" geeft geen lezer; "ik moet een samenvatting maken" telt nog als taak; een prompt over iets anders krijgt soms alle vinkjes, met "Kijk zelf of het bij de opdracht past" (ronde 11, 6); de tip bij "Taak" noemt soms de vorm die er al staat (ronde 7).
- [ ] Jouw beurt, ronde 8: voorbeeld "Met vorm" staat op een regel (5).
- [ ] Uurschema voor herinneringen aanzetten (`20261224100100_reminder_schedule.sql`, `docs/known-issues.md`, "E-mail"). Tot dan krijgt niemand een herinnering. Wacht op Yonathan.
- [ ] Voordeur van luktie.nl (hand-voordeur en hand-voordeur2, 29 december): voettekst op een laptop valt na "Liever niet" uit elkaar (2) en de meetregel staat 5px te hoog (6); na "Liever niet" twee privacylinks en geen weg terug (3); afscheid na account verwijderen is nog het oude startscherm (4); via /aanmelden staat "Ik werk op kantoor" al gekozen (5); focusrand over de punt (7); tekst in "Wat we meten" (8); regel onder vraag 1 breekt in de link (9); /kort toont "Inloggen" als je ingelogd bent (10); meetregel plakt op telefoon aan de bedrijfsregel (11).
- [ ] Voordeur, codereview 29 december: met een zichtbare schuifbalk verspringt de pagina 7,5px als "Wat we meten" opent; "←" naar de landingspagina verliest `?via=` in een tabblad zonder geschiedenis; de landingspagina is leeg tot de JavaScript er is, dus zoekmachines zien daar geen tekst.
- [ ] Taartbonus: na aanvullen en controleren springt het scherm niet elke keer omhoog. En nagaan waarom onze controles dit misten (Yonathan, 28 december).
- [ ] Nakijken of elk scherm op één iPhone-scherm past, met de balken van Safari en lange teksten (Yonathan, 28 december).
- [ ] Bovenbalk van het routescherm rustiger: eerst mockups laten zien (Yonathan, 28 december).
- [ ] Als luktie.nl draait, vóór de eerste testers: wachtwoordmail opnieuw testen met Gmail en Outlook.
- [ ] Zakelijke gegevens op de site aanvullen vóór de app openbaar is: op `/privacy` staat nog geen adres en geen btw-id (nodig zodra Yonathan btw-plichtig is) (`docs/known-issues.md`). Wacht op Yonathan.
- [ ] Geluid en trilling op een echte telefoon proberen. Wacht op Yonathan.
- [ ] De verwerkersovereenkomst met Vercel regelen vóór de lancering, of naar een andere host.
- [ ] De ongebruikte sleutel `COACH_TEST_KEY` in Vercel weghalen. Wacht op akkoord van Yonathan.
- [ ] Kopie van de app op Cloudflare bouwen en testen, en melden of die slaagt.
- [ ] GitHub-repo hernoemen naar Luktie: aan Yonathan melden als de lopende taken klaar zijn.
- [ ] PostHog: projectnaam aanpassen vóór de lancering.
- [ ] Op de telefoon staat er op /kort tussen de eerste en laatste knop lang geen knop (meelopende knop overwegen).
- [ ] 1.7 invulvraag op een heel klein scherm (360x640): bij het openen staan de woorden grotendeels achter "Meer"; na het invullen staan ze in beeld. Op 390x664 staan ze bij openen en na invullen in beeld.
- [ ] /kort: de telefoonplaatjes bij "Met voorbeelden die je kent" en "Elke dag een klein stapje" zijn ouder dan de app (terugpijl 5px naast de tekst). Geen script in de repo maakt ze; opnieuw maken. Bron: eigen controle van de gewijzigde schermen, punt 12. Ook: de gekleurde stukken bij "Je leert door te doen" raken elkaar (app: 6px ertussen), en het plan op /kort zegt 114 vragen tegen 115 in de app (kan per keuze verschillen). Bron: handcontrole lijst 2, punt 11 en twijfel 1.
- [ ] "Jouw beurt" op 360x640 met een lange prompt: "Laat een voorbeeld zien" valt onder het scherm. Past alleen met kleinere tekst of een veld van twee regels.
- [ ] /kort: twee telefoonplaatjes zijn onderaan midden door een tekstregel afgesneden; tussen twee regels afsnijden. Bron: handcontrole lijst 2, punt 12.
- [ ] 1.10 student: de antwoorden zeggen nu "Ik ben A", maar de uitlegkaart zegt "Jij bent Lisa" en de groepsapp "Lisa, kun jij"; de uitleg over letters komt pas bij de bouwvraag (8). Lestekst, dus wacht op Yonathan. Bron: `ui-review/26dec/hand-acht.md` in de gedeelde projectmap.
- [ ] Lesteksten, wachten op Yonathan: "Waarom" na een foute bouwvraag is steeds dezelfde zin (13); 1.2 student "Doe iets van deze aantekeningen" (14); 1.7 invulvraag "af" alleen op regel 2, geen punt, woorden schuiven (15); 1.7 waar of niet waar leest stroef (16). Bron: `ui-review/26dec/hand-acht.md` in de gedeelde projectmap.
- [ ] Beoordelen en AI-antwoorden: 1.10 kantoor geeft de AI geen berichten mee (6); "Sterke prompt" terwijl de eis uit de opdracht mist (7); AI schrijft "u" (20); toestemmingstekst "daarom" klopt niet (21). Bron: `ui-review/26dec/hand-acht.md` in de gedeelde projectmap.
- [ ] Schermen: bouwvraag schuift door tekst heen (2), vervaging over de titel (3), krappe ruimte (4), tekst niet verticaal midden (10), eigen veld één regel (11), kleurbalken half in beeld (12); "Check mijn prompt" achter "Meer" (5); eindscherm verspringt na de mailvraag (9); taartbonus: ballon buiten beeld (17); woorden breken af (18); lange prompt tegen de onderrand (19). Bron: `ui-review/26dec/hand-acht.md` in de gedeelde projectmap.
- [ ] Taartbonus, feitknop die de tijd aanpast, randgevallen (codereview 26 dec, `putWhen` in `src/lib/scene/read.ts`): "15:00u" en "15.00h" worden niet goed vervangen, "1 uur van tevoren" wordt ook 10 uur, "maandagoverleg" wordt "vrijdagoverleg", een datum als 26.12 telt als tijd.
- [ ] Taartbonus: na "Kom om 15 uur" geeft de feitknop "taart om 10 uur" een vinkje, maar er komt geen "taart" in de zin, dus de robot brengt nog geen taart. Plus vier kleine punten (docs/ui-reviews, hand-taart, 26 dec; laptop donker niet bekeken).

## Afgehandeld
- [x] 29 december: Luktie staat live op luktie.nl, www stuurt door. Nieuwe bezoekers komen op de landingspagina binnen, wie al bezig is direct op de route (Yonathan wilde app en site op één adres).
- [x] Acht lesteksten (0.8, 1.2, 1.7, 1.8 en 1.10): door Yonathan goedgekeurd en op 26 december gebouwd, samen met hand-slotpunten 1 t/m 15 (docs/ui-reviews, 26 december; punt 12 was al opgelost; daarbij ook "Wat we meten" op een laptop).
- [x] 26 december gebouwd (hand-tekst 3 t/m 6, 8 en 14 t/m 20 behalve de maat in 19; Jouw beurt ronde 11 punten 4, 5 en 10): echte tabel in het AI-antwoord waar hij past, feedback blijft staan als "over je vorige versie", "Pas je prompt aan" als hoofdknop als er iets mist, tekstvak groeit mee, vijfde knop in 1.8, woorden in 1.7 in beeld, en de kleine punten. Bij 15 (bouwvraag) staat nu de eerste keuze heel in beeld, niet alle drie.
- [x] Twaalf lesteksten (0.1, 0.8, 1.2, 1.7, 1.8, 1.10 en de voorbeeldantwoorden in 1.8 en 1.10): door Yonathan goedgekeurd en op 26 december gebouwd.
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
- [x] Beoordeling bij Jouw beurt, 26 december: de app schrijft nu elke kop zelf en kort; bij een ander onderwerp geen vinkje meer bij "Taak", met de opdracht als tip; geen vinkje voor een lege plek; citaten zonder losse komma; in 0.6 tellen alleen echte taken als context; "checklist ai" krijgt "Vorm" (soms zegt de AI nog dat het niet past); kop zonder AI korter; negen kleine missers van de eigen check (hand10) en de randgevallen van `clearRequest`. Getest met 99 prompts door de echte AI.
- [x] Ronde door de hele app: vervallen op 26 december (besluit van Yonathan, wegens verbruik). De ui-reviewer bekijkt alleen gewijzigde schermen; `npm run play` speelt alle levels.
