# De app naspelen

`npm run play:up` bouwt de app en start hem op poort 3100, met een eigen login en database in Docker. De echte Supabase wordt niet gebruikt. `npm run play` speelt daarna de hele app na in Chromium, alleen via wat er op het scherm staat (ongeveer 2 minuten).

- `journey.play.ts`: drie leerlingen (kantoor en student, licht en donker, 360 en 390 px, alles goed en alles eerst fout) van het startscherm tot het laatste level: account maken, uitloggen, fout wachtwoord, inloggen op een ander toestel, account verwijderen.
- `days.play.ts`: de laatste vraag fout (dan eerst een andere vraag), halverwege verversen, de volgende dag, gemiste dagen, zonder internet, de bonuslevels, onbekende pagina's. Met animaties aan, op een klein scherm (360 x 600).
- `mail.play.ts`: de dagelijkse herinnering (aanbod, instellen, wie een mail krijgt, stoppen via de link) en "Wachtwoord vergeten?" met de link uit de mail op een ander toestel. De mails gaan naar een testpostbus: http://localhost:8025.
- `signout.play.ts`: uitloggen terwijl opslaan niet lukt.
- `devices.play.ts`: twee toestellen op één account: oefentijd van vandaag telt op en de gevonden bonuseindes komen samen, ook na verversen en opnieuw inloggen.
- `sheets.play.ts`: een blad sluit als je ernaast tikt, en de toetsenbordfocus gaat terug naar de rij.
- `ai.play.ts`: de feedbackkaart met antwoorden van de echte AI. Draait alleen met `COACH_URL` (deellink van een preview), bijvoorbeeld `COACH_URL=… npm run play -- ai`. Doe dit na elke wijziging aan de feedback.
- `player.ts`: de speler. Op elk scherm kijkt hij naar tekst of knoppen buiten beeld, te kleine knoppen, kapotte tekens en fouten in de console.

Elk scherm wordt bewaard in `/tmp/play/<naam>/` (of `PLAY_OUT`), met `problems.txt`. Groen betekent dat alles werkt, niet dat het er goed uitziet of dat de les klopt: **bekijk na een wijziging ook de schermen zelf**, op ware grootte en niet als verkleind overzicht. In `/tmp/play/closeups/` staan de belangrijkste onderdelen groot.

Nodig: Docker en Playwright met Chromium (beide staan al klaar in een cloudsessie van Claude). Metingen worden opgevangen en gecontroleerd, niet verstuurd. Niet getest: het echte versturen van mail, Safari en een echte iPhone en geluid. De AI-feedback van Cloudflare alleen met `COACH_URL`.

`hand.sh` is er om de app met de hand te gebruiken in een browser die open blijft; de agent `ui-reviewer` werkt ermee. Wat er bekeken moet zijn voordat een wijziging online komt: `docs/ui-reviews/README.md`.
