# Harmbringer in Unreal

Fantasy-Taktikspiel mit norddeutscher Mythologie, **Unreal 5.9**. Umzug beschlossen von Kevin am 30.12.2026. Die Browser-Fassung bekommt nur noch Fehlerbehebungen und ist das Vergleichsmaß für die Regeln.

Dieser Ordner ist ein vollständiges Unreal-Projekt und zieht später als Ganzes in ein eigenes Repo um. Auf Kevins PC: `C:\Projekte\Unreal\Harmbringer`. Compiler: VS 2026 mit MSVC 14.50, Windows-SDK 10.0.26100.

## Aufbau

```
Source/
  HarmbringerCore/     Regeln. Reines C++20, kein Unreal, ohne Engine testbar
    Base/                Json, Hex, Zufall, Rechnen
    Data/                Spieldaten: Einheiten, Böden, Orte
    World/               Gelände Norddeutschlands
    Battle/              Schlachtfeld, Wege, Kampf, Fähigkeiten, Schleichen, Gegner-KI
    Campaign/            Feldzug, Forschung, Pfade, Epochen (kommt)
    Story/               Erzählung, Bedingungen für Bilder (kommt)
  Harmbringer/         Das Spiel in Unreal: Darstellung, Eingabe, Netz, Speichern. Keine Regeln
Content/
  Data/                Spieldaten, erzeugt (Tools/export_data.js)
  Figuren/<Einheit>/   Modell, Skelett, Bewegungen, Material einer Einheit beisammen
  Gebaeude/ Natur/ Dinge/   ebenso, je Modell ein Ordner
  Material/            gemeinsame Grundmaterialien
  Effekte/ Klang/ Oberflaeche/ Geschichte/
  Karten/              Level (Heidehof = Probeszene)
Config/                Einstellungen der Engine
Tools/                 Export aus dem Browser-Spiel, Import nach Unreal, scene/ = Probeszene
Tests/                 bash Tests/run.sh
```

**Schichten:** Jeder Themenordner des Regelkerns kennt nur sich selbst und die davor (Base → Data → World → Battle → Campaign → Story). `Tests/check_structure.py` prüft das, dazu: keine Unreal-Typen, kein globaler Zustand, kein fremder Zufall, höchstens 350 Zeilen je Datei.

## Wie Regeln und Darstellung zusammenspielen

```
Spieler ──Befehl──▶ Regelkern (nur beim Gastgeber) ──Ereignisse──▶ Darstellung bei allen Spielern
                    prüft und rechnet sofort                       spielt sie nacheinander ab
```

- Ein **Befehl** ist ein kleines Datenpaket („Einheit 12 geht nach Feld 340“) mit dem Spieler, der ihn gibt.
- Der Regelkern rechnet ohne Warten und ohne Animation und liefert eine Liste von **Ereignissen** („geht den Weg …“, „trifft für 34“). Die Darstellung entscheidet nichts.
- Computergegner geben dieselben Befehle wie Menschen.

## Mehrspieler

Von Anfang an eingeplant (Kevin, 30.12.2026). Grundlage bleibt der Koop-Feldzug der Browser-Fassung (Design-Dokument, „Koop-Kampagne“): eigene Heere, getrennte Vorräte, eigene Uhren, Beitritt nur mit Zustimmung.

- **Der Gastgeber rechnet alles**, Gäste schicken Befehle und bekommen Ereignisse. Ein Einzelspiel ist ein Spiel mit einem Gastgeber ohne Gäste, kein eigener Weg im Code.
- **Mehrere Kämpfe zugleich:** Jeder Kampf ist ein eigenes Objekt mit eigenem Zufall. Darum gibt es im Regelkern keinen globalen Zustand.
- **Gemeinsame Schlachten:** Jede Einheit hat Seite (`Side`) *und* Besitzer (`PlayerId`). Der Regelkern nimmt Befehle nur vom Besitzer an. Die Zahl der Spieler ist nirgends auf zwei festgelegt.
- **Verborgenes bleibt verborgen:** Ereignisse werden je Spieler gefiltert (Nebel, Schleichen), der Gast bekommt nur, was er sehen darf.
- **Gleiches Schlachtfeld überall:** Es entsteht auf jedem Rechner aus dem Ort und wird nicht übertragen, nur per Prüfsumme verglichen (`Battlefield::Checksum`). Dafür rechnet `Base/Math.h` Sinus selbst, denn der des Systems ist je Prozessor in der letzten Stelle verschieden.
- **Wiedereinstieg und Spielstand** sind dasselbe: der ganze Zustand als Daten. Ein Kampf lässt sich aus Startzustand und Befehlen genau nachspielen, auch zur Fehlersuche.

## Regeln für den Code

- Zahlen stehen in den Spieldaten, nicht im C++. Unbekannte Namen in den Daten brechen das Laden mit einer Meldung ab.
- Jeder übertragene Teil wird erst mit dem Browser verglichen (gleiche Zufallszahlen, gleiches Ergebnis), dann folgt der nächste. Die Reihenfolge der Zufallszahlen gehört zur Regel.
- Code und Kommentare englisch, Spieltexte und Dokumente deutsch.

## Reihenfolge

1. **Regeln:** Gelände, Schlachtfeld, Wege, Sicht, Schadensformel (fertig, geprüft) → Rundenablauf mit Befehlen und Ereignissen, Fähigkeiten, Schleichen, Gegner-KI → Feldzug, Forschung, Epochen
2. **Darstellung:** Kampffeld, Figuren mit Bewegungen, Weltkarte
3. **Mehrspieler im Kampf**, sobald ein Kampf spielbar ist, nicht erst am Ende
4. **Oberfläche** (düster, gezeichnete Rahmen), Geschichte, Bilder, Spielstände
