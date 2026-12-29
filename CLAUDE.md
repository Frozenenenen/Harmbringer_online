# Harmbringer – Hinweise für Claude

Fantasy-Taktikspiel mit norddeutscher Mythologie: Ein Lich erwacht 1371 im Hügelgrab am Wilseder Berg und zieht bis zum Brocken.

## Plattform und Orte

- **Browser, ohne Engine.** Keine Unreal-, Unity- oder Godot-Lösungen vorschlagen.
- **GitHub:** `Frozenenenen/Harmbringer_online` (dieses Repo), veröffentlicht über GitHub Pages: https://frozenenenen.github.io/Harmbringer_online/
- **Claude-Projekt „Hambringer-Browser“** enthält Kopien von Design-Dokument und Daten. Quelle der Wahrheit ist dieses Repo.
- **Altes Godot-Projekt** (lokal `C:\Projekte\Godot\HarmbringerGodot`, GitHub `Frozenenenen/HarmbringerGodot`): **nur lesen, nie schreiben.** Es dient als Quelle für Texturen (`Textures/Tiles`, `Textures/World`) und die alte Höhenkarte (`Maps/Heightmap.png`).

## Aufbau

| Pfad | Inhalt |
|-|-|
| `src/` | **Quellcode des Spiels** (seit 27.12.2026): `core/`, `world/`, `campaign/`, `battle/`, `story/`, `ui/`, `coop/`, `main.js`, dazu `page.html`, `style.css`. Reihenfolge in `order.txt`; alle Dateien teilen sich einen Namensraum (kein import/export). Große Objekte sind auf mehrere Dateien verteilt (`Object.assign(Battle, {…})`) |
| `index.html`, `data/` | Spielbares Spiel (Three.js r160, muss per Doppelklick über file:// laufen – kein `fetch` auf lokale Dateien). **`index.html` wird gebaut, nie von Hand ändern:** `python tools/build_index.py`. Wo unten „in `index.html`“ steht, ist der Code in `src/` gemeint (`grep -rn "const Name" src`) |
| `design/design_notes.md` | Design-Dokument (Deutsch) |
| `design/data/*.csv` | Spielwerte, Planungsstand und Quelle der Wahrheit fürs Balancing |
| `tools/` | Python-Werkzeuge: Generator, Balancing- und Schlacht-Simulation, Karten-Pipeline |
| `prototypes/worldmap/` | Weltkarte in WebGL2 (lädt per `fetch`, läuft nur über Webserver/Pages) |
| `prototypes/einheitenbuch/` | Einheitenbuch (Lesbarkeit der Einheiten) |
| `assets/figures/` | Figuren aus dem Godot-Projekt, verkleinert mit `tools/slim_figures.py` (Betrachter: `prototypes/figuren/`) |
| `assets/figures/Generated/` | **Eigene Low-Poly-Figuren aller Einheiten** aus `tools/build_units.py` (einheitlicher Stil, echte Größenverhältnisse: Mensch 1,8) – das sind die Figuren im Spiel |
| `assets/ui/<Ordner>/` | Gezeichnete UI-Bilder (Banner, Symbole, Wappen, Siegel, Gebäude, Artefakte, Einheitenbilder, Fensterbilder), Liste fürs Spiel in `data/ui_art.js` (`python tools/build_ui_art.py` nach jedem neuen Bild, auch nach neuen Story-Bildern: verkleinert UI-Bilder auf Spielgröße und schreibt Vorschaubilder nach `assets/story/thumb/`). **Neue Bilder als WebP** (Kevin, 26.12.2026): `python tools/add_picture.py story|ui/<Ordner> <Datei.jpg>=<Name>`; alte bleiben JPG, Namen in Daten und Code enden weiter auf `.jpg` (`artPath`). Kontrolle: `tools/test/pictures.js` |
| `data/portraits.js` | Einheitenbilder (Rekrutieren, Einheitenkarte), gerendert mit `tools/render_portraits.py` aus den Generated-Figuren |
| `data/ground_textures.js`, `data/world_objects.js` | Bodentexturen und Weltobjekte (Bäume, Häuser, Steine als Bilder), gebaut mit `tools/build_world_art.py <Ordner mit Nr_tex_*/Nr_obj_*>`; Auswahl in `tools/world_art_pick.json`. `tools/build_game_textures.py` würde die neuen Texturen überschreiben. Echte Grafik prüfen: `tools/test/real.js` |
| `data/models/`, `data/world_models.js` | 3D-Modelle der Weltkarte (`WorldModels`), einzeln nachgeladen; aus TRELLIS.2-Modellen `3d_obj_<art>_<v>_00001_.glb` mit `tools/build_world_models.py <Ordner>` (vorhandene bleiben); weit weg und auf Stufe „Niedrig“ stehen dort Bilder. **Stadthäuser baut `tools/build_houses.py`** (Bausatz `tools/house_kit.py`, `tools/house_parts.py`, Häuser in `tools/houses_*.py`, Kevin 28.12.2026: „Die Neubauten sind ziemlich gut“): Form und Textur per Code, 40–420 statt 3.500 Dreiecke; solche Arten stehen in `HAND` in `build_world_models.py` |
| `tools/build_nature.py`, `tools/plants.py` | **Bäume und Pflanzen als 3D-Modelle** (Blattkarten, per Code), Bilder für die Ferne aus denselben Modellen: `node tools/render_sprites.js <Ordner> && python tools/build_sprites.py <Ordner>` → `data/world_objects.js`. Pappe in der Landschaft ist nicht erwünscht (Kevin, 28.12.2026) |
| `data/figures/<einheit>.js` | Figuren fürs Kampffeld (Base64-GLB, beim Kampfstart per `<script>` nachgeladen), erzeugt mit `tools/build_game_figures.py` |
| `tools/eras/`, `data/era_1471.js` | New Game+ 1471: handgeschriebene Epochen-Daten (Orte, Fraktionen, Forschung, Pfade, Story), gebaut mit `python tools/build_era.py`; Bildliste `tools/era_scenes.py`; Einheiten der Epoche in `gen_data.py` mit `era=1471`; Test `tools/test/era.js` |
| `BUGS.md` | Fehlerliste (von Kevin gemeldete Fehler und ihr Status) |
| `design/arbeitsstand.md` | **Übergabe-Notiz:** woran gerade gearbeitet wird, Entwurf, was eingebaut ist, nächste Schritte. Zu Beginn lesen, nach jeder Etappe aktualisieren. |
| `design/ui_bilder.md` | Bilder fürs UI (Dürer-Stil): Prompts, Dateinamen, Verhältnisse, Stand offen/erledigt. Kevin erzeugt, Claude baut ein und pflegt die Liste (offene oben). Jedes Bild hat eine feste Nummer (`Nr. 001` …); neue Bilder bekommen die nächste freie Nummer, Nummern werden nie neu vergeben. |

## Arbeitsregeln

- **Generierte Bereiche** im Design-Dokument (`<!--GEN:…:BEGIN/END-->`, Inhaltsverzeichnis) nicht von Hand ändern. Werte in `tools/gen_data.py` bzw. `tools/campaign_data.py` ändern, dann `python tools/gen_data.py` ausführen.
- Nach Änderungen an Einheiten: `python tools/build_gallery.py`. Neue Einheit: Figur in `tools/build_units.py` (`build()` + `UNITS`), dann `build_units.py`, `render_portraits.py`, `build_game_figures.py`. Karten-Daten: `python tools/build_webmap.py --assets <Ordner mit Textures/ und Maps/>`. Danach `python tools/build_game_textures.py` (Bodentexturen fürs Spiel).
- `data/world_data.js`: Einheiten und Kampfregeln (Bereiche `// <GEN:UNITS>`, `// <GEN:RULES>`) erzeugt `gen_data.py` aus den CSVs – dort nicht von Hand ändern. Fraktionen, Orte, Gebäude, Wirtschaft sind Handarbeit.
- Spieltexte und Dokumentation auf Deutsch, Code-Kommentare auf Englisch.
- **Veröffentlichen:** `bash tools/publish.sh "<Commit-Nachricht>"` – Bilderliste, Version (`make_version.py`: Debug-Fenster F3, Tooltip), Bau, alle Tests, Commit, Push; bricht bei Fehlern ab. Mit `schnell` als zweitem Wort nur die Grundtests (nur neue Bilder oder Texte).
- **Tests:** `node tools/test/all.js` (rund 4 Minuten). Neuer Fehler von Kevin → erst einen Test schreiben, der ihn zeigt, dann beheben (Kevin, 27.12.2026: Fehler nach Umbauten sind in Ordnung, dafür mehr Tests). Neue Tests mit `tools/test/harness.js`. Armee-Vergleich fürs Balancing: `tools/test/combos.js` (rund 1 Stunde, nicht in `all.js`). Umbau ohne Spieländerung: `tools/test/compare.js` vergleicht mit der alten Fassung.
- Neue Funktionen kurz halten: ab etwa 80 Zeilen aufteilen, Dateien möglichst unter 350 Zeilen.
- Änderungen **direkt auf `main` committen und pushen** – ohne Branch und Pull Request. Das Spiel spielt aktuell nur Kevin, GitHub Pages darf sofort den neuen Stand zeigen.

## Getroffene Entscheidungen (Auszug)

- Phylakterium im Hügelgrab in der Lüneburger Heide; der Kalkberg ist nur Erzählmotiv.
- Kampagnenkarte als durchgehende Landschaft (Projektion ETRS89/UTM 32N, 2017 × 1828 Höhenpunkte à ~247 m); Hex-Felder nur in instanzierten Schlachtfeldern. Spiel-Raster: 2017 × 1583 Hex-Felder (Spalten ~247 m, Zeilen ~285 m, `tools/build_game_map.py`; Position eines Orts: `--tile <lat> <lon>`). Im Spiel zeichnet `TerrainRenderer` die Oberwelt als Landschaft, `TileRenderer` nur das Kampffeld.
- Initiative linear: Tick-Kosten `2520 / Initiative`. MagicResist prozentual (5 %/Punkt, max. 50 %).
- **Aktionsleiste im Kampf** (`UI.renderDeck` in `action_deck.js`, Kevin 28.12.2026): Angriff, Bewegung und Fähigkeiten mit Icon, Verbrauchtes grau und durchgestrichen. Jede neue Fähigkeit braucht einen Eintrag in `ABILITY_ICONS` (`ability_icons.js`, SVG). Test `tools/test/deck.js`.
- **Kommando-Zahlen ×5** (Kevin, 28.12.2026): Skelett 5, Limit 300 (Preise danach einzeln abgestimmt, `design/balance_bericht.md`), damit sich feiner abstimmen lässt; Lich-Bonus je Punkt entsprechend geteilt. Test `tools/test/command.js`.
- Kampf mit Stapeln wie Heroes of Might and Magic: gleiche Einheiten = eine Figur, Schaden × Anzahl, nur die vorderste angeschlagen. Einheitenmengen und Materialien ×4 gegenüber dem Einzelfiguren-Stand; Gegner bis 3 Stapel pro Typ, max. 8 (erst ab 4 Typen); Lich bekommt Bonus pro belegtem Kommando-Punkt.
- 193 Orte über die ganze Karte; besondere Orte (`specials`: Einkommen, Vorteil oder Artefakt), Artefakte mit 3 Inventarplätzen (`artifacts`, `artifactSlots`). Neue Orte haben `lat`/`lon`, Feld über `tools/build_game_map.py --tile`.
- Totes Land (`Blight`, Werte `BLIGHT` in `index.html`) wächst um Hügelgrab und eroberte Orte; Gegnertrupps (`Raids`, Werte `raids` in `world_data.js`) erobern Orte zurück, wenn die Armee weit weg ist (> 250 Felder).
- Schleichen 2.0 (`STEALTH`, `Stealth`, `Alarm` in `index.html`): Anmarschzone ums Kampffeld, Wachen als Posten/Streife/Schlafende, Argwohn 0–100 statt Schalter, halbe Bewegung = leise, Alarm nur durch Rufe (Glöckner), Angriffsplan mit Seitenwahl, „Lautlos“-Sieg ohne Bedrohung.
- Spielstile: Merkmale der Einheiten (`traits`, `TRAITS`), Kommandeurs-Auren (`aura`, `AURAS`), Skillbaum des Lichs (`skills` in `world_data.js`, `Skills`). Forschung = Fragen mit zwei sich ausschließenden Antworten (`researchSlots`, `upgrades[*].slot`), dauert Tage (`c.research`).
- Nebel des Krieges auf der Weltkarte (`Fow`, `FOW`): nie gesehen / Horizont / erkundet / in Sicht; Sicht 330 Felder (seit 28.12.2026, passend zum weiten Zoom), nacktes Land bis zum Doppelten (`FOW.far`), um Armee, Expeditionen, Hügelgrab, eroberte Orte; Erkundetes bleibt im Spielstand (`c.explored`). Unbekannte Orte werden nicht angezeigt.
- Doktrinen (`factions[*].doctrine`, `Doctrine`): jede Fraktion hat eine Richtung (Welfen Ritterheer, Askanier Masse, Grafen Bollwerk, Mecklenburg Tempo, Wettiner Klasse, Hanse Wachsamkeit, Klerus Heilung, Hexen Flüche, Wodan Nachtsturm, Spreewald Schwarm, Wattenmeer Zähigkeit, Heidegeister Hinterhalt).
- Pantheons (`pantheons` in `world_data.js`): Region assimiliert, wenn alle Mitglieder erobert sind → keine Rückeroberung, Sitz wird Ley-Knoten (Ley-Sprung), Fraktion geschwächt. Lebende Mitglieder schicken Trupps in ihre Region.
- **Kampffeld mit echten Häusern** (Kevin, 28.12.2026): Regeln in `src/battle/buildings.js` und `scenery.js` (Bäume, Steine, Karren sperren 1–3 Felder), Darstellung in `house_view.js`, Modelle `b_*`/`bw_*` aus `tools/houses_battle.py` (liest `buildings` in `world_data.js`, eine Zeile JSON je Haus). Test `tools/test/battlefields.js`.
- **Gebäude neu bauen statt TRELLIS** (Kevin, 28.12.2026): Häuser, Kirchen, Tore, Türme, Mauern per `build_houses.py`; Figuren, Tiere, Felsen bleiben bei TRELLIS.2. Im Spiel schaut man steil von oben: Dächer hell und ruhig halten.
- Geschichte (Kevin, 24.12.2026): Der Lich war Fürst der Heide in der Bronzezeit; sieben Hexen vom Brocken bannten ihn und schufen dabei ungewollt das Phylakterium. Sein Zug zum Brocken ist Rache, danach schläft er, bis dort wieder ein Feuer brennt (New Game+). Erzählt über drei Erinnerungen (`on: "memory"`, `Story.memory`). Design-Dokument „Hintergrund / Lore“.
- Lied der Sieben (`song` in `world_data.js`, `Song` in `index.html`, Kevin 24.12.2026): sechs Erbinnen (`erbin`) an Orten der Karte, jede lebende stärkt das Bannlied im Kampf am Brocken; die Heidekönigin verrät ihre Orte. Sein Name „Harambringari“ (`trueName`, `TrueName`): fünf Bruchstücke an alten Orten, vollständig = Fähigkeit `LichTrueName` und Wahl zwischen zwei Enden (`c.ending`). 
- Ankunft (`ARRIVAL`, `Arrival`, Kevin 25.12.2026): Lärm, Geruch und Größe der Armee entscheiden, ob ein Ort überrascht wird oder in Aufruhr ist. **Menge zählt** (`crowdFactor`, Kevin 28.12.2026): Lärm und Geruch × (1 + 0,03 je Untotem), auf der Karte wie je Stapel im Kampf. Starke Kampf-Forschung hat einen Preis (`price`), meist Lärm oder Geruch. Jeder Ort bekommt vier Bilder: `_ahnungslos`/`_aufruhr`, je `_tag` und `_nacht` (`tools/place_times.py`).
- Bremsender Boden im Kampf ist selten (`SLOW_GROUND`, `Battlefield.drain`, Kevin 25.12.2026): Sand, Moor, Schlamm, Geröll nur als kleine Inseln, Marschorte trocken; Weltkarte unverändert.
- New Game+ 1471 (`Era`, `Hunter`, Kevin 27.12.2026): Forschung und Pfade bleiben, 15 neue und 35 veränderte Orte, Orden vom Grabe jagt die Armee, Druckstädte, Büchsen und Spieße, 3 Gebäude, 3 Pfade. Epochenwechsel lädt die Seite neu. Gegner stärker je mitgebrachter Forschung/Pfadstufe (`veterans`, `c.legacyPower`). Balance gemessen (`design/balance_bericht.md`). 
- Heimsuchungen und Ruhm (`Affliction`, `Glory`, Kevin 27.12.2026): freiwillige Erschwernisse beim Spielstart in jeder Epoche, Ruhm über alle Feldzüge (`harmbringer_meta`), Ränge schalten gleich starke Startgefolge frei.
- **Keine Schwierigkeitsstufen** (Kevin, 28.12.2026): immer die Regeln der alten Stufe Schwer (`living`, `LIVING()`), härter nur über Heimsuchungen.
- **Besatzungen wachsen nicht von allein** (`Arms`, Werte `arms`, Kevin 28.12.2026): Mit der Bedrohung der Fraktion treten schwerer Bewaffnete an die Stelle der Bauern. Hinterhalte haben 42–84 % der eigenen Stärke (`Arms.fitAmbush`).
- **Detaillierte Figuren mit Stufen** (Kevin, 29.12.2026: „40k ist zu viel für 30m darüber schweben“): `data/pewter/<einheit>.js` darf `{ lod: [nah, mittel, fern], at: [0, 20, 80] }` sein (`Figures.parse`, `THREE.LOD`; Grafik „Niedrig“ ohne die feinste Stufe). **Alle Spielfiguren werden nach und nach so neu gebaut** (Kevin, 29.12.2026), Baukasten `tools/figures3d/` (Anleitung dort), Stand in `design/arbeitsstand.md`; Lich fertig mit `tools/build_lod_figure.py`, Test `tools/test/lod.js`).
- Figurenstile (`FigureStyle` in `index.html`, Kevin 24.12.2026: beide bleiben, der Spieler wählt): Pappe (`data/cards/`) und Zinn (`data/pewter/`), Taste F im Kampf oder Menü „Figuren“. Fehlt eine Figur, springt der alte Baukasten ein. Neue Einheit: Beschreibung in `tools/figure_prompts.json`, ComfyUI-Ablauf (Qwen, TRELLIS.2) in `tools/comfy_figures.js`, Bau mit `tools/build_cards.py`.
- Story-Bilder (`story` in `world_data.js`, `Story` in `index.html`): Vollbild-Bilder mit Erzähltext bei Spielstart, ersten Ereignissen und Wahrzeichen-Orten; Bilder in `assets/story/`. Bild-Prompts nennen immer Standpunkt und Blickwinkel – nur zeigen, was von dort sichtbar ist (Kevin, 18.11.2026). **Lebende reagieren sichtbar** (Kevin, 25.12.2026): Wer die Untoten bemerkt, flieht, kämpft oder zeigt Entsetzen; wer sie nicht bemerkt, schaut woanders hin. Die Reaktion steht als erster Satz im Prompt.
