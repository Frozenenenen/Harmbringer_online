# Arbeitsstand (Übergabe-Notiz)

Diese Datei hält fest, woran gerade gearbeitet wird, damit eine andere Sitzung (auch ein anderes Modell) nahtlos weitermachen kann. Sie wird nach jeder Etappe aktualisiert. Erledigtes wandert ins Design-Dokument (`design/design_notes.md`) und fliegt hier raus.

Stand: 27.12.2026 · letzte veröffentlichte Version: 327 (neue Welt, erste Fassung; alle 69 Zinnfiguren eingebaut, Figurenserie abgeschlossen; Ankunft hängt von Lärm, Geruch und Größe ab: überrascht / in Aufruhr / gewarnt; Forschung mit Preis; zwei Bilder je Ort vorbereitet, erste 37 ab Nr. 483 in Arbeit; Hauptgeschichte des Lichs ist als solche gekennzeichnet: `Story.MAIN`/`Story.part`, Titelseite vor Erinnerungen, Übersicht mit Fortschritt in „Bilder der Chronik“; Kampf-Oberfläche kompakt: Leiste, Karten, Konsole; Details der Einheitenkarte erst bei Maus darüber, `.ucRow.more`, Kontrolle `tools/test/battle_ui.js`; 33 Ortsbilder rechnen neu, Lebende reagieren jetzt sichtbar: `<Nr>_ort_<name>_v4a/b` in ComfyUI, danach auswählen, nach `assets/story/`, `build_ui_art.py`; Hünenkönig Nr. 002 neu; Datendateien werden nach Inhalt gestempelt, kein graues Bild durch alte Zwischenspeicher; Zoom bleibt nach dem Kampf, Karte bis 640 statt 160, Kampf bis 220, gröberes Geländegitter ab 160 = `ZOOM_NEAR`; Grenzen in `world_data.js` `camera`; bremsender Boden im Kampf von 18 % auf 3 % der Felder, Stellschraube `SLOW_GROUND.keep` in `index.html`, Messung `tools/test/slowground.js`; Pappfiguren bleiben beim Herauszoomen sichtbar; farbiger Rand der Pappfiguren sitzt passgenau; Kamera per Maus am Rand geht auch rechts und unten; alle 69 Pappfiguren eingebaut; Figurenstile per Taste F oder Menü; Lied der Sieben Etappe 2 eingebaut: Name in fünf Bruchstücken, Fähigkeit „Der wahre Name“, zwei Enden; nächster großer Schritt wäre New Game+; alle Bilder vom 24.12. eingebaut: Lied der Sieben Nr. 417–430, Forschung und Pfade Nr. 213–218 und 431–482, Trommler und Reiter neu; „Das Lied der Sieben“ Etappe 1 eingebaut: Erbinnen, Lied am Brocken, Heidekönigin als Zeugin; Geschichte „Rache an den Hexen vom Brocken“ eingebaut, alle 223 Story-Bilder eingebaut und geprüft, 45 davon in zweiter Fassung; auf „Später überarbeiten“ steht nichts mehr; Versionsnummer zählt Commits, deshalb vor `make_version.py` vollständig klonen)


## Umzug nach Unreal (seit 30.12.2026)

Kevin nach der Probeszene (Nachtkampf auf dem Heidehof): „Ja, definitiv umziehen“. Zeit ist kein Problem, „Hauptsache es wird am Ende auch schön“.

- **Stand:** Probeszene liegt auf Kevins PC. Der Regelkern in C++ kann ganze Kämpfe: Aufstellung, Runden, Befehle und Ereignisse, Fähigkeiten, Schleichen und Alarm, Gegner-KI, Doktrinen, Lied, alle vier Epochen. 408 Schlachtfelder und 1.200 nachgespielte Kämpfe stimmen mit dem Browser überein (`bash Tests/run.sh` im neuen Repo). In Unreal selbst noch nicht übersetzt.
- **Struktur und Mehrspieler** (Kevin, 30.12., 16:37 und 16:39): früh einplanen. Festgelegt in dessen `README.md`: Regelkern in Schichten, Befehle hinein und Ereignisse heraus, Gastgeber rechnet, Besitzer je Einheit.
- **Als Nächstes:** in Unreal übersetzen, dann den Kampf dort darstellen und spielbar machen, danach die Feldzugsregeln. Aufbau und Reihenfolge: `README.md` im neuen Repo.
- **Repo:** `Frozenenenen/Harmbringer` (Kevin, 30.12., 16:45), privat, neu begonnen; der alte Unreal-Versuch ist samt Verlauf gelöscht.

## Einstieg entzerrt (02.01.2027)

Kevin (00:19/00:20): Ladezeit verwirrt, Ausbau nicht von Anfang an, Kloster-Sieg soll Wissen erklären, Heimsuchungen erst per Knopf. Eingebaut:

- **Ladepfeil:** „Angreifen“ dreht einen Pfeil (`button.busy`), dazu Hinweis „Die Toten erheben sich …“ mit drehendem Pfeil in der Mitte (`UI.loading`, in `Battle.start` bis der Kampf steht).
- **Schritt für Schritt** (`src/campaign/unlock.js`, `UNLOCK`): Pfade des Lichs nach dem 1. Kampf, Gebäude nach dem 3., Forschung nach dem ersten mittelgroßen Ort (Feld 32+). Vorher kein „Ausbau“-Knopf, gesperrte Reiter mit Schloss und Grund, keine Aufforderungen dafür. Neu Geöffnetes meldet das Kampfergebnis einmal (`c.unlocked`). Spätere Epochen, Zeitsprung: alles offen.
- **Wissen erklärt:** Jeder Sieg mit Wissen (Klöster, mythische Orte) zeigt im Ergebnis einen Kasten „Je mehr Wissen der Lich sammelt, desto mehr Arten von Untoten kann er rekrutieren“, neu Erkanntes, nächste Schwelle (`Knowledge.victoryHtml`).
- **Heimsuchungen** beim Spielstart verborgen, Knopf „Heimsuchungen: aus/an“ neben „Erwachen“ (aus = verborgen und keine gewählt).
- Test `tools/test/unlock.js` (in `all.js`).

## Bildlauf am Kartenrand (30.12.2026, 21:18)

Kevin: „Das Bild scrollen durch Maus am Rand sollte am sichtbaren Rand stattfinden. Auf der Weltkarte ist das halt links bzw. über dem UI.“ Eingebaut in `src/main.js`: `viewRect()` = Fenster ohne die Leisten am Rand (`EDGE_BARS`: Seitenleiste rechts, untere Leiste, Kampfleiste), `edgeKeys()` läuft nur über der Karte; Streifen am Bildschirmrand 10 px, an einer Leiste 22 px (`EDGE`), weil die Maus dort nicht anschlägt. Über den Leisten läuft nichts mehr (vorher nach 0,2 s). Test `tools/test/edges_scroll.js` (in `all.js`).

Dazu (21:19, Kevin: „Die UI Ränder passen hier nicht“, Bild: Tageszeit-Medaillon unten): Medaillon rund statt eckigem hellem Kasten, ohne Papierecken, mit dünnem Goldring (`#dial` in `src/theme.css`).
Nachtrag 21:35 (Kevin: Randleiste hinter „Chronik“ und Seitenleisten-Rand aus einzelnen Blöcken „sieht kacke aus“): Seitenleiste endet jetzt auf der unteren Leiste (`#sidebar { bottom: var(--bar) }`), die untere Leiste läuft über die ganze Breite (`#bottomBar { right: 0 }`); der linke Rand der Seitenleiste ist dieselbe durchgehende Leiste wie unten, nur hochkant (`--leiste-v`, `leiste_<Jahr>_v.webp` aus `python tools/build_frames.py senkrecht`).

## Lichtstimmung (30.12.2026, abends)

