# Labelmaker Desktop (proefversie)

Aparte Electron-schil rond de bestaande v2-webapp. Geen server nodig.
Op Windows: `cd desktop`, `npm install`, `npm test`, `npm start`.
Installer bouwen: `npm run dist`. De webapp wordt lokaal verpakt.
Automatische updates gebruiken openbare GitHub Releases; publiceer uitsluitend geteste releases met een hogere versie en bijbehorende latest.yml en installer.
Kies via het menu Printers de Windows-printer voor labels en A4. Na bevestiging wordt direct geprint; ontbrekende printers geven een foutmelding. A3-printerkeuze kan worden opgeslagen, maar A3-indeling en printen zijn nog niet geïmplementeerd. De knop Weergave wisselt tussen Systeem, Licht en Donker. Bestaande browserprint blijft behouden.
Test eerst één label en één A4-vel; controleer werkelijke maat, marges en oriëntatie. Printerdrivers moeten op Windows geïnstalleerd zijn.
Lokale browsergegevens worden niet automatisch overgenomen. Controleer opslag, gedeelde basis, lettertypen, printmaten en updates op Windows voordat je uitrolt.
Geen geheime gegevens, exports of commerciële fonts toevoegen. Volg CLAUDE.md.
