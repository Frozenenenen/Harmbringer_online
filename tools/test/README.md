# Testwerkzeuge

**Alles auf einmal:** `NODE_PATH=$(npm root -g) node tools/test/all.js` (mit `schnell` nur die Grundtests). `tools/publish.sh` ruft das vor jedem Commit auf.

- `harness.js` – gemeinsamer Unterbau (Attrappen, fester Zufall, alle Namen des Spiels unter `window.__T`). Neue Tests hiermit schreiben.
- `names.js` – unbekannte Namen und Aufrufe, die es nicht gibt, ohne zu spielen.
- `save.js` – Speichern, Laden, Speicherplätze, kaputte Spielstände.
- `windows.js` – alle Fenster und alle Orte in allen Epochen: keine Fehler, kein „undefined“.
- `era.js` – New Game+ 1471. `later_eras.js 1571|1671` – spätere Epochen: Schichten, Orte, Forschung, Jagdzug, Probekämpfe.
- `leader_turn.js` – Stirbt der Lich zu Beginn seines Zugs, behält die nächste Einheit ihren Zug.
- `slots.js` – Spielstände: jeder neue Feldzug auf eigenem Platz, Nachfrage bei fünf vollen.
- `place_pictures.js` – jeder Ort zeigt das neueste Bild seiner Epoche.
- `unitbook.js` – Einheitenbuch, alle Seiten. `deeds.js` – Heldentaten nach der Schlacht. `retrospect.js` – Rückblick auf den Feldzug. `debug_era.js` – Debug-Zeitsprung in jede Epoche und zurück.
- `compare.js` – alte gegen neue Fassung: gleiche Zufallszahlen, elf Kämpfe, alle Orte und Fenster müssen gleich sein. Für Umbauten ohne Spieländerung.

## Einzelne Werkzeuge

Brauchen Node und Playwright mit Chromium (`npm i playwright` bzw. die vorinstallierte Fassung).

- `sneak.js` – spielt ganze Kämpfe mit einem einfachen Bot und meldet Sieg, Runden, Rufe, Glocke, lautlose Siege, Verluste.
  `node tools/test/sneak.js <sneak|rush> [Stunde] [Anzahl] [Ortstypen oder id:<ort>] [start|big]`
  Beispiel: `node tools/test/sneak.js sneak 0 10 VILLAGE` (nachts, 10 Dörfer). Mit `id:<ort>` wird das Kampfprotokoll mit ausgegeben.
- `three.js`, `css2d.js`, `gltf.js` – Attrappen für Three.js (keine echte Grafik, dafür schnell). `sneak.js` leitet die jsDelivr-Adressen darauf um und macht Animationen sofort fertig.

Fehler erkennt man an Zeilen mit `pageerror`, `TypeError`, `is not defined` am Ende der Ausgabe.

- `matrix.js` – Reihenkämpfe: jede Fraktion gegen sieben Armee-Typen gleicher Stärke, mit und ohne Doktrin; die Automatik des Spiels spielt beide Seiten.
  `node tools/test/matrix.js [Verhältnis 1.3] [Stunde 12] [Orte je Fraktion 3] [Teil k/n] [Fraktionen oder -] [fair oder -] [1371|1471]` – JSON-Zeilen auf stdout, Tabelle auf stderr.
- `figures.js` – Figurenstile (Pappe, Zinn): Laden, Umschalten im Kampf, Drehen.
- `song.js` – Lied der Sieben: `node tools/test/song.js flow` prüft Erbinnen, Zeugin und Szenen; `… brocken [Verhältnis] [Kämpfe] [Strophen 1,7]` misst den Endkampf.
- `campaign.js` – Kampagnen-Bot: baut, forscht, lernt Pfade, rekrutiert, reist und greift an; Kämpfe spielt die Automatik (ohne Schleichen, ohne menschliches Geschick – eher zu vorsichtig als zu günstig).
  `node tools/test/campaign.js <gemischt|masse|klasse|schatten|eile|bollwerk|hexerei> [Tage 150] [Mindestverhältnis 1.0] [Saat 1] [1371|1471] [voll|halb|leer]` – in 1471 auch `pulver` und `legende`; das letzte Wort ist das mitgebrachte Vermächtnis. 150 Tage dauern 20–60 s.

- `real.js` mit `NUR=1`: nur die Welt ohne Fenster, gut zum Vergleichen von Modellen.
- `glory.js` – Heimsuchungen (Auswahl, Wirkung), Ruhm, Startgefolge, Bewaffnung nach Bedrohung, Größe der Hinterhalte. Mit Ordner als Argument auch Bilder der Fenster.