Kevin (18:50): „Wie viel kannst du an der Lichtstimmung ändern?“ – Stufe 1 eingebaut (`src/world/light.js`, `Light`):

- Sonne und Mond nach der Uhrzeit: Schlüsselbilder `LIGHT_KEYS` (Richtung, Farbe, Stärke von Sonne und Himmel, Dunstfarbe), dazwischen gemischt. 13 Uhr = das alte feste Tageslicht. Morgen tief aus Osten, Abend golden aus Westen, Dämmerung violett, Nacht kaltes Mondlicht aus Südosten.
- Weltkarte folgt `Campaign.hour()`, Kampf der Tageszeit der Runde (`LIGHT_BATTLE_HOURS`, Morgennebel 1,5-fach dichter). `Weather.apply/reset` rufen nur noch `Light.battle/leave`; die Farben in `TIMES` sind dafür nicht mehr in Gebrauch.
- Totes Land unter der Kamera färbt fahl-grünlich (`LIGHT_BLIGHT`).
- Licht gleitet (rund 1 s), springt nie. Die handgeschriebenen Shader (Gelände, Pflanzen, Bilder) bekommen jetzt auch Farbe und Stärke (vorher nur die Richtung, nachts war die Landschaft taghell).
- Geprüft mit echtem three.js: `HOUR=<Stunde> NUR=1 node tools/test/real.js <Ordner> welt|kampf <Ort> <Entfernung>`.
- **Stufe 2 eingebaut (19:10, „Licht und Schatten mit Fackeln“):** `src/battle/torch_light.js` (`Torches`, Werte `TORCH`). Drei Schichten: (1) Sonne und Mond werfen im Kampf echte Schatten (Schattenkasten über dem Feld, `Light.anchor`/`Light.reach`); (2) jede brennende Fackel wärmt den Boden über eine Summe im Kachel-Shader (`Torches.patchTiles`, wie gebacken, ohne Schatten); (3) die nächsten Fackeln zur Kamera werden echte Punktlichter mit Schatten-Würfel – Figuren werfen beim Vorbeilaufen Schatten. Anzahl im Grafik-Fenster „Fackellicht im Kampf“ (`GFX.v.torches`: 0/2/4/6, Voreinstellungen niedrig 0 … ultra 6). Fackeln: neben Türen, an jedem zweiten Haus ohne Tür, in Toren (höchstens 18), dazu Figuren mit Teil `FackelFlamme`. Brennen nachts und abends. Unbenutzte Punktlichter rechnen keinen Schatten (`shadow.autoUpdate`).
- **Gebacken vs. dynamisch** (Kevins Frage): echtes Backen von Lichtkarten lohnt im Browser nicht, weil jedes Kampffeld beim Start neu entsteht; der Bodenschein ist die billige „gebackene“ Schicht, Schatten gibt es nur bei den echten Punktlichtern.
- Prüfen: `HOUR=1 FACKEL=0 NUR=1 node tools/test/real.js <Ordner> kampf soltau 22` (Kamera auf Fackel 0).
- **Wachen mit Fackeln (19:32, Kevin: „Diese haben dann mehr Sichtweite und lassen die Fackel beim Eintritt in den Kampf fallen“), eingebaut:** nachts und abends tragen Posten und Streifen der Lebenden eine Fackel (`Torches.arm`, nach `Alarm.assign` und bei jedem Tageszeitwechsel; keine Geister, Maschinen, Einzigartigen, Schlafenden). Sicht `TORCH.sight` = +2 (`Weather.sightOf`), Einheitenkarte zeigt „mit Fackel“. Alarmiert (`Alarm.set`) oder tot (`Battle.kill`) lassen sie sie fallen (`Torches.drop`, `b.torchesDown`), sie brennt am Boden weiter. Bei Tagesanbruch weggesteckt. Test `tools/test/torches.js` (in `all.js`).
- **Feuer (19:54, Kevin: „Strohballen oder gewisse andere Elemente in Brand stecken“), eingebaut:** `src/battle/fire.js` (`Fire`, Werte `FIRE`), Bilder `fire_view.js` (`FireView`). Kevins Wahl: anzünden darf **jeder neben einer Flamme** (Tür-/Torfackel solange sie brennt, fallengelassene Wachfackel, ein Brand; keine Geister, nicht im Automatik-Kampf), Fähigkeit „Anzünden“ (`IGNITE`, verbraucht den Angriff, Symbol `flame`). Brennt: Heuhaufen, Holzstapel, Karren, Bienenkörbe, Fachwerkhäuser (`WOOD_FLOOR`: Kate, Haus, Langhaus, Scheune, Krug, Kornspeicher). Wirkung (alle vier gewählt): Schaden je Runde (`FIRE.hurt`, im Haus 8, daneben 3 je Kreatur, Feuer gegen Rüstung), Ausbreitung mit dem Wind (`catch` × `FIRE.wind`), danach Asche und freie Felder bzw. Haus bleibt offen (`broken`); ein Haus brennt Stück für Stück (Flammen wandern vom Zündpunkt über das Dach, wachsen, Holz verkohlt, `FireView.charable`), Bildfolge mit einer Sitzungs-Kopie von `real.js` (Haus anzünden, nach jedem `Fire.roundEnd` ein Bild); Rauch sperrt die Sicht (`Combat.lineOfSight`); Wachen im Umkreis 6 kommen nachsehen (`Alarm.lure`); Kanonenfutter neben dem Feuer flieht, alle Lebenden meiden Felder daneben (`EnemyAI`). Licht: Brände sind starke Lichtquellen in `Torches`. Test `tools/test/fire.js` (in `all.js`); Bild: `FEUER=1 HOUR=1 node tools/test/real.js <Ordner> kampf undeloh 30`.
- **Nachtrag 20:50 (Kevin: „Tu das“ + Fliehen „nur wenn sie nicht außerhalb des Schadensbereichs angreifen könnten. Wichtig ist nur, dass sie nicht im Schaden stehen bleiben“), eingebaut:** weiche Bild-Flammen statt Kegeln (`FireView.flame/flicker`, gezeichnete Flammenzunge, auch für alle Fackeln); Deckungen auf Kanten brennen (`FIRE.covers`: Flechtzaun, Fässer, Kisten, Karren, Scheiterhaufen; nicht Feldsteinmauer und Sarkophag, Art über `BattleView.coverKind`) und Palisaden (`FIRE.palisade`, danach Bresche über `f.breach`); `Fire.edge`, `Fire.pick`, Hitze-Zone je Brand (`zone`). Flucht neu: jeder Lebende in der Hitze, der von außerhalb zuschlagen kann, tut das (KI wählt nur Felder außerhalb, auch nicht das eigene), sonst flieht er heraus (`Fire.flee`). Test `fire.js` prüft auch Deckung und Palisade (Soltau) und „bleibt nicht im Feuer“.
- **Ideen danach:** Lagerfeuer, erleuchtete Fenster und Fackeln auch auf der Weltkarte, Zauberleuchten, Blitze; Leuchten (Bloom) als Schalter.

## Zuständigkeit und 3D-Figuren als Standard (30.12.2026, abends)

Kevin (30.12., 17:16): Dieser Chat ist für die Online-Version zuständig, der andere Chat für den Umbau zu Unreal.

- **Kampf:** Figurenstil „Bemalt“ (3D) ist jetzt voreingestellt statt „Pappe“. Neuer Speicherschlüssel `hb_figStyle` (statt `hb_figures`), damit eine alte Wahl „Pappe“ einmal zurückgesetzt wird. Umschalten weiter mit F oder im Grafik-Fenster.
- **Weltkarte:** Die Lich-Armee war noch ein violetter Achtflächner mit Krone; jetzt steht dort der bemalte Lich auf einem Sockel (`WorldFigure.make`), wie bei den Expeditionen. Die Expeditionen nehmen jetzt auch die bemalte Figur ihres Anführers (vorher die Baukasten-Figur). Der Achtflächner bleibt nur, bis die Figur geladen ist.
- Code in `src/battle/figures.js` (`FigureStyle`, `WorldFigure`), `src/world/world_view.js`, `src/campaign/expeditions.js`. `tools/test/all.js` grün bis auf `walls`, `ground`, `farview` (brauchen echtes three.js, in dieser Sitzung ohne Netz nicht vorhanden). Größe auf der Weltkarte von Kevin prüfen lassen.

