# Harmbringer in Unreal

Kevin hat am 30.12.2026 den Umzug nach **Unreal 5.9** beschlossen. Die Browser-Fassung bekommt seitdem nur noch Fehlerbehebungen.

| Pfad | Inhalt |
|-|-|
| `Source/HarmbringerCore/` | Spielregeln in reinem C++20, ohne Unreal-Typen. Lässt sich ohne Engine bauen und testen |
| `Content/Data/` | Spieldaten, erzeugt mit `node tools/unreal/export_data.js` (nicht im Repo) |
| `../tools/unreal/compare.sh` | Vergleich mit der Browser-Fassung: gleiche Schlachtfelder, Wege und Angriffe |
| `../tools/unreal/scene/` | Probeszene „Heidehof bei Nacht“: Figuren in Pose backen (`bake.js`), GLB und Texturen (`conv.py`), Aufbau (`layout.py`), dann in Unreal `01_import.py`, `02_scene.py`, `03_shots.py` |

Projekt auf Kevins PC: `C:\Projekte\Unreal\Harmbringer`. Compiler: VS 2026 mit MSVC 14.50, Windows-SDK 10.0.26100.

## Reihenfolge

1. Regeln: Gelände, Schlachtfeld, Wege, Schadensformel (**fertig, geprüft**) → Rundenablauf, Fähigkeiten, Schleichen und Alarm, Gegner-KI → Feldzug, Forschung, Epochen
2. Darstellung: Kampffeld, Figuren mit Bewegungen, Weltkarte
3. Oberfläche (düster, gezeichnete Rahmen)
4. Geschichte, Bilder, Spielstände
5. Zu zweit spielen

## Regeln für den Code

- Zahlen stehen in den Spieldaten, nicht im C++.
- Jeder übertragene Teil wird mit der Browser-Fassung verglichen (gleiche Zufallszahlen, gleiches Ergebnis), bevor der nächste beginnt.
- Die Reihenfolge der Zufallszahlen ist Teil der Regel: nicht umstellen.
