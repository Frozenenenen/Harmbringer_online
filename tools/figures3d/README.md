# Spielfiguren aus Blender

Baukasten für alle Zinnfiguren (Kevin, 29.12.2026). Vorn ist −y, oben z, Meter, ein Mensch ist 1,8 groß.

- `kit.py` Farben, Teile, Stoffe, einfache Ersatzformen für die Ferne (`tubes`) · `body.py` Skelett mit Haltung (`skeleton`) · `flesh.py` Körper aus Fleisch, Gesichter, Haare, Bärte (`person`) · `gear.py`, `arms.py`, `things.py` Waffen, Helme, Hüte, Geräte · `wear.py` Kleidung und Rüstung · `units_*.py` die Einheiten · `build.py` Bau.
- Bau im Hintergrund: Umgebungsvariable `FIGUREN="skelett bogner"`, dann `blender --background --factory-startup --python build.py`. Ergebnis `out/<einheit>.js` (ins Spiel mit `python tools/add_figures.py <Ordner> <einheit>`, die feinste Stufe bleibt lokal) und zwei Prüfbilder, rund eine Minute je Figur. Nach Änderungen an Knochenformen `cache/` löschen.
- Stufen: rund 20.000 / 6.500 / 2.500 Dreiecke ab Kameraabstand 0 / 20 / 80. Dünnes und Löchriges (Rippen, Bogen) zerfällt beim Vereinfachen, dafür gibt es `far`.
- `beasts.py`, `units_beasts.py` Tiere, Reiter, Flügel · `units_spirits.py` Geister, Engel, Moorgeist, Blanker Hans · `units_engines.py` Geschütze · `units_lich.py` der Lich mit Gelenken (aus `lich.py`, ohne Sockel, Rock aus `lich_stoff.npz`).
- Viele auf einmal: `python queue_build.py <blender.exe> <Prozesse> <einheit> …`, Stand in `queue.txt`. Zehn zugleich: rund 45 Minuten für alle 79.
- `far` und `mid` ersetzen ein Teil in der fernen bzw. mittleren Stufe (Flügel: `cards`), `Fig.mehr` gibt Reitern und Drachen mehr Dreiecke. Haare, Hauben und Helme rücken in diesen Stufen etwas nach außen, damit der Schädel nicht durchscheint (`level` in `build.py`).
- Für die Bewegungen (`src/battle/rig*.js`): Punktwert `_TEIL` (Nummer des Teils), dazu `extras.teile` (Namen) und `extras.gelenke` (Orte der Gelenke, y oben). Mensch: `hip`, `shoulderR` …; Tier: `leib`, `hals`, `schweif`, `vbeinR`, `vknieR` …; Geschütz: `leib`, `rohr`, `radR`, `strang` …; Flügel: `fluegelR`.

# Der Lich (29.12.2026, seit Version 285 als Zinnfigur im Spiel)

Auftrag Kevin: „Kannst du mal Blender-Figuren mit besonders vielen Details versuchen? Ich will schon nahe an die Zinn-Figuren ran vom Detail.“ Dann: „LODs bräuchte er dann wohl noch. 40k ist zu viel für 30m darüber schweben“.

Alles läuft in einem Hintergrund-Blender 5.3 (`blender --background --factory-startup --python <Datei>`), Ergebnisse liegen auf Kevins PC unter `ComfyUI-Shared/output/Harmbringer/blender_test/lich`.

1. `sim.py`: Stoffsimulation, davon wird nur der Rock benutzt (`stoff2.npz`, rund 12 Minuten). Umhang und Ärmel hat die Simulation weggeworfen, sie sind in `cloth.py` direkt modelliert.
2. `lich.py`: Skulptur (`parts.py` Knochen, Krone, Stab, Sockel, Amulett; `dress.py` Stoffe mit Borten) → `lich_hoch.blend` und Bilder, rund 2 Minuten.
3. `bake.py`: drei Stufen `lich_lod0..2.glb` (42.000 / 6.900 / 2.000 Dreiecke), je eine Textur mit Farbe und Normalen, rund 25 Minuten. Nur einzelne Stufen backen: Umgebungsvariable `STUFEN=12`.
4. Fürs Spiel: `python tools/build_lod_figure.py lich 1.2 1.7 1.75 lich_lod0.glb lich_lod1.glb:20 lich_lod2.glb:80` (Zahl hinter dem Doppelpunkt = Kameraabstand, ab dem die Stufe gilt). Prüfung `tools/test/lod.js`.

Die alte TRELLIS-Figur steht im Git-Verlauf (`data/pewter/lich.js` bis Version 284).