## Bemalte Figuren, Epochen 1571 und 1671, Einheitenbuch (30.12.2026)

Kevin (Nacht auf den 30.12.): „Die Skelette sind alle gut. Die Leichenuntoten sind alle fürchterlich schlecht. Kein Mensch wirkt ansatzweise lebendig und Engel haben keine Flügel.“ „Mehr Asymmetrie bei den Untoten.“ „Wenn du nichts mehr hast, denk dir was zum UI aus oder für andere Zeitepochen (newgame+++).“

- **Figuren:** Ablauf und Regeln in `tools/figures3d/README.md` (Bemalte Figuren aus Bildern). **Alle 91 Figuren sind bemalt und im Spiel** (30.12., 09:45), auch die zwölf neuen für 1571 und 1671; die Einheitenbilder sind aus ihnen gerendert (`tools/render_portraits_painted.js`). Pappfiguren für die Neuen sind gebaut, auch der Kürassier mit Pferd. Vorschlag: Reste (Rückseite des Großmeisters mit roten Schnallen, zweite Sonne auf der Schlangenstirn) bei Gelegenheit.
- **1571 und 1671:** spielbar, Design-Dokument „New Game+“, Balance gemessen. Alle Bilder (Nr. 1979–2130) eingebaut.
- **Einheitenbuch** (U), **Heldentaten** nach der Schlacht und **Rückblick** (Chronik → „Der Zug des Lichs“, auch im Schlussfenster) sind eingebaut.
- **Oberfläche düster mit gezeichneten Rahmen** (Kevin, 30.12., 12:53): `src/theme.css`, Rahmen je Epoche; Urteil über die Umsetzung steht aus.
- **Platz auf GitHub Pages:** am 30.12. aufgeräumt (alle Story-Bilder WebP, alte Godot-Figuren aus dem Repo), rund 850 MB von 1 GB belegt.
- **Entscheidungen für Kevin:** Gefallen 1571 (Bündnis der Lebenden gegen den Lich) und 1671 (Seuchenkommission, weniger Leichen)? Soll der Lich in 1571 mit den verfolgten Hexen ein Bündnis schließen können?

## Fraktionen an Farben und Wappen erkennen (29.12.2026)

Auftrag Kevin: „Spielfarben nutzen, aber die Symbole der historisch-realen Fraktionen, soweit möglich“, Einheiten mehrerer Fraktionen anpassen, Flaggen an Gebäuden und einzeln in Orten.

- **Wappen** (`src/world/heraldry.js`, `HERALDRY`, `CHARGES`): per Code gezeichnet, keine Bilddateien. Welfen Lüneburger Löwe, Hanse Kogge auf Weiß über Rot, Askanier Bär (1471 Brandenburger Adler), Grafen Nesselblatt (Holstein, Schaumburg), Mecklenburg Stierkopf, Wettiner Meißner Löwe, Klerus Schlüssel und Krummstab, Dänemark drei Löwen, Dithmarschen Speer und Axt, Orden schwarzes Kreuz.
- **Trachten** (`src/battle/livery.js`, `LIVERY`): Bauer, Stadtwache, Armbrust, Ritter, Spießknecht, Büchsenschütze, Sachsenkrieger. Der Shader färbt Teile der Zinnfiguren; Geschütze führen eine Flagge, Pappfiguren einen Wappenschild am Fuß.
- **Flaggen:** Weltkarte `Settlements.flushFlags`, Kampffeld `BattleView.buildFlags`. Geister und Hexen hissen keine. Test `tools/test/livery.js`.

## Alle Spielfiguren neu aus Blender (seit 29.12.2026)

Auftrag Kevin: „mach mal alles nach und nach neu. Der Aufwand darf aber etwas kleiner ausfallen als für den Lich“; „mit alles meine ich Spielfiguren“. Baukasten und Anleitung: `tools/figures3d/README.md`. Jede Figur hat drei Stufen (die feinste nur lokal) und merkt sich Teile und Gelenke (für bewegliche Gliedmaßen).

- **Auftrag** (29.12., 20:36): „mach einfach weiter mit allen Figuren, bis ich stopp sage“. Kleidung darf nicht durch die Schädel stechen (Köpfe aus der Nähe prüfen).
- **Stand:** alle 79 Figuren sind neu und bewegen sich (Laufen, Angriff, Zauber, Treffer, Fallen; Tiere galoppieren, Flügel schlagen, Räder rollen).
- **Größe** (Kevin, 29.12.): `figureSize` in `src/battle/figures.js`, ×1,2, Riesen und Drache nur ×1,05.
- **Speicher:** veröffentlicht werden nur mittlere und ferne Stufe, rund 0,7 MB je Figur wie die alten.

## Kommando ×5, Einheitenpreise, Aktionsleiste (28.12.2026)

Alle Kommando-Zahlen ×5 (Limit 300), danach 11 Einheiten neu bepreist; Messung mit `tools/test/combos.js`, Ergebnis in `design/balance_bericht.md`. Aktionsleiste mit Icons im Kampf (`src/ui/action_deck.js`, `ability_icons.js`).
**Offen:** Volle Armeen mit Forschung gewinnen 93–97 % der Kämpfe. Gegner stärken oder Kommando-Zuwachs bremsen? Entscheidung bei Kevin.

## Umbau des Codes (27.12.2026)

Kevin: Umbau ja, Fehler dabei sind in Ordnung, dafür mehr Tests. **Fertig:** `index.html` (9.300 Zeilen) liegt jetzt in rund 65 Dateien unter `src/` und wird mit `tools/build_index.py` gebaut; `Battle`, `UI`, `Coop`, `Campaign` auf mehrere Dateien verteilt; Kampfende, Ortsfenster und Minimap in kleine Funktionen zerlegt; Tests `names`, `save`, `windows`, `compare`, Sammelbefehl `all.js`, `tools/publish.sh`. Alt und Neu lieferten in elf Kämpfen und allen Fenstern dasselbe.
**Als Nächstes bei Gelegenheit:** `Battle.startBattle` (139 Zeilen), `UI.updateBattle`, `UI.openRecruit`, `initInput` (139 Zeilen) zerlegen; ältere Tests auf `harness.js` umstellen; Speicherplatz auf GitHub Pages vor einer Epoche 1571 klären.

## New Game+ 1471 (27.12.2026, spielbar)

Auftrag Kevin 27.12.: neue Epoche mit veränderten und neuen Orten, neuer Forschung, Gebäuden, Pfaden und Bildern. Was eingebaut ist, steht im Design-Dokument, Kapitel „New Game+“.

