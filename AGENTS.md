# Labelmaker — gedeelde werkinstructies

Deze afspraken gelden voor Claude Code, ChatGPT/Codex en andere agents die aan Labelmaker werken. Lees ook [CLAUDE.md](CLAUDE.md) voor de architectuur, teststappen, huisstijl en harde gegevensregels. Bij een verschil geldt dit bestand voor samenwerking en publicatie.

## Rollen en samenwerking

- Claude is de hoofdontwikkelaar en bewaakt architectuur en integratie. ChatGPT/Codex doet zelfstandige verbeteringen, bugfixes, tests en onafhankelijke reviews. Wissel rollen als dat helpt; maak geen dubbel werk.
- GitHub is de gedeelde bron van waarheid: gebruik issues of draft-PR's voor taken en overdracht. Zet de taak, branch, eigenaar, wijzigingen en teststatus in de PR; werk het bestaande gesprek bij als dat relevant is.
- Kijk vóór het schrijven naar de laatste doelbranch, open PR's en lokale werktrees. Werk per onderwerp op een eigen branch (bijv. `claude/...` of `chatgpt/...`) en geïsoleerde worktree. Eén actieve schrijver per worktree. Claim geen werk dat al loopt; lees en review wel onafhankelijk.
- Bij overdracht of limiet: bewaar de branch en wijzigingen, noteer exacte worktree, commit/diff, uitgevoerde tests en open punten. De volgende agent controleert dat de schrijver is gestopt en leest de diff. Geen extra betaalde diensten, CI-minuten of API-kosten zonder akkoord.

## Branches en publicatie

- `v2`: ontwikkelbasis voor de webapp. `main`: live GitHub Pages. `feature/desktop`: afzonderlijke ontwikkelbasis voor Electron en Windows-installers.
- Maak één PR per onderwerp op de juiste doelbranch. Desktopwerk mag niet stilzwijgend de live webversie aanpassen; integreer gedeelde webcode bewust na controle van beide routes.
- Voer duidelijke opdrachten zelfstandig uit, test, commit en push de eigen branch en maak een draft-PR met resultaten; geen onnodige toestemming per stap.
- Robin beslist over samenvoegen, live publicatie, definitieve installers en releases. Niet rechtstreeks naar `main` pushen, geen automatische merge, geen release publiceren of externe CI starten zonder zijn akkoord. Een lokale testinstaller is geen publieke release.

## Klaar betekent gecontroleerd

1. Test-eerst waar mogelijk; volg de projectconventies. Draai bij wijzigingen in `v2/` de service-worker update (`node scripts/sw-bijwerken.mjs v2`) en de toepasselijke volledige websuite (`npm test`).
2. Draai bij desktopwerk ook `cd desktop && npm test`; controleer de daadwerkelijke gebruikersroute. Bij visuele wijzigingen: voeg een screenshot of preview toe.
3. Laat code onafhankelijk reviewen door de andere agent of een aparte reviewsessie. Los bevindingen op. Bij alleen documentatie volstaat controle op consistentie en scope. Noteer ontbrekende checks in plaats van ze als geslaagd te presenteren.
4. Houd per PR een korte overdracht bij: doel, exacte commit/branch, tests met resultaten, review en beperkingen. Commit en push; verifieer de PR-link. Robin beslist wanneer een PR klaar is om te integreren.
5. Voor een Windows-uitrol: test installatie op een schone pc zonder Node/npm, upgrade met behoud van gegevens, printerkeuze en herstel, een fysiek Citizen-label 76 × 56 mm met QR-scan en een A4-proef. Een verzonden printopdracht is geen bewijs van een fysieke afdruk. Meld duidelijk als alleen een build of Linux-test is uitgevoerd.

## Gegevens en ontwerp

- Labelmaker is een openbare repository. Neem geen Rentman-export, prijsinformatie, interne opmerkingen, pincodes, inloggegevens of commerciële fonts op in commits, fixtures, PR's of openbare bestanden. Gebruik synthetische testgegevens en behoud de bestaande filters voor de openbare basis.
- Een fysieke combinatie moet de gegevens van het gekozen exemplaar gebruiken. Onbekende of incomplete inhoud mag niet stilzwijgend als compleet worden voorgesteld.
- Houd de bediening simpel: sjablonen eerst, printknoppen rechtsboven, één-klik printen zonder automatische printerwissel. DSL-blauw voor de interface; moderne kistbordjes monochroom. Bestaande lokale sjablonen en printerinstellingen behouden.
- Gebruik Nederlands voor communicatie met Robin, en volg de bestaande taal en stijl van de code.
