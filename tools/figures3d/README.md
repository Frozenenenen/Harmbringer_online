# Spielfiguren aus Blender

Baukasten für alle Zinnfiguren (Kevin, 29.12.2026). Vorn ist −y, oben z, Meter, ein Mensch ist 1,8 groß.

- `kit.py` Farben, Teile, Stoffe, einfache Ersatzformen für die Ferne (`tubes`) · `body.py` Skelett mit Haltung (`skeleton`) · `flesh.py` Körper aus Fleisch, Gesichter, Haare, Bärte (`person`) · `gear.py`, `arms.py`, `things.py` Waffen, Helme, Hüte, Geräte · `wear.py` Kleidung und Rüstung · `units_*.py` die Einheiten · `build.py` Bau.
- Bau im Hintergrund: Umgebungsvariable `FIGUREN="skelett bogner"`, dann `blender --background --factory-startup --python build.py`. Ergebnis `out/<einheit>.js` (ins Spiel mit `python tools/add_figures.py <Ordner> <einheit>`, die feinste Stufe bleibt lokal) und zwei Prüfbilder, rund eine Minute je Figur. Nach Änderungen an Knochenformen `cache/` löschen.
- Stufen: rund 20.000 / 6.500 / 2.500 Dreiecke ab Kameraabstand 0 / 20 / 80. Dünnes und Löchriges (Rippen, Bogen) zerfällt beim Vereinfachen, dafür gibt es `far`.
- `beasts.py`, `units_beasts.py` Tiere, Reiter, Flügel · `units_spirits.py` Geister, Engel, Moorgeist, Blanker Hans · `units_engines.py` Geschütze · `units_lich.py` der Lich mit Gelenken (aus `lich.py`, ohne Sockel, Rock aus `lich_stoff.npz`).
- Viele auf einmal: `python queue_build.py <blender.exe> <Prozesse> <einheit> …`, Stand in `queue.txt`. Zehn zugleich: rund 45 Minuten für alle 79.
- `far` und `mid` ersetzen ein Teil in der fernen bzw. mittleren Stufe (Flügel: `cards`), `Fig.mehr` gibt Reitern und Drachen mehr Dreiecke. Haare, Hauben und Helme rücken in diesen Stufen etwas nach außen, damit der Schädel nicht durchscheint (`level` in `build.py`).
- Für die Bewegungen (`src/battle/rig*.js`): Punktwert `_TEIL` (Nummer des Teils), dazu `extras.teile` (Namen) und `extras.gelenke` (Orte der Gelenke, y oben). Mensch: `hip`, `shoulderR` …; Tier: `leib`, `hals`, `schweif`, `vbeinR`, `vknieR` …; Geschütz: `leib`, `rohr`, `radR`, `strang` …; Flügel: `fluegelR`.

# Bemalte Figuren aus Bildern (seit 30.12.2026)

Alles, was kein Skelett und kein Geschütz ist (Menschen, Leichen, Geister, Tiere), kommt aus einem Bild. Kevin: „Du darfst ruhig mehr Farben benutzen. Das sind keine Zinnfiguren mehr.“

1. **Vorlage:** Beschreibung in `vorlagen.py` (`V`: Art, Kopf, Kleidung; `SCHIEF` für schiefe Untote; `FREE` für Tiere), Aufträge mit `farbe.py` (`full`, `qwen`), drei Varianten mit Zufalls-Seed. A-Haltung, Fäuste leer, weißer Grund, viel Rand.
2. **Freistellen:** `freistellen.py <rein> <raus> <Bogen>` (`STRENG="name"` für Weißgekleidete).
3. **Modell:** `farbe.model3d` (TRELLIS.2). Fehlen die Füße: `pad=1.3` und anderer Seed. Speicher voll: `fine=512`.
4. **Ansichten nachmalen:** Das rohe Modell von hinten (Tiere: von der Seite) rendern und mit `vorlagen.MALEN` von Qwen im Stil der Vorlage übermalen lassen (`farbe.edit` mit zwei Bildern). Umriss und Haltung bleiben gleich, deshalb passt es ohne Raten.
5. **Bemalen:** `malen.py modell.glb vorlage.png raus.jpg vorschau.png ja|nein hinten.png links.png rechts.png vorn.png` (`-` = fehlt). Erste Ansicht über Umriss und optischen Fluss, Gesicht starr ausgerichtet.
6. **Gelenke:** Punkte in `ARM` (`farbig.py`): Hals, dann Schulter, Ellenbogen, Handgelenk, Hand für R und L, in Metern (Figur ist `H` hoch). `frei=[(x0, x1, z0, z1)]` = Stoff neben der Hand, der nicht mitgehen darf.
7. **Bau:** Einheit in `farbig.py`, mit `FARBE=1` wie oben. Stufen 26.000 / 9.000 / 4.000, Texturen 2048 / 1024 / 256. Danach `add_figures.py` und `NODE_PATH=$(npm root -g) node tools/render_portraits_painted.js`.

Regeln am PC: nie Qwen und TRELLIS zugleich (`lauf.js` arbeitet einen Auftrag nach dem anderen ab und leert beim Wechsel den Grafikspeicher). Zeiten: Bild 35 s, Modell 2–4 Minuten, Bau 95 s.

# Der Lich (29.12.2026, seit Version 285 als Zinnfigur im Spiel)

Auftrag Kevin: „Kannst du mal Blender-Figuren mit besonders vielen Details versuchen? Ich will schon nahe an die Zinn-Figuren ran vom Detail.“ Dann: „LODs bräuchte er dann wohl noch. 40k ist zu viel für 30m darüber schweben“.

Alles läuft in einem Hintergrund-Blender 5.3 (`blender --background --factory-startup --python <Datei>`), Ergebnisse liegen auf Kevins PC unter `ComfyUI-Shared/output/Harmbringer/blender_test/lich`.

1. `sim.py`: Stoffsimulation, davon wird nur der Rock benutzt (`stoff2.npz`, rund 12 Minuten). Umhang und Ärmel hat die Simulation weggeworfen, sie sind in `cloth.py` direkt modelliert.
2. `lich.py`: Skulptur (`parts.py` Knochen, Krone, Stab, Sockel, Amulett; `dress.py` Stoffe mit Borten) → `lich_hoch.blend` und Bilder, rund 2 Minuten.
3. `bake.py`: drei Stufen `lich_lod0..2.glb` (42.000 / 6.900 / 2.000 Dreiecke), je eine Textur mit Farbe und Normalen, rund 25 Minuten. Nur einzelne Stufen backen: Umgebungsvariable `STUFEN=12`.
4. Fürs Spiel: `python tools/build_lod_figure.py lich 1.2 1.7 1.75 lich_lod0.glb lich_lod1.glb:20 lich_lod2.glb:80` (Zahl hinter dem Doppelpunkt = Kameraabstand, ab dem die Stufe gilt). Prüfung `tools/test/lod.js`.

Die alte TRELLIS-Figur steht im Git-Verlauf (`data/pewter/lich.js` bis Version 284).