- **Dateien:** `tools/eras/1471.js`, `1471_places.txt`, `1471_myths.txt`, `scenes_1471.txt`; `build_era.py` (Daten), `era_scenes.py` (Bildliste). Test `tools/test/era.js`.
- **Bilder:** Nr. 1081–1088 (Finale, Kommandeur, Artefakte), 1089–1916 (`design/data/ortsbilder_1471.json`), 1917–1978 (Einheiten, Gebäude, Forschung, Pfade, Artefakte, Wappen, `design/data/ui_1471.json`). Alle eingebaut (27.12., 22:30), rund 45 davon in zweiter Fassung. Häufige Fehler und Abhilfe: „far behind“ setzt Skelette direkt neben die Lebenden, besser „very far away … tiny … a wide empty field between“; „horn lantern“ zeichnet ein Horn; „mermaids“ sind unbekleidet; „stone table“ erzeugt Schrift.
- **Figuren:** Baukasten und Pappe und Zinn für alle zehn neuen Einheiten.
- **Motive:** `scenes_1471.txt` hat seit 27.12. nachmittags mehr Dorfszenen; die Prompts in `ortsbilder_1471.json` sind danach von Hand gemischt, also `era_scenes.py` nicht erneut darüber laufen lassen.
- **Balance:** mit Bot gemessen und korrigiert (27.12.), siehe `design/balance_bericht.md` Abschnitt 8. Stellschrauben in `tools/eras/1471.js`: `veterans`, `growth`, `hunter`.
- **Heimsuchungen und Ruhm** eingebaut (28.12., `src/campaign/glory.js`, Test `tools/test/glory.js`), keine Schwierigkeitsstufen mehr (`living`, Regeln der alten Stufe Schwer), Bewaffnung der Besatzungen nach Bedrohung (`src/campaign/arms.js`, Werte `arms`, `design/balance_bericht.md` Abschnitt 10). **Kevins Rückmeldung abwarten:** Ist es jetzt schwer genug?
- **Offen:** andere Startgräber; Schatten-Stil im offenen Kampf schwach (Bot schleicht nicht).

## Gebäude neu bauen (seit 28.12.2026)

Kevin wollte sauberere Modelle als aus TRELLIS.2. Vergleich am Stadthaus: aufräumen in Blender lohnt nicht (Fehler stecken im Modell), neu bauen gewinnt klar.

- **Fertig (28.12.2026):** sieben Stadthäuser (`tools/houses_town.py`), Stadtmauer, Mauertürme, Stadttor (`tools/houses_walls.py`), Höfe, Katen, Hallenhäuser, Scheunen, Block- und Fischerhütten (`tools/houses_farm.py`), Mühlen, Werkstätten, Speicher, Hafenkran, Brunnen (`tools/houses_craft.py`), Kapelle, Dorfkirchen, Stadtkirche, Klöster (`tools/houses_church.py`), Rathäuser und Burgen (`tools/houses_halls.py`); große Formen für Kirchen und Burgen in `tools/church_parts.py`. Bausatz `tools/house_kit.py` (Flächen, Atlas) und `tools/house_parts.py` (Wände, Fachwerk, Dächer, Rundturm, Spitzhelm, Zinnen, Spitzbogenfenster), Aufruf `tools/build_houses.py [Name …] [--glb <Ordner>]`. Alles in Metern, Fenster und Fachwerk für 1371.
- **Stadtmauer:** Modell `stadtmauer` je Seite des Mauerrings (`Settlements.wallPieces`), folgt dem Hang (`tilt` in `WorldModels.add`); aus der Ferne steht weiter der einfache Ring.
- **Natur in 3D (Kevin, 28.12., 11:47: „Die Spielwelt soll 3D gefüllt werden. Kühe, Objekte, Gebäude und auch Bäume. Cardboard ist schnell nervig“), eingebaut:** Bäume, Sträucher, Gras, Farn, Totholz (`tools/nature_kit.py`, `tools/plants.py`, Bau `tools/build_nature.py`), Karren, Heu, Zäune, Meiler, Kogge, Steine (`tools/houses_things.py`), Herden aus Einzeltieren (`HERDS`; Tiere mit `tools/slim_models.py` auf 900 Dreiecke). Bis 230 Einheiten vor der Kamera stehen Modelle (`VegetationRenderer.models3d`, `WorldSprites.swap`), dahinter Bilder **derselben** Modelle, deshalb sieht man den Wechsel nicht. Nach jeder Änderung an Modellen: `node tools/render_sprites.js <Ordner> && python tools/build_sprites.py <Ordner>`. Test `tools/test/nature.js`.
- **Wahrzeichen fertig:** 37 Bauten nach den echten Vorbildern im Zustand um 1371 (`tools/houses_minster.py`, `houses_minster2.py`, `houses_castle.py`), Paderborn und Wernigerode neu dazu, Kalkberg mit der 1371 gestürmten Burg, Kassel als schlanker Druselturm. Nur die Standbilder `w_loewe` und `w_roland` sind noch TRELLIS.
- **Sichtweite (Kevin, 28.12., 14:21), behoben:** Orte verschwanden ab Entfernung 330 (jetzt `WorldModels.reach`, wächst mit dem Zoom), Sicht im Nebel des Krieges 330 statt 165 Felder, dahinter bis 660 das nackte Land als dunkler Horizont (`FOW.far`, `FOW.horizon`; Orte dort bleiben unbekannt). Test `tools/test/farview.js`.
- **Kampffeld (Kevin, 28.12., 14:44), eingebaut:** echte Häuser, Bäume und Dinge als Hindernisse, Kleinpflanzen, Umland, Stadtmauer, Tor und Palisade als Modelle (Design-Dokument „Schlachtfeld-Bausteine“). Rückmeldung abwarten: Dichte (`SCENERY.share`), Aufklappen der Dächer. Ideen: Wachturm als erhöhter Stand, eigene Bauten für Spreewald und Wattenmeer.
- **Als Nächstes:** Bauten der Untoten (`u_*`), Felsen (`fels`, `klippe`), Deckungen im Kampf (`k_*`). Kontrolle: `NUR=1 OFF=0,-1 node tools/test/real.js <Ordner> welt lueneburg 26`, `walls.js`, `ground.js`.
- **Sockel (Kevin, 28.12., 11:48):** `footing` in `tools/house_parts.py` verlängert jede Wand auf Bodenhöhe nach unten (60 % der Größe, große Bauten 25 %), damit am Hang nichts schwebt; Steinkreis, Tiere, Zelte und Karren neigen sich mit dem Gelände (`LEANING`, `Settlements.lean`), Felsen sitzen tiefer (`SINK`). Test: `tools/test/ground.js`. Hügelgrab, Großsteingrab, Steinkreis, Hexenaltar, Ruinen und Grabsteine sind neu (`tools/houses_old.py`).
- **Figuren per Code:** Versuch in `prototypes/figuren_code/` (Skelett, Ritter, Bauer); Kevin: Spielfiguren erst mal weglassen.
- **Blender:** Kevins Blender 5.3 (Steam) ist über den Blender-Connector erreichbar (Add-on „MCP“ von Blender Lab, Port 9876, „Allow Online Access“ muss an sein). LATO.2 (Low-Poly-Netze in ComfyUI) geprüft, nicht installiert: von der Registry markiert, bringt für Gebäude nichts.

