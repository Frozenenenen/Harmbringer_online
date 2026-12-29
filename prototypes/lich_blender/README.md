# Lich aus Blender (Versuch, 29.12.2026)

Auftrag Kevin: „Kannst du mal Blender-Figuren mit besonders vielen Details versuchen? Ich will schon nahe an die Zinn-Figuren ran vom Detail.“ **Noch nicht im Spiel.**

Alles läuft in einem Hintergrund-Blender 5.3 (`blender --background --factory-startup --python <Datei>`), Ergebnisse liegen auf Kevins PC unter `ComfyUI-Shared/output/Harmbringer/blender_test/lich`.

1. `sim.py`: Stoffsimulation, davon wird nur der Rock benutzt (`stoff2.npz`, rund 12 Minuten). Umhang und Ärmel hat die Simulation weggeworfen, sie sind in `cloth.py` direkt modelliert.
2. `lich.py`: Skulptur (`parts.py` Knochen, Krone, Stab, Sockel, Amulett; `dress.py` Stoffe mit Borten) → `lich_hoch.blend` und Bilder, rund 2 Minuten.
3. `bake.py`: Spielfassung (41.000 Dreiecke, eine Textur mit Farbe und Normalen) → `lich_spiel.glb`, rund 12 Minuten. Variable `LICH="<Anteil Dreiecke> <Textur> <Name>"`.
4. `togame.py <glb> <data/pewter/lich.js> 1024 1.2`: Datei fürs Spiel (3 MB, die TRELLIS-Figur hat 0,65 MB).