## Neue Welt (25.12.2026, erste Fassung)
- Eingebaut: 12 neue Bodentexturen, Bäume/Pflanzen/Steine/Häuser als freigestellte Bilder (`WorldSprites`, `VegetationRenderer`, `OBJECT_KINDS`, `OBJECT_RULES`), natürliche Farben, weniger Dunst, Menü „Grafik“ (`GFX`), Zinn und Pappe bleiben im Kampf bei jedem Zoom stehen.
- Kevin (25.12., 02:38): Farben und Dichte passen; Orte sollen echte 3D-Objekte sein (Pappe stört beim Drehen, bei der Flora weniger), LOD-Stufen waren zu hart. Umgesetzt: 3D-Gebäude (`WorldModels`, `Settlements.select`), jede Pflanze hat einen festen Rang und schrumpft stufenlos mit der Entfernung weg (`lodSize`, `LOD_NEAR/POWER/RADIUS`), Geländegitter gleitet in die gröbere Stufe (`morph`). Alle Gebäudearten sind 3D, dazu Steingräber, Hügelgrab, Steinkreis, Ruine und Findlinge in den Orten. 3D-Test Flora: Eiche und Steinhaufen fallen in TRELLIS.2 zusammen, Bäume bleiben Bilder (`SKIP`); Kiefer, Fichte, Buche, `stadthaus_b`, `kate_a` rechnen noch.
- Zweite Fassung (25.12., früh): Felder (Brache, Acker, Korn) auf „Trockene Erde“, Waldboden, eigene Textur fürs Tote Land, tote Bäume und Grabsteine, Kühe, Schafe, Hirsche, Koggen, Karren, Brunnen, Holzstapel, Bienenkörbe, Wegkreuze; Kampffeld mit Bodentexturen (`TileRenderer.texture`, `GROUND_EXTRA`); Zinn wächst beim Herauszoomen mit. Zweite Varianten samt Pferden, Fischerbooten und Birkengruppe sind drin. Hecke und Galgen bewusst weggelassen.
- Bilder: 32 von 33 Orten neu eingebaut (`_v4`, Lebende reagieren sichtbar; dienen zugleich als Bild für „in Aufruhr“, Tostedt für „überrascht“). Zweite Ortsbilder Nr. 483–643: alle eingebaut, ebenso Nr. 644–663 und die Symbole Nr. 221, 227, 250, 257.
- **3D-Modelle laden einzeln** (`data/models/<art>_<v>.js`, Liste `data/world_models.js`), sobald ein Ort in die Nähe kommt (`WorldModels.request/arrive`). Neu auf der Karte: Rathaus, Stadttor, Hallenhaus, Scheune, Wassermühle, Hafenkran, Salzhaus, Wachturm, Blockhaus, Fischerhütte, Kapelle, Hexenaltar. `Settlements.sprites` lässt Gebäude weg, die ineinander stünden. Kleinkram (Karren, Heu, Holz, Bienenkörbe, Wegkreuz) zerfällt in TRELLIS.2 und bleibt Bild.
- **Aufstellung der Orte** (`Settlements.layout`, Version 238): echter Grundriss je Modell (`data/world_models.js`: halbe Breite und Tiefe), nichts steckt in der Mauer oder ineinander, freie Durchfahrt am Tor, Klosterstädte mit Tor und Mauerradius 12,5. Nach neuen Modellen oder Orten `node tools/test/walls.js` laufen lassen (Soll 0 / 0, 0 Orte ohne Hauptkirche).
- **Erste Ladung eingebaut (Version 240):** 31 Wahrzeichen (`LANDMARKS`: Ort → Modell, Größe, was es ersetzt; fehlt das Modell, bleibt das normale Gebäude), Bauten der Untoten in eroberten Orten (`UNDEAD_OBJECT`, passen in den Grundriss des alten Gebäudes), Tiere und Ochsenkarren (`ANIMALS`), Felsen, Lager und Heiligenbilder, neue Häuserformen; Deckungen im Kampf sind Feldsteinmauern, Fässer, Kisten, Karren (`WorldModels.prop`, `BattleView.buildEdges`). Namen wie `hof_c_a` baut das Werkzeug als weiteres Aussehen von `hof`. Zerfallene Modelle stehen in `SKIP`; aus dem zweiten Bild (`_b`) rechnen neu: brandenburg, wernigerode, beinhaus, totenkapelle, barrikade, ruine_b2, klippe, flechtzaun. Gebaut, aber noch ohne Platz: Palisade, Katapult. Idee: `mauerturm_*` und `stadtmauer_*` statt der Kasten-Mauer (`wallRing`) und der grauen Steintürme im Kampf (`buildSolids`).
- **Bilder überarbeitet (Kevin, 26./27.12., erledigt):** 601 Story-Bilder neu mit Qwen 2.1 Turbo und dem Prompt-Ausbau von Flux 3: wenige, gezählte Menschen, Gruppen räumlich getrennt, Fackeln bei Aufruhr in der Nacht. Prompts in `design/data/bilder_neu.json`, Vorgaben und Lehren in `design/bilder_ueberarbeitung.md`.
- **WebP (Kevin, 26.12., Version 244):** neue Bilder mit `tools/add_picture.py` als WebP ablegen (Story Qualität 60: 18 % kleiner als JPG 74 bei etwas besserer Ähnlichkeit, gemessen an 10 Bildern). Alte JPG nicht umwandeln, das ließe nur den Git-Verlauf wachsen. Aus ComfyUI kommen weiter JPG.
- **Zweite 3D-Ladung (Version 243):** eingebaut sind Mauertürme (`mauerturm`, an jeder dritten Mauerecke), Wahrzeichen Brandenburg, Münster, Oldenburg, Schleswig, Stade, Verden, neue Stadthäuser und Rathaus, Speicher, Badehaus, Schmiede, Backhaus, Hallenhaus, Klippe, Flechtzaun als Deckung. Misslungen (`SKIP`): Wernigerode, Paderborn, Beinhaus, Totenkapelle, Barrikade, Stadtmauer-Stücke, `stadttor_c`, `hof_d`. **Dritte Ladung (Version 245):** Bergwerk (Goslar, Mansfeld, Eisleben, Harzburg, Iberg), Taubenturm, Götzensäule (Arkona, slawische Dörfer), Belagerungsturm in eroberten Orten, Sarkophag und Scheiterhaufen als Deckung, neue Formen für Kate, Scheune, Fischerhütte, Kloster, Dorfkirche, Ruine. Gebaut, noch ohne Platz: Palisade, Katapult, Altar, Brunnen mit Dach, Turmruine, Mantelwand. ComfyUI-Schlange ist leer (26.12., 01:55).
- **Tag und Nacht je Ort (Version 243):** alle 357 Bilder (Nr. 692–1048) und die mythischen Orte Nr. 664–691 sind eingebaut, Auswahl in `Story.variant`. **Größe beachten:** `assets/story` hat rund 540 MB, GitHub Pages erlaubt 1 GB – keine weitere Bildserie dieser Größe ohne kleinere Dateien.
- **ComfyUI-Tempo (gemessen 25.12., 2160 × 928):** neu erzeugen 72 s, neu mit Turbo-Modell und 8 Schritten 22 s, vorhandenes Bild bearbeiten 125 s, bearbeiten mit Turbo 46 s. Turbo ist gut genug, künftig damit rechnen. „lanterns“ an Mauern ergibt chinesische Tore, deshalb „Medieval Low German architecture“ in den Prompt.

## Auftrag (Kevin, 14.11.2026)

> Das Spielprinzip mit dem Anschleichen funktioniert noch fast gar nicht. Entwickle eine Lösung für ein ausgetüfteltes System und implementiere es danach. Allgemein verschiedene Spielstile, die durch verschiedene Einheiten ausgedrückt werden, sollten implementiert werden. Will man mobile Einheiten, will man lieber schwer aber untötbar sein oder auf aktive Fähigkeiten setzen? Was könnten noch interessante Spielmethoden sein: Masse statt Klasse, Klasse statt Masse? Mehr Kommandeure, ein Skillbaum für den Lich... Das Bausystem könnte auch noch eine Überarbeitung gebrauchen, sodass es übersichtlicher wird und die Forschung interessanter wird. Falls es dafür neue Einheiten und Kommandeure braucht, diese auch einfügen.

Drei Etappen, jede wird einzeln getestet, dokumentiert, mit `make_version.py` versioniert und auf `main` gepusht:

| Etappe | Inhalt | Stand |
|-|-|-|
| A | Schleichen 2.0 | **fertig, Version 137** (beschrieben im Design-Dokument, Abschnitt „Schleichen 2.0“). Rest: Lock- und Nebel-Fähigkeit, kommen mit Etappe B |
| B | Spielstile: Einheiten-Merkmale, neue Einheiten, Kommandeure mit Auren, Skillbaum des Lichs | **fertig, Version 138/139** (Design-Dokument „Spielstile“) |
| C | Hügelgrab-Fenster neu: Gebäude / Forschung mit Entweder-oder-Wahl / Pfade des Lichs | **fertig, Version 139** (Design-Dokument „Hügelgrab-Fenster“) |

## Diagnose: Warum Anschleichen nicht ging (Messung vor dem Umbau)

Startarmee (Lich, 12 Ghule, 8 Skelette) gegen 40 Orte, Zustand direkt nach Kampfbeginn:

| Zeit | Wachgruppen | ahnungslos | misstrauisch | alarmiert | Orte ganz unbemerkt | Abstand Armee–Wache |
|-|-|-|-|-|-|-|
| Tag (12 Uhr) | 153 | 90 | 26 | 37 | 17 von 40 | 3,9 Felder |
| Nacht (0 Uhr) | 153 | 116 | 37 | 0 | 31 von 40 | 3,9 Felder |

Ursachen:

1. Auf 16×16-Feldern (156 von 193 Orten) startete die Armee 6 Felder vom Zentrum, Wachen standen bis 4 Felder davon – also sofort in Sichtweite. Alle Wachen schauten zur Armee.
2. Entdeckung war ein Schalter (gesehen = alarmiert). Die Einheitenwerte `noise` und `scent` wurden gar nicht benutzt.
3. Der Alarm breitete sich von selbst aus (4 Felder pro Runde, Glocke sofort), nach 3 Runden wurden alle „unruhig“ – langsames Schleichen wurde bestraft.
4. Misstrauische liefen schnurstracks zur nächsten Untoten-Einheit.
5. Der Spieler hatte keine Mittel: keine leise Gangart, keine Wahl der Seite, keine Ablenkung, keine Belohnung.

## Etappe A – Schleichen 2.0 (fertig)

Regeln stehen im Design-Dokument (`design/design_notes.md`, „Schleichen 2.0“). Für die Weiterarbeit wichtig:

- Code: `STEALTH`, `Stealth` (Wahrnehmung: `exposure`, `preview`, `sightRange`, `loudness`, `smellRange`), `Alarm` (`assign`, `raise`, `check`, `look`, `noise`, `crash`, `shout`, `runToBell`, `investigate`, `goHome`, `patrol`, `roundEnd`, `timeChanged`), `APPROACH` + `Battlefield.core`, `Battle.deploy`, `UI.attackPlan`, `Battle.start(node, exp, plan)`.
- Wachen-Felder: `aw`, `alert`, `role`, `asleep`, `home`, `homeFacing`, `away`, `lookAt`, `route`, `routeAt`, `shouted`, `stim`, `found`. Kampf-Felder: `b.fx` (= `Campaign.effects()` beim Kampfstart), `b.bodies`, `b.fog`, `b.shouts`, `b.bell`, `b.bellRunner`, `b.threatAdded`, `b.silent`.
- Schon vorbereitet, aber noch ohne Inhalt: `b.fog` (Felder im Nebel → Sicht 1), leise Fähigkeiten in `castAbility` (Effekte `LURE`, `FOG`, `HEAL`), `TRAITS.assassin` in `Battle.surpriseMul`, Schleich-Boni aus `b.fx`: `noise`, `scentPct`, `sneakMove`, `surprisePct`, `sightCut`.
- Gemessen mit `tools/test/sneak.js` (einfacher Bot, 10 Dörfer, Startarmee): am Tag lautlose Siege Schleichen 3 / Stürmen 1, Verluste 0,3 / 1,2; nachts beide 2 (Dörfer sind für 12 Ghule zu schwach, um Stürmen zu bestrafen). Größere Orte schafft der Bot nicht lautlos – das soll Können und passende Einheiten brauchen (Etappe B).

## Etappe B – Spielstile (Regeln fertig)

Beschrieben im Design-Dokument, Abschnitt „Spielstile: Merkmale, neue Einheiten, Auren“. Für die Weiterarbeit:

- Daten: `tools/gen_data.py` (Zeilen unter „Spielstile (14.11.2026)“, `GAME_UNITS`-Extras `traits`, `aura`, `commander`; Fähigkeiten `LichGraveWhisper`, `DeathLightLure`, `HexerGraveFog`, `HexerMarrowBolt`; Effekte `Lure`, `Fog`), `tools/campaign_data.py` (Produktion), `data/world_data.js` (`baseBuildings.produces`, `unitGroups`, **`skills`**).
- Figuren: `tools/build_units.py` (Block „playstyle units“), Bilder-Prompts in `design/ui_bilder.md` Abschnitt 0.
- Code in `index.html`: `TRAITS`, `TRAIT_INFO`, `AURAS`, `hasTrait`, `isFodder`, `isElite`, `traitHtml`; `Abilities.damageMul` (Schwarm, Sturmangriff, Trommler, Schildwache, Nebel), `Abilities.drummed`, `moveOf`, `Abilities.fog`, `Alarm.lure`, `Battle.applyAuras`, `Battle.applyArmyEffects` (liest `b.fx`), `Skills` (Punkte, `blocker`, `learn`), `Campaign.effects()` zählt gelernte Skills mit.
- Neue Effekt-Schlüssel in `b.fx`: `noise`, `scentPct`, `sneakMove`, `surprisePct`, `sightCut`, `fodderDamagePct`, `fodderHpPct`, `eliteHpPct`, `eliteDamagePct`, `eliteShield`, `move`, `energy`, `energyRegen`, `abilityPct`, `cooldown`, `chargePct`, `damageTakenPct`, `regenPct`, `leaderGuard`.
- Test: `scratchpad/t/style.js` (nur in der Sitzung) prüft Merkmale, Auren, Locken, Nebel, Skills in einem echten Kampf – alles grün.

Balance der neuen Einheiten ist geschätzt, nicht simuliert.

## Etappe C – Hügelgrab-Fenster (fertig)

Beschrieben im Design-Dokument, Abschnitt „Hügelgrab-Fenster: Gebäude, Forschung, Pfade des Lichs“. Code: `Base.open(tab)`, `Base.buildHtml/researchHtml/lichHtml/chips`, `Upgrades` (jetzt Forschung: `rival`, `days`, `buy` startet, `day` schließt ab, `count`), `UI.buildBadge`, Daten `researchSlots` + `upgrades` (26 Antworten in 13 Fragen) in `data/world_data.js`.

## Nachträge vom 15.11. (fertig, Version 140)

Beschrieben im Design-Dokument, Abschnitt „Aufforderungen, Spielstil-Filter, Ton, Balance“.

- **Windlesen ist freischaltbar** (Kevins Wunsch): `UI.attack(node, exp)` öffnet den Angriffsplan nur mit dem Effekt `attackPlan` (Skill `sh1` „Windlesen“ oder Forschung `windLore` „Windkunde“); sonst direkter Angriff aus der Marschrichtung, Wind im Kampf nicht angezeigt.
- **Aufforderungen** (Kevins Wunsch, wie Civilization): `UI.todoList`, `UI.todo`, Element `#todoBar`.
- **Ton:** `Sfx` neu aufgebaut (`setup`, `makeLoop`, `ambience`, `gusts`, `step`, `bell`, `horn`, `fanfare`, `drum`, `setVolume`). Gemessen mit einem Offline-Audiokontext, **nicht gehört** – Kevins Ohr entscheidet; Stellschrauben in `SFX` und in den Zahlen von `Sfx.gusts`.
- **Spielstil-Filter** beim Rekrutieren (`STYLES` in `UI.openRecruit`).
- **Balance:** `tools/balance_styles.py`; vier neue Einheiten abgeschwächt.

## Nebel des Krieges (fertig, Version 141)

Beschrieben im Design-Dokument, Abschnitt „Nebel des Krieges auf der Weltkarte“. Code: `FOW`, `Fow` (`sources`, `note`, `stamp`, `refresh`, `explored`, `visible`, `patch`), Geländeshader (`wTex`, `fowOn`), `Campaign.isRevealed` (= erkundet), `Campaign.inSight`/`revealedAt` (= in Sicht), `WorldView.refresh` (`nv.known`), Minimap-Overlay, `c.explored` im Spielstand, Debug-Schalter `c.debugNoFog`. Test in der Sitzung: `fow.js` (Reise deckt auf, Erinnerung, Speichern, Kosten: 23 ms je Neuberechnung im Spätspiel).

Noch nicht gemacht: Expeditionen decken unterwegs nur an ihren Orten auf (nicht entlang des Wegs); kein eigener Späher-Befehl; Tooltips/Listen außerhalb der Karte (z. B. Pantheon-Mitglieder) nennen auch unbekannte Orte beim Namen.

## Doktrinen der Fraktionen (fertig, Version 142)

Beschrieben im Design-Dokument, Abschnitt „Doktrinen: Identität der Fraktionen“ (Tabelle aller 12). Daten `factions[*].doctrine`, Code `Doctrine`. Test in der Sitzung: `doct.js` (je Fraktion ein Kampf: Besatzung, Werte, Wache, Hinterhalt).

Nicht gemacht / offen: Zahlen sind gesetzt, nicht ausbalanciert (Welfen-Städte mit 1,5-fach Rittern und Sturmangriff dürften spürbar härter sein; Hanse-Städte sind nachts kaum noch zu beschleichen – so gewollt, aber ungeprüft im Spiel). Beschworene Gegner bekommen die Doktrin nicht. Begegnungen unterwegs haben die Doktrin ihrer Fraktion, Wachen-Regeln greifen dort nicht (alle alarmiert). Die Prompts „Bauplatz frei“ stehen jetzt unten links (überdeckten rechts die Ortsinfo).

## Balance-Test und Schwierigkeitsstufen (fertig, Version 155)

Kevins Auftrag vom 16./17.11.: Balance testen (auch je Spielstil), drei Schwierigkeitsstufen. Ergebnisse, Korrekturen und offene Punkte stehen in **`design/balance_bericht.md`**. Kurz:

- Korrigiert: Gegner-KI jagt keinen unverwundbaren Lich mehr, fünf Doktrinen entschärft, neue Stärke-Schätzung für die Gefahrenfarbe (`Campaign.unitStrength/ownStrength/foeStrength`), Fehler „Lich verschwindet nach Rückzug“ behoben, Schwer +20 % LP / +15 % Schaden.
- Stufen im offenen Kampf: Siege Leicht 98 %, Mittel 92 %, Schwer 80 %.
- Offen: Hexerei womöglich zu stark; Schleichen bringt dem Test-Bot keinen Vorteil (Kevin selbst testen lassen); Leichen sind überall der Engpass; Kampagnen auf Schwer mit neuen Werten nicht nachgemessen.
- Werkzeuge: `tools/test/matrix.js`, `campaign.js`, `sneak.js` (Aufrufe in den Dateiköpfen).

## Story-Bilder (fertig, Version 156)

Kevin (18.11.): Spielintro und Story als große Bilder mit Erzähltext; Wahrzeichen (Hamburger Hafen), Belagerung, Klerus mit Engel gegen Zombie. Dazu: Bildkomposition muss stimmen (Standpunkt/Blickwinkel). Eingebaut: 16 Szenen, 19 Bilder (Design-Dokument „Story-Bilder“), Prompts in `design/ui_bilder.md` Abschnitt 0 (18.11.). **Alle 19 Bilder eingebaut (18.11., Version 170)** unter `assets/story/` (2208 × 960, JPG Qualität 84). Kleinigkeiten: `lueneburg_saline` hat unten einen leeren braunen Streifen, `erste_ernte` zeigt unten links den Papierrand – beides im Textbereich. Für weitere Bilder gilt: Claude legt sie unter `assets/story/` ab (21:9 JPG im Kinoformat, auf ~2520 px Breite verkleinern; Anzeige mit schwarzen Balken). Seitenverhältnisse stehen nie im Prompt, nur in der Überschrift – Kevin stellt sie im Bildprogramm ein (18.11.). Test in der Sitzung: `story.js` (Intro, Wahrzeichen vor Kampf, einmalig, Galerie). Kevins „Nephilim“: im Spiel gibt es Ophan, Cherub und Seraph – das Bild zeigt einen Seraph.

## Koop: Beitritt nur mit Zustimmung, Prüfsummen (Version 161)

Kevin (18.11.): Bestätigung ja (mit Namen), längere Raumcodes nein, Plausibilitätsprüfung der Gast-Ergebnisse nein („Man spielt nur, mit wem man spielen will“), Prüfsummen ja.

- **Beitritt:** Jeder Spieler gibt sich im Koop-Fenster einen Namen (`harmbringer_playerName`). Der Gast schickt ihn mit `hello`; beim Gastgeber erscheint `#coopAsk` („X möchte beitreten – Zulassen/Ablehnen“). Bis zur Zustimmung erreicht nichts vom Neuen das Spiel (`Coop.receive(m, link)`: fremde Verbindungen dürfen nur anklopfen). Zugelassene bekommen ein Token (`c.coopGuest = {name, token}`, beim Gast `harmbringer_coopToken_<Code>`) und kommen nach Abbruch ohne neue Frage zurück. Ein verbundener Gast wird nur nach Zustimmung ersetzt. Lokaler Testmodus (zwei Fenster) fragt nicht. Namen erscheinen im Chat und in den Meldungen. Test: `coopask.js` in der Sitzung.
- **Prüfsummen:** PeerJS (`integrity`, sha256) und Three.js (Importmap `"integrity"`, sha384 für three.module.js, CSS2DRenderer, GLTFLoader, BufferGeometryUtils). Werte am 18.11. gegen die Dateiliste von jsDelivr geprüft (sha256 identisch mit Git-Tag r160). Neue Three-Version = neue Prüfsummen, sonst startet das Spiel nicht. Die Test-Werkzeuge in `tools/test/` entfernen den Block (sie liefern Attrappen statt three.js).
- Google Fonts (CSS) lässt sich nicht per Prüfsumme sichern (Inhalt je Browser verschieden); CSS führt keinen Code aus.

## Anführer schwächer, stehen wieder auf (18.11.2026, Version 173)

Kevin: „Mach den Lich und Kommandeure wieder schwächer. Wenn aber mindestens eine Einheit überlebt, steht er am Ende des Kampfes wieder auf. Alle Kommandeure und der Lich sollten dann aber gewisse Buffs bringen.“

- Schwächer: `lichArmyBonus` (3/0,25/1 je Kommando-Punkt, 2/0,25/0,5 je Eroberung), `COMMANDER_BONUS` ×3 / +2 / +10, `LEADER_GUARD` 0,15.
- Wieder aufstehen: `Battle.leaderDown(u)` merkt gefallene Anführer (`b.fallenLeaders`, Regel `risesAgain`: Lich, Rang COMMANDER oder UNIQUE), `Battle.risen()` / `risenText()` beim Sieg, Rückzug, Abzug; halbe LP. Kein Automatik-Kampf mehr nach dem Tod des Lichs (`b.auto` bleibt aus), Rückzug am nächsten eigenen Zug. Die Verwaisten (`Stranded`) entstehen dadurch nicht mehr, der Code bleibt für alte Spielstände.
- Buffs: neue Auren `DOMINION` (Lich, +10 % Schaden aller Untoten) und `DRILL` (Todesritter, Krieger und Maschinen +15 %), wirken über `auraDamagePct`/`auraEliteDamagePct` in `Abilities.damageMul`; fällt der Träger, zieht `leaderDown` die Aura aus `b.fx` ab.
- Test in der Sitzung: `rise.js` (Sieg, Rückzug, Niederlage, Aura erlischt).
- **Nicht nachgemessen:** Balance-Matrix und Kampagnen mit den neuen Werten.

## UI-Bilder eingebaut (13.12.)

Aus Kevins ComfyUI-Ordner `ComfyClaude` die frühen UI-Entwürfe (9.11.) als JPG unter `assets/ui/{icons,banner,portraits,wappen,pantheon,gebaeude,artefakte,einheiten}/` (151 Bilder, Liste in `design/ui_bilder.md` „Erledigt“). Eingebaut über `Art` in `index.html` (Liste der vorhandenen Bilder: `data/ui_art.js` aus `tools/build_ui_art.py`, das Werkzeug macht auch das Papier der Strichzeichnungen weiß, damit „Multiplizieren“ sauber wirkt). Fehlt ein Bild, bleibt das alte Aussehen.

- Einheitenbilder (Zeichnungen 3:4, im Quadrat auf den Kopf beschnitten): Rekrutieren, Armee, Einheitenkarte, Initiativeleiste, Erzähler, Verluste. Menü-Schalter „Einheitenbilder: Zeichnung / 3D-Figur“ (`harmbringer_drawnUnits`). Die 3D-Figuren im Kampf prüfen weiter `PORTRAITS`.
- Banner (Kopf der Fenster, 150 px hoch): Hügelgrab, Rekrutieren, Chronik, Inventar, Rasten, Ley-Sprung, Spielstände, Kampfende (Sieg / Niederlage / Rückzug), Abzugsangebot vor Mauern (Belagerung).
- Symbole: Ressourcenleiste, Seitenleisten-Knöpfe, Chronik-Knopf, Kampfknöpfe Kanten/Token/Hilfe, Werte in Armee- und Einheitenkarte, Sinne, Wachzustand; Tageszeit-Medaillon statt der Uhrscheibe. Kleine Kosten im Text behalten die SVG-Symbole.
- Wappen: Ortsinfo, Bedrohungsliste, Trupps. Pantheon-Siegel in der Ortsinfo. Gebäudebilder im Bau-Reiter (unbebaut grau). Artefaktbilder im Inventar. Chronist und Lampe im Erzähler.
- Getestet mit Attrappen statt Three.js (Bildschirmfotos aller Fenster, keine Fehler). **Nicht von Kevin gesehen** – Größe der Banner und Lesbarkeit der 18-px-Wertesymbole sind Geschmackssache.

## Story-Bilder für jeden Ort, jedes Artefakt, jeden Kommandeur (fertig, Version 190)

Kevin (18.11. abends): mindestens ein Story-Bild je Ort, je Artefakt und je Kommandeur, den man findet (geklärt: alle 192 Orte inkl. Dörfer, alle 7 Kommandeure = 4 Ahnen + 3 rekrutierbare). Eingebaut: 204 neue Szenen in `story` (`ort_<id>` mit `on: "battle"`, `art_<id>` mit `on: "artifact"`, `cmd_<id>` mit `on: "commander"`), Code `Story.gain` (Aufrufe beim Artefaktfund, beim Erheben eines Ahnen, in `Recruitment.recruit` für `commander`), `Story.beforeBattle` spielt Ort + Regel-Szene nacheinander, Galerie zeigt nur Gesehenes. Prompts in `design/ui_bilder.md` Abschnitt 0 (Orte nach Entfernung vom Hügelgrab sortiert). **Bilder:** Nr. 001–052 eingebaut (19.11.: 7 Kommandeure, 12 Artefakte, die ersten 33 Orte; Kevins Dateien `Qwen_image_2.1_00207…00258` in `Desktop/Story` = Nr. 001…052 in Erzeugungsreihenfolge). Nr. 040 Bergedorf retuschiert (Pseudoschrift, Logo). Nr. 105–132 eingebaut (13.12.: aus ComfyUI-Ordner `ComfyClaude`, `00259…00286`; Nr. 127 Osterode Monogramm retuschiert). Nr. 053–104 und 133–161 eingebaut (23.12., aus ComfyUI). Nr. 162–204 eingebaut (24.12.). **Alle 204 fertig**, Nachbesserungen stehen in `design/ui_bilder.md` unter „Später überarbeiten“. Texte geschätzt nach Ortsgeschichte um 1371; Fakten bewusst vorsichtig (keine späteren Ereignisse wie Luther, Universitäten, Vitalienbrüder).

### Bilder direkt in ComfyUI erzeugen (seit 23.12.)

Claude erreicht Kevins ComfyUI (`http://127.0.0.1:8188`) über den eingebauten Browser der Claude-App, ohne MCP-Server und ohne Konsole. ComfyUI muss laufen.

- Workflow `Qwen.json` laden (`app.loadGraphData`, dann `app.graphToPrompt`), Prompt in Knoten `459:474` (`on_false`) und `459:471`, Größe in `459:456` (21:9 = 2160 × 928), Zufalls-Seed in `459:458`, dann `POST /prompt`. Kevins gespeicherten Workflow nicht ändern.
- **JPG, keine PNGs** (Kevin): ComfyUI speichert kein JPG. Deshalb Knoten `461` durch `PreviewImage` ersetzen (Temp-Ordner), fertiges Bild über `/view?...&preview=jpeg;92` holen und per `POST /upload/image` (`type=output`, `subfolder=Harmbringer`) als `Nr_<Nr>_<name>.jpg` ablegen.
- **Prompt-Aufbau, der am besten klappt:** die Untoten bzw. den Lich als ersten Satz und konkret beschreiben („skeletons“, „skeletal king with a bare skull face“ statt „undead“, „crowned lich“), Lebende ausdrücklich „living“, danach Standpunkt und Umgebung.
- Dauer rund 75 s je Bild. Ausgabe: `C:\Users\atomi\AppData\Local\Comfy-Desktop\ComfyUI-Shared\output\Harmbringer`.

## Was als Nächstes sinnvoll wäre (nichts davon begonnen)

- **New Game+:** 1471 ist spielbar (Abschnitt oben). Danach: andere Startgräber, Epoche 1571.

- **Kevins Rückmeldung abwarten:** Spielgefühl beim Schleichen (Kegelgröße am Tag, Tempo der Streifen, ob „Posten rufen sofort“ zu hart ist) – alle Stellschrauben stehen in `STEALTH`.
- **Balance:** Faustregel-Vergleich ist gemacht (`tools/balance_styles.py`); ganze Schlachten mit Merkmalen und Auren sind nicht simuliert. Auffällig stark im Vergleich: Balliste, Knochendrache, Todesritter (alt), Geist.
- **Koop:** Forschung und Skillbaum gehören dem Gastgeber (`c.research`, `c.skills`); der Gast sieht sie, lernt aber nicht. Eigene Pfade für den Gast-Kommandeur wären ein eigener Schritt.
- **Gegner-KI:** nutzt die neuen Merkmale nicht (kein Gegner hat welche). Wachen könnten nach einem Alarm Verstärkung aus Nachbarorten rufen.
- **Bilder:** `design/ui_bilder.md` Abschnitt 0 (8 Einheiten, 6 Pfad-Symbole, Merkmals- und Wachen-Symbole, Banner Angriffsplan).
- Weiter offen aus früheren Sitzungen: Koop Stufe 6 (gemeinsame Schlachten), Ley-Sprung/Inventar/Expeditionen für den Gast, Bedrohungswellen, Wissen durch Kills, Pantheon-Magie, Flussnetz, Rangabzeichen; Kevins offene Entscheidungen (Hügelgrab angreifbar, Lagergrenzen, Späher).

## Werkzeuge zum Testen

- Im Repo: `tools/test/` (`sneak.js` spielt ganze Kämpfe mit Attrappen statt echter Grafik, siehe `tools/test/README.md`).
- Nur im flüchtigen Arbeitsordner der Sitzung: Bildschirmfotos mit echter Grafik (`real.js`) und ältere Einzeltests. Prinzip zum Nachbauen: Playwright lädt `index.html` über `file://`, leitet die Three.js-Adressen von jsDelivr auf eine lokale Kopie von three@0.160.0 um (Chromium mit `--use-angle=swiftshader`) und hängt vor dem letzten `</script>` eine Zeile an, die `Battle, game, newGame, DATA, UI, …` als `window.__T` herausgibt.
- **Nicht** Kevins Browser im Claude-Desktop zum Testen benutzen.
