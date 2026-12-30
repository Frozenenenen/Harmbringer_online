# Balance-Bericht (16.–18.11.2026)

Auftrag Kevin: „bitte teste du das Balancing so weit wie möglich“, „richte 3 Schwierigkeitsstufen ein“, „Du musst im Balance-Test natürlich auch verschiedene Spielstile austesten.“

Alle Kämpfe spielt die Automatik des Spiels auf beiden Seiten (wie nach dem Tod des Lichs). Sie schleicht nicht und nutzt kein Geschick – echte Spieler schneiden eher besser ab.

## Werkzeuge

| Werkzeug | Was es misst |
|-|-|
| `tools/test/matrix.js` | Reihenkämpfe: je Fraktion 3 Orte × 7 Armee-Typen, mit/ohne Doktrin, wählbare Stufe. Modus `fair`: Armee so stark wie die Besatzung mit Doktrin |
| `tools/test/campaign.js` | Kampagnen-Bot je Spielstil und Stufe: baut, forscht, lernt Pfade, rekrutiert, sammelt Verwaiste, greift das nächste Ziel an, das er laut Gefahrenschätzung schafft |
| `tools/test/sneak.js` | Einzelkämpfe mit Schleich- oder Sturm-Bot, Armee `start`/`big`/`schatten`, wählbare Stufe |
| `tools/balance_styles.py` | Faustregel: Wert je Kommando-Punkt und je Kosten |

## 1. Gefundene Probleme und Korrekturen

| Befund | Korrektur | Version |
|-|-|-|
| Gegner-KI stürzte sich mit festem Bonus auf den Lich, der durch Eroberungen fast unverwundbar wird – die übrige Armee verlor fast nichts | Bonus fürs Anführer-Jagen zählt nur, wenn der Schlag mindestens ein Zehntel seiner LP nimmt (`hurt` in `EnemyAI`) | 146 |
| Doktrin-Ausreißer (Siegquote mit/ohne Doktrin bei 0,7-facher Stärke): Askanier 19/100 %, Wodan 14/71 %, Mecklenburg 48/71 %, Spreewald 57/100 %, Heidegeister 29/52 % | Askanier Bauern ×1,3 (statt 1,8); Wodan Sturmangriff nur Sachsenkrieger und Wilde Jäger; Mecklenburg +1 Initiative nur Ritter; Spreewald Lutki ×1,25 (statt 1,5); Heidegeister Hinterhalt 25 % (statt 35 %) | 146 |
| Gefahrenfarbe unterschätzte Geisterwesen und schnelle Einheiten (Irrlichter, Schwarze Hunde, Hexen); Trennschärfe 0,69 | Neue Formel `Campaign.unitStrength` (an 420 Kämpfen ausgerichtet, Trennschärfe 0,84), Lich mit echten Werten (`ownStrength`), Besatzung mit Doktrin und Stufe (`foeStrength`). Grün ≥ 1,3-fach, gelb ≥ 1, rot darunter | 146/147 |
| **Fehler:** Fiel der Lich und endete der Kampf danach mit Rückzug, verschwand er für immer aus der Armee | Überlebende warten als Verwaiste, Lich erwacht im Hügelgrab (`BUGS.md`) | 150 |
| Schwer war im offenen Kampf kaum schwerer als Mittel (90 % gegen 92 % Siege) | Lebende auf Schwer +20 % LP, +15 % Schaden (statt +10/+5) | 153 |

## 2. Fraktionen (Reihenkämpfe nach Korrektur)

Armee genau so stark wie die Besatzung samt Doktrin (Modus `fair`, Mittel, 210 Kämpfe): **98 % Siege, alle Fraktionen 81–100 %.** Keine Doktrin fällt mehr heraus; dass Askanier-Orte mit Doktrin mehr Truppen haben, zeigt jetzt die Gefahrenfarbe an.

## 3. Schwierigkeitsstufen (gleiche Armeen, Verhältnis 1,0, je 420 Kämpfe)

| | Leicht | Mittel | Schwer (alt) | Schwer (neu) |
|-|-|-|-|-|
| Siege | 98 % | 92 % | 90 % | **80 %** |
| Rest der Armee nach Sieg (mit Doktrin) | 0,64 | 0,55 | 0,55 | 0,46 |

Die Stufen ändern mehr als Werte (siehe Design-Dokument „Schwierigkeitsstufen“): Auf Leicht zielt die KI wahllos, sucht weder Lich noch Deckung und Wachen rufen spät; auf Schwer bündelt sie Angriffe auf Angeschlagene, Schützen weichen zurück, jede Wache ruft sofort, nach der Glocke kommt Entsatz. Diese Wachen-Regeln wirken nur beim Schleichen – siehe Abschnitt 5.

## 4. Spielstile

**Offene Feldschlacht** (Siege / Rest der Armee, mit Doktrin):

| Stil | Leicht | Mittel | Schwer (neu) |
|-|-|-|-|
| Hexerei | 100 % / 0,92 | 100 % / 0,82 | 100 % / 0,77 |
| Klasse | 100 % / 0,87 | 90 % / 0,70 | 77 % / 0,56 |
| Bollwerk | 100 % / 0,86 | 93 % / 0,77 | 73 % / 0,55 |
| Masse | 97 % / 0,60 | 83 % / 0,47 | 77 % / 0,43 |
| Start | 97 % / 0,50 | 87 % / 0,46 | 77 % / 0,39 |
| Eile | 97 % / 0,38 | 90 % / 0,39 | 73 % / 0,33 |
| Schatten | 97 % / 0,32 | 67 % / 0,24 | 47 % / 0,16 |

**Kampagnen** (Bot, 100 Tage, eroberte Orte; Siege überall 93–100 %, weil der Bot nur Ziele angreift, die er laut Gefahrenschätzung schafft):

| Stufe | Ø | gemischt | Masse | Klasse | Schatten | Eile | Bollwerk | Hexerei |
|-|-|-|-|-|-|-|-|-|
| Leicht | 35 | 28 | 29 | 38 | 52 | 35 | 24 | 42 |
| Mittel | 29 | 24 | 26 | 23 | 33 | 35 | 29 | 33 |
| Schwer (alt) | 30 | 23 | 26 | 33 | 34 | 32 | 27 | 37 |

Ein Lauf je Stil, die Streuung ist groß (Klasse 23–38). Kampagnen auf Schwer mit den neuen Werten sind nicht nachgemessen.

Bewertung:

- **Hexerei** ist der stärkste Stil in der offenen Schlacht (100 % auf allen Stufen) und in den Kampagnen vorn. Vermutlich unterschätzt die Stärke-Schätzung die Fähigkeiten (Knochenhexer, Nekromant) – Kandidat für eine leichte Abschwächung, sobald Kevin selbst gespielt hat.
- **Schatten** ist in der offenen Schlacht klar am schwächsten, kommt in Kampagnen aber weit (schnell, viele Geister). Gewollt: Seine Stärke ist das Schleichen.
- **Eile** erobert am schnellsten, verliert aber viel – passt zum Stil.
- **Masse und gemischt** sind am langsamsten.

## 5. Schleichen mit dem Schatten-Stil

Schatten-Armee (Lich, 10 Nachzehrer, 8 Geister, 4 Leichenhunde, Nachtvogt, ganzer Schatten-Pfad), nachts, je 10 Städte und Klöster, `sneak.js`:

| Stufe | Bot | Siege | lautlose Siege | Verluste (Einheiten) |
|-|-|-|-|-|
| Leicht | schleicht | 8 | 4 | 6,3 |
| Leicht | stürmt | 9 | 4 | 4,5 |
| Mittel | schleicht | 7 | 0 | 9,0 |
| Mittel | stürmt | 7 | 0 | 9,4 |
| Schwer | schleicht | 4 | 0 | 10,2 |
| Schwer | stürmt | 4 | 0 | 10,6 |

- Die Stufen greifen deutlich (Siege 8 / 7 / 4, lautlos nur auf Leicht).
- **Schleichen bringt dem einfachen Bot keinen Vorteil gegenüber Stürmen.** Ob das am Bot liegt (er nutzt weder Locken noch Nebel noch die Seitenwahl) oder ob Städte und Klöster auf Mittel zu wachsam sind, lässt sich so nicht entscheiden. **Wichtigste offene Frage für Kevins eigenen Test.** Stellschrauben: `STEALTH` in `index.html`, `difficulty.normal.watch` in `world_data.js`.

## 6. Wirtschaft

- **Leichen sind bei allen Stilen der Engpass:** fast immer 0–40 auf Lager, jede Einheit kostet 3. Teure Elite (Knochenreiter 750 Knochen, Todesritter) kommt nur tröpfchenweise.
- Wer früh das Kommando mit billigen Ghulen und Zombies füllt, hat später keinen Platz für Stil-Einheiten (im ersten Bot-Lauf bestanden alle Armeen am Ende großteils aus Zombies). Mögliche Abhilfe, nicht umgesetzt: Einheiten entlassen und dabei Leichen/Knochen teilweise zurückbekommen.

## 7. Nicht getestet / Grenzen

- Schleichen nur mit einfachem Bot; echtes Spielgefühl fehlt.
- Städte mit Mauern: Die Automatik blieb stecken; seit 27.12.2026 bricht sie Tore und Palisaden auf (`EnemyAI.siege`).
- Koop, Expeditionen, Pantheon-Kämpfe und das Finale am Brocken sind nicht durchgespielt.

## 8. New Game+ 1471 (27.12.2026)

Kampagnen-Bot auf „Mittel“, eroberte Orte (Durchschnitt). „Voll“ = 11 Pfadstufen, 14 Forschungen, Gebäude, 16 Wissen, 3 Artefakte; „halb“ = etwa die Hälfte; „leer“ = nichts mitgebracht.

| Lauf | Tag 10 | 20 | 40 | 60 | 100 | Siege | Kampagnen |
|-|-|-|-|-|-|-|-|
| 1371 | 6,1 | 10,2 | 16,2 | 22,1 | 32,4 | 100 % | 14 |
| 1471 voll, vorher | 6,3 | 13,6 | 24,3 | 31,1 | 45,8 | 100 % | 18 |
| 1471 voll, **nachher** | 6,1 | 10,5 | 20,3 | 26,2 | 36,6 | 100 % | 18 |
| 1471 halb, nachher | 5,0 | 8,8 | 19,0 | 25,2 | 29,0 | 99 % | 4 |
| 1471 leer, vorher | 4,8 | 8,1 | 13,1 | 18,2 | 31,6 | 92 % | 18 |
| 1471 leer, **nachher** | 5,3 | 9,7 | 16,1 | 21,4 | 30,1 | 95 % | 9 |

Durchschnitt über noch laufende Kampagnen; schnelle Sieger fehlen in den späten Spalten. Leicht / Schwer mit vollem Vermächtnis (je 4 Läufe): 32 / 24 Orte an Tag 60.

| Befund | Korrektur |
|-|-|
| Mit vollem Vermächtnis war 1471 leichter als 1371 | `veterans`: je Forschung und Pfadstufe +1,2 % Besatzung, +2,2 % LP und Schaden; Ortsfenster zeigt „Gewarnt“ |
| Ohne Vermächtnis blieben 3 von 18 Läufen stecken | Grundzuschlag `growth` gesenkt; Streifen der Kapelle am Totengrund überfallen niemanden mehr (`noPatrol`) |
| Jagdzug des Ordens kam in 150 Tagen 0–2 Mal und war schwach | schneller, öfter, Stärke 75–110 % der eigenen Armee (vorher 55 % und wachsend): jetzt 1–4 Kämpfe |
| Gefahrenfarbe unterschätzte Orden und Geistliche (Reihenkämpfe Orden 25 % Siege) | Heiliger Nahkampfschaden zählt doppelt (`unitStrength`): 88 % |
| Automatik blieb vor Stadttoren stehen | `EnemyAI.siege` bricht Tore und Palisaden auf |
| **Bot:** griff nach Verlusten unterwegs trotzdem an | prüft das Verhältnis bei der Ankunft neu |

Grenzen: Die 1371-Zeile stammt vom Bot vor dieser letzten Bot-Korrektur (Gegenprobe mit 4 Läufen danach: 23 Orte an Tag 60). Der Bot greift nur an, was er schafft, deshalb sind die Siegquoten hoch; aussagekräftiger ist das Tempo. Reihenkämpfe 1471 (vor der `growth`-Senkung): am schwersten Wodan 63 %, Dithmarschen und Wettiner 75 %.

## 9. Aufgebot der Lebenden (28.12.2026)

Kevin: „Das Spiel ist offensichtlich noch zu leicht. Die Zufallskämpfe sind dafür richtig knackig.“ Gemessen (Bot, Mittel, 1371): An Orten war die Armee ab Tag 61 im Mittel 5,4-mal so stark wie die Besatzung, weil Besatzungen nicht mitwuchsen. Hinterhalte wuchsen dagegen mit den Orten am Weg ohne Rücksicht auf die Armee, und dort schlägt der Feind zuerst zu.

| | vorher | nachher |
|-|-|-|
| Überlegenheit an Orten, Tag 11–30 / 31–60 / ab 61 (Mittelwert der Mitte) | 3,4 / 3,1 / 5,4 | 1,7 / 0,9 / 1,3 |
| Rest der Armee in den schwersten 10 % der Kämpfe um Orte, Tag 31–60 | 0,87 | 0,36 |
| Orte an Tag 60 / 100 | 22 / 32 | 19 / 28 |

(Das Verhältnis zählt den Lich mit Grundwerten; mit seinen Boni ist die Armee stärker. „Nachher“: vier Läufe.)

- **Aufgebot (`muster`):** Besatzung × (1,3 + 5,5 % je erobertem Ort + 0,3 % je Tag), höchstens 4,5. Orte der Größe 32 und 64 bekommen nur 45 bzw. 35 % des Zuschlags, sonst fiel in 100 Tagen keine Stadt mehr. Leicht nimmt die Hälfte, Schwer das 1,3-Fache. Im Ortsfenster „Gerüstet“.
- **Ruhe:** Fällt fünf Tage kein Ort, gehen täglich 4 % wieder heim, bis 55 % übrig sind. Ohne das kam der Bot nach einer schweren Niederlage kaum wieder hoch.
- **Hinterhalte:** 35–70 % der eigenen Stärke (Leicht × 0,75, Schwer × 1,2).
- **1471:** Grundwert 1,05 statt 1,3; ohne Vermächtnis nur die halbe Zusatzstärke (`levyMin`).

## 10. Bewaffnung nach Bedrohung, nur noch Schwer (28.12.2026)

Ersetzt das Aufgebot aus Abschnitt 9 (galt nur in Version 265). Kevin: Besatzungen sollen nicht allgemein mitwachsen, sondern mit der Bedrohung, und dann vor allem mit schwerer Bewaffneten statt Bauern. Die Regeln der alten Stufe Schwer gelten immer, Hinterhalte haben 42–84 % der eigenen Stärke.

Beispiel Soltau: Bedrohung 0 % 13 Bauern (Stärke 300), 50 % 5 Bauern, 14 Wachen, 2 Ritter (935), 100 % 20 Wachen, 9 Ritter (1732).

Bot, 100 Tage, ein Lauf je Stil (1371 sieben Stile, 1471 je drei):

| Lauf | Tag 10 | 20 | 40 | 60 | 100 | Siege | Rest |
|-|-|-|-|-|-|-|-|
| 1371 | 4,7 | 8,4 | 14,0 | 19,6 | 27,0 | 99 % | 0,93 |
| 1471 volles Vermächtnis | 6,0 | 9,0 | 17,7 | 25,7 | 34,0 | 100 % | 0,98 |
| 1471 ohne Vermächtnis | 3,7 | 4,7 | 7,7 | 11,3 | 19,3 | 100 % | 0,84 |

- Überlegenheit an Orten in 1371 (Median): Tag 11–30 1,6, Tag 31–60 1,6, ab 61 2,7 (vor Version 265: 3,4 / 3,1 / 5,4). Kein Lauf bleibt stecken.
- Die Bedrohung folgt dem Tempo: Wer schnell erobert, trifft auf Ritter; wer wartet oder lautlos siegt, auf Bauern.
- Offen: 1471 mit vollem Vermächtnis bleibt spät leicht (Überlegenheit 3,1), ohne Vermächtnis ist es zäh. Das Verhältnis zählt den Lich mit Grundwerten.

## Armee-Vergleich mit passender Forschung (28.12.2026)

Auftrag Kevin: „Mach mal solche Prüfungen für viele verschiedene Kombinationen aus Einheiten. Natürlich muss die Forschung jeweils zur Armee passen.“

**Aufbau:** 45 Armeen (dazu der Lich allein), je zwei Pfad-Paare, passende Forschung (`tools/test/combo_armies.js`), 12 Orte je Stand (6 Städte, 3 Klöster, 3 mythische Orte), 35, 60 und 100 % des Kommandolimits, zusammen 6.624 Kämpfe. Stand „mitte“: 12 eroberte Orte, 5 Pfadpunkte, Forschung bis Stufe 2, 72 Kommando. Stand „spaet“: 32 Orte, 9 Punkte, alle Forschung, 108 Kommando. Anführer und Pfad Flut erhöhen das Limit wie im Spiel. Es zählt das bessere der beiden Pfad-Paare.
**Werkzeug:** `node tools/test/combos.js`, Auswertung `python tools/combo_report.py`.
**Grenzen:** Automatik auf beiden Seiten, Orte gewarnt, also ohne Schleichen (Nachzehrer, Geister und Nachtvogt schneiden zu schlecht ab) und ohne Geschick bei Fähigkeiten. Ein Kampf je Kombination: Abstände unter etwa 10 Punkten sagen wenig. 1471 und die Ahnen fehlen.

**Ergebnis:** Volles Kommando mit Forschung gewinnt 93 % (mitte) und 97 % (spaet) aller Kämpfe, mit 35 % des Kommandos sind es 46 und 65 %. Zu stark für ihr Kommando: Todesritter, Ballisten, Totenlichter. Zu schwach: Grabdruidin, Bogenschütze, Ghul, Moor- und Wasserleiche. Fleischriese mit 6 Kommando liegt in der Mitte. Pfad Bollwerk schlägt in schnellen Armeen Auslese, in Zauberarmeen schlägt Auslese die Hexerei.

### Stand „mitte“

| Armee | Siege % | bei 35/60/100 % Kommando | Überlebende % | Stadt | Kloster | Mythisch | Beste Pfade (Vorsprung) | Kosten voll (Leichen/Knochen/Seelen) | Runden |
|-|-|-|-|-|-|-|-|-|-|
| nur Ballisten | 97 | 92/100/100 | 91 | 92 | 100 | 100 | bollwerk+eile (+3) | 126 L / 10500 K / 0 S | 5.8 |
| Belagerung | 97 | 92/100/100 | 84 | 100 | 100 | 89 | bollwerk+eile (+6) | 75 L / 10800 K / 7 S | 5.1 |
| nur Todesritter | 94 | 83/100/100 | 94 | 92 | 100 | 89 | bollwerk+eile (+3) | 54 L / 8100 K / 18 S | 7.4 |
| nur Totenlichter | 92 | 75/100/100 | 88 | 92 | 89 | 89 | flut+bollwerk (+3) | 0 L / 0 K / 102 S | 2.4 |
| Todesritter und Riesen | 89 | 75/92/100 | 87 | 83 | 100 | 78 | bollwerk+eile (+11) | 297 L / 4050 K / 9 S | 7.7 |
| Drache und Todesritter | 89 | 75/92/100 | 81 | 83 | 100 | 78 | bollwerk+eile (+0) | 30 L / 13500 K / 22 S | 6.1 |
| Bollwerk | 89 | 75/92/100 | 74 | 75 | 100 | 89 | bollwerk+eile (+14) | 60 L / 13800 K / 9 S | 9.5 |
| Hexer hinter Todesrittern | 86 | 58/100/100 | 92 | 75 | 89 | 89 | auslese+bollwerk (+6) | 72 L / 9900 K / 12 S | 5.8 |
| Todesritter und Knochenschützen | 86 | 75/92/92 | 77 | 83 | 100 | 67 | bollwerk+eile (+8) | 33 L / 11250 K / 11 S | 7.4 |
| Riesen und Ballisten | 86 | 67/92/100 | 76 | 83 | 100 | 67 | bollwerk+eile (+3) | 369 L / 4500 K / 0 S | 5.4 |
| Bunt gemischt | 86 | 67/92/100 | 61 | 83 | 89 | 78 | bollwerk+eile (+11) | 60 L / 10050 K / 12 S | 7.4 |
| Gruftwächter und Knochenschützen | 86 | 58/100/100 | 61 | 75 | 89 | 89 | bollwerk+eile (+17) | 48 L / 17100 K / 3 S | 8.6 |
| Riesen und Heilerinnen | 83 | 58/92/100 | 67 | 75 | 89 | 78 | bollwerk+eile (+8) | 432 L / 0 K / 9 S | 6.4 |
| nur Skelette | 81 | 58/83/100 | 62 | 67 | 89 | 78 | flut+bollwerk (+6) | 0 L / 30600 K / 0 S | 3.9 |
| Riesen und Knochenschützen | 81 | 58/83/100 | 61 | 67 | 89 | 78 | bollwerk+eile (+11) | 315 L / 6750 K / 0 S | 5.6 |
| Zombiewall mit Schützen | 81 | 58/83/100 | 60 | 67 | 89 | 78 | bollwerk+eile (+3) | 141 L / 6375 K / 1 S | 6.4 |
| nur Totenjäger | 78 | 50/83/100 | 70 | 58 | 89 | 78 | bollwerk+eile (+11) | 162 L / 5400 K / 18 S | 3.8 |
| nur Leichenhunde | 78 | 58/75/100 | 66 | 42 | 100 | 89 | flut+bollwerk (+6) | 306 L / 0 K / 0 S | 3.7 |
| nur Knochenschützen | 78 | 50/83/100 | 62 | 75 | 78 | 67 | bollwerk+eile (+3) | 0 L / 16200 K / 0 S | 6.6 |
| nur Zombies | 78 | 58/83/92 | 61 | 50 | 100 | 78 | flut+bollwerk (+3) | 306 L / 0 K / 0 S | 6.1 |
| Schützenlinie | 78 | 42/92/100 | 59 | 75 | 89 | 67 | flut+bollwerk (+0) | 60 L / 18450 K / 0 S | 4.6 |
| Horde | 78 | 50/83/100 | 54 | 50 | 89 | 89 | flut+bollwerk (+8) | 168 L / 12450 K / 1 S | 4.6 |
| nur Knochendrachen | 75 | 42/83/100 | 74 | 58 | 89 | 67 | bollwerk+eile (+6) | 0 L / 18000 K / 24 S | 5.7 |
| nur Fleischriesen | 75 | 50/83/92 | 69 | 67 | 89 | 56 | bollwerk+eile (+6) | 540 L / 0 K / 0 S | 5.8 |
| Knochenschwarm mit Trommel | 75 | 50/75/100 | 55 | 50 | 89 | 78 | flut+bollwerk (+0) | 0 L / 27525 K / 0 S | 4.0 |
| Hexer hinter Gruftwächtern | 72 | 50/67/100 | 72 | 50 | 89 | 78 | auslese+bollwerk (+6) | 81 L / 13200 K / 2 S | 6.4 |
| Hexenzirkel | 72 | 50/67/100 | 68 | 58 | 89 | 67 | auslese+bollwerk (+6) | 87 L / 7050 K / 16 S | 7.2 |
| Hunde und Ghule | 72 | 50/67/100 | 57 | 42 | 89 | 78 | flut+bollwerk (+0) | 252 L / 0 K / 1 S | 3.6 |
| nur Knochenreiter | 72 | 42/75/100 | 50 | 50 | 89 | 67 | bollwerk+eile (+14) | 72 L / 18000 K / 0 S | 4.8 |
| Reiter und Schützen | 72 | 50/67/100 | 47 | 58 | 78 | 67 | bollwerk+eile (+11) | 42 L / 17250 K / 0 S | 4.9 |
| nur Gruftwächter | 69 | 50/67/92 | 59 | 50 | 89 | 56 | bollwerk+eile (+8) | 72 L / 14400 K / 0 S | 7.5 |
| nur Geister | 69 | 33/75/100 | 49 | 50 | 89 | 78 | bollwerk+eile (+6) | 0 L / 0 K / 48 S | 4.6 |
| Geister und Lichter | 69 | 42/67/100 | 45 | 50 | 78 | 78 | bollwerk+eile (+8) | 0 L / 0 K / 54 S | 5.1 |
| nur Schleuderer | 67 | 25/75/100 | 48 | 58 | 78 | 67 | bollwerk+eile (+3) | 0 L / 16200 K / 0 S | 6.7 |
| Nachtschar | 67 | 42/58/100 | 26 | 42 | 78 | 78 | bollwerk+eile (+11) | 162 L / 0 K / 18 S | 5.8 |
| Sumpf | 64 | 42/58/92 | 37 | 42 | 78 | 67 | bollwerk+eile (+6) | 159 L / 750 K / 14 S | 7.8 |
| Startheer groß | 64 | 33/58/100 | 33 | 42 | 78 | 67 | bollwerk+eile (+8) | 66 L / 8400 K / 0 S | 5.7 |
| nur Nachzehrer | 64 | 42/58/92 | 30 | 33 | 78 | 78 | bollwerk+eile (+22) | 216 L / 0 K / 0 S | 5.6 |
| nur Knochenhexer | 61 | 33/50/100 | 57 | 50 | 78 | 56 | auslese+bollwerk (+11) | 72 L / 10800 K / 0 S | 5.2 |
| nur Wasserleichen | 61 | 42/58/83 | 48 | 42 | 78 | 56 | bollwerk+eile (+8) | 144 L / 0 K / 24 S | 5.8 |
| nur Moorleichen | 61 | 42/67/75 | 41 | 42 | 78 | 56 | bollwerk+eile (+17) | 216 L / 0 K / 0 S | 7.5 |
| nur Ghule | 61 | 33/58/92 | 35 | 42 | 78 | 56 | bollwerk+eile (+11) | 108 L / 0 K / 0 S | 6.1 |
| Reiterei | 61 | 33/67/83 | 32 | 33 | 78 | 78 | bollwerk+eile (+11) | 135 L / 9750 K / 5 S | 5.5 |
| nur Bogenschützen | 58 | 25/58/92 | 49 | 50 | 78 | 44 | flut+bollwerk (+6) | 0 L / 19125 K / 0 S | 5.3 |
| nur Grabdruidinnen | 53 | 25/42/92 | 48 | 58 | 78 | 33 | auslese+bollwerk (+25) | 72 L / 3600 K / 24 S | 5.6 |
| nur Lich | 0 | 0/0/0 | 0 | 0 | 0 | 0 | auslese+bollwerk (+0) | 0 L / 0 K / 0 S | 1.7 |

### Stand „spaet“

| Armee | Siege % | bei 35/60/100 % Kommando | Überlebende % | Stadt | Kloster | Mythisch | Beste Pfade (Vorsprung) | Kosten voll (Leichen/Knochen/Seelen) | Runden |
|-|-|-|-|-|-|-|-|-|-|
| nur Todesritter | 100 | 100/100/100 | 100 | 100 | 100 | 100 | auslese+bollwerk (+0) | 81 L / 12150 K / 27 S | 5.9 |
| nur Ballisten | 100 | 100/100/100 | 96 | 100 | 100 | 100 | bollwerk+eile (+3) | 189 L / 15750 K / 0 S | 3.8 |
| Hexer hinter Todesrittern | 100 | 100/100/100 | 94 | 100 | 100 | 100 | auslese+bollwerk (+0) | 102 L / 14400 K / 16 S | 5.4 |
| Drache und Todesritter | 100 | 100/100/100 | 94 | 100 | 100 | 100 | auslese+bollwerk (+0) | 57 L / 17550 K / 31 S | 4.8 |
| Todesritter und Knochenschützen | 100 | 100/100/100 | 83 | 100 | 100 | 100 | bollwerk+eile (+0) | 48 L / 17100 K / 16 S | 4.3 |
| nur Totenlichter | 97 | 92/100/100 | 87 | 92 | 100 | 100 | flut+bollwerk (+6) | 0 L / 0 K / 138 S | 2.7 |
| Belagerung | 97 | 92/100/100 | 87 | 92 | 100 | 100 | bollwerk+eile (+0) | 105 L / 16350 K / 11 S | 3.4 |
| nur Fleischriesen | 94 | 83/100/100 | 90 | 92 | 100 | 89 | bollwerk+eile (+3) | 810 L / 0 K / 0 S | 4.6 |
| Todesritter und Riesen | 94 | 83/100/100 | 89 | 92 | 100 | 89 | auslese+bollwerk (+0) | 444 L / 5850 K / 13 S | 6.3 |
| nur Zombies | 94 | 83/100/100 | 77 | 83 | 100 | 100 | flut+bollwerk (+3) | 414 L / 0 K / 0 S | 5.1 |
| nur Knochenschützen | 94 | 83/100/100 | 75 | 100 | 78 | 100 | flut+bollwerk (+3) | 0 L / 31050 K / 0 S | 4.8 |
| Gruftwächter und Knochenschützen | 94 | 83/100/100 | 73 | 92 | 100 | 89 | bollwerk+eile (+6) | 66 L / 24750 K / 3 S | 5.4 |
| Bunt gemischt | 94 | 83/100/100 | 72 | 92 | 100 | 89 | bollwerk+eile (+0) | 84 L / 15150 K / 16 S | 4.8 |
| Schützenlinie | 94 | 83/100/100 | 66 | 92 | 100 | 89 | bollwerk+eile (+3) | 66 L / 19350 K / 0 S | 4.0 |
| nur Knochendrachen | 92 | 75/100/100 | 91 | 83 | 100 | 89 | bollwerk+eile (+0) | 0 L / 27000 K / 36 S | 4.0 |
| Riesen und Ballisten | 92 | 83/92/100 | 85 | 83 | 100 | 89 | bollwerk+eile (+0) | 603 L / 5250 K / 0 S | 4.1 |
| Bollwerk | 92 | 75/100/100 | 78 | 83 | 100 | 89 | bollwerk+eile (+0) | 81 L / 20325 K / 11 S | 6.2 |
| nur Leichenhunde | 92 | 75/100/100 | 76 | 83 | 100 | 89 | flut+bollwerk (+11) | 414 L / 0 K / 0 S | 4.1 |
| Zombiewall mit Schützen | 92 | 75/100/100 | 74 | 92 | 100 | 78 | flut+bollwerk (+3) | 255 L / 11625 K / 1 S | 5.3 |
| Hunde und Ghule | 92 | 75/100/100 | 69 | 83 | 100 | 89 | flut+bollwerk (+14) | 333 L / 0 K / 1 S | 4.2 |
| nur Skelette | 92 | 75/100/100 | 67 | 83 | 100 | 89 | flut+bollwerk (+0) | 0 L / 41400 K / 0 S | 4.3 |
| nur Totenjäger | 92 | 75/100/100 | 67 | 92 | 89 | 89 | bollwerk+eile (+8) | 243 L / 8100 K / 27 S | 3.6 |
| Hexenzirkel | 89 | 83/83/100 | 84 | 83 | 100 | 78 | auslese+bollwerk (+0) | 126 L / 10350 K / 23 S | 6.2 |
| Riesen und Heilerinnen | 89 | 67/100/100 | 76 | 83 | 89 | 89 | bollwerk+eile (+0) | 666 L / 0 K / 12 S | 4.8 |
| nur Gruftwächter | 89 | 75/92/100 | 76 | 75 | 100 | 89 | bollwerk+eile (+6) | 108 L / 21600 K / 0 S | 4.8 |
| Riesen und Knochenschützen | 89 | 75/92/100 | 73 | 83 | 100 | 78 | bollwerk+eile (+0) | 495 L / 9450 K / 0 S | 4.2 |
| Knochenschwarm mit Trommel | 89 | 75/92/100 | 64 | 75 | 100 | 89 | flut+bollwerk (+0) | 0 L / 37425 K / 0 S | 4.1 |
| Horde | 89 | 67/100/100 | 63 | 75 | 100 | 89 | bollwerk+eile (+3) | 177 L / 13050 K / 1 S | 4.4 |
| Hexer hinter Gruftwächtern | 86 | 75/83/100 | 80 | 75 | 100 | 78 | auslese+bollwerk (+6) | 117 L / 19500 K / 2 S | 5.6 |
| nur Schleuderer | 83 | 58/92/100 | 66 | 83 | 78 | 78 | flut+bollwerk (+3) | 0 L / 31050 K / 0 S | 4.8 |
| Reiter und Schützen | 83 | 58/92/100 | 56 | 67 | 100 | 78 | bollwerk+eile (+8) | 66 L / 25950 K / 0 S | 3.5 |
| nur Knochenreiter | 81 | 58/83/100 | 64 | 67 | 100 | 67 | bollwerk+eile (+6) | 108 L / 27000 K / 0 S | 3.6 |
| Geister und Lichter | 81 | 50/92/100 | 56 | 75 | 78 | 78 | bollwerk+eile (+8) | 0 L / 0 K / 81 S | 4.1 |
| nur Knochenhexer | 78 | 50/83/100 | 72 | 75 | 89 | 56 | auslese+bollwerk (+11) | 108 L / 16200 K / 0 S | 5.7 |
| Startheer groß | 78 | 50/83/100 | 55 | 58 | 78 | 89 | flut+bollwerk (+0) | 123 L / 16800 K / 0 S | 4.3 |
| nur Geister | 78 | 50/83/100 | 52 | 67 | 78 | 78 | bollwerk+eile (+8) | 0 L / 0 K / 72 S | 5.6 |
| nur Wasserleichen | 75 | 42/83/100 | 63 | 58 | 78 | 78 | auslese+bollwerk (+0) | 216 L / 0 K / 36 S | 5.6 |
| nur Bogenschützen | 75 | 42/83/100 | 55 | 75 | 78 | 56 | flut+bollwerk (+3) | 0 L / 25875 K / 0 S | 5.7 |
| nur Ghule | 75 | 42/83/100 | 53 | 50 | 78 | 89 | flut+bollwerk (+6) | 207 L / 0 K / 0 S | 4.4 |
| nur Moorleichen | 72 | 33/83/100 | 58 | 50 | 78 | 78 | auslese+bollwerk (+0) | 324 L / 0 K / 0 S | 5.6 |
| Sumpf | 72 | 33/83/100 | 46 | 67 | 78 | 56 | bollwerk+eile (+3) | 240 L / 1050 K / 21 S | 5.5 |
| Reiterei | 72 | 42/75/100 | 43 | 58 | 78 | 67 | bollwerk+eile (+3) | 195 L / 15600 K / 7 S | 3.5 |
| nur Grabdruidinnen | 69 | 42/67/100 | 65 | 75 | 78 | 33 | auslese+bollwerk (+17) | 108 L / 5400 K / 36 S | 6.1 |
| Nachtschar | 69 | 33/75/100 | 47 | 50 | 78 | 67 | eile+auslese (+0) | 234 L / 0 K / 26 S | 2.9 |
| nur Nachzehrer | 67 | 33/75/92 | 38 | 42 | 78 | 67 | bollwerk+eile (+6) | 324 L / 0 K / 0 S | 4.5 |
| nur Lich | 0 | 0/0/0 | 0 | 0 | 0 | 0 | auslese+bollwerk (+0) | 0 L / 0 K / 0 S | 2.9 |

## Kommando ×5 und neue Preise (28.12.2026)

Auftrag Kevin: „Kommando insgesamt mal auf das 5-fache erhöhen. Im Erhalt und in den Kosten. Danach lässt es sich leichter balancieren.“ Reine Umrechnung geprüft: 96 von 96 Vergleichskämpfen liefen exakt gleich. Die Tabellen oben rechnen noch in alten Punkten.

**Neue Preise** (vorher ×5 → neu): Todesritter 20 → 26, Balliste 25 → 35, Totenlicht 5 → 9, Zombie 5 → 6, Knochenschleuderer 10 → 9, Ghul 10 → 8, Bogenschütze 10 → 7, Knochenhexer 15 → 12, Wasserleiche 15 → 12, Moorleiche 15 → 11, Grabdruidin 15 → 10.

**Siege in %, vorher → nachher** (1.824 Kämpfe, 35 und 60 % des Kommandos, gleiche Orte wie oben):

| Armee | mitte | spaet |
|-|-|-|
| nur Todesritter | 92 → 88 | 100 → 100 |
| Belagerung | 96 → 88 | 96 → 96 |
| Drache und Todesritter | 83 → 83 | 100 → 100 |
| nur Ballisten | 96 → 83 | 100 → 96 |
| Hexenzirkel | 58 → 83 | 83 → 92 |
| Todesritter und Riesen | 83 → 79 | 92 → 92 |
| Bollwerk | 83 → 83 | 88 → 88 |
| Bunt gemischt | 79 → 79 | 92 → 88 |
| nur Zombies | 71 → 67 | 92 → 88 |
| Sumpf | 50 → 62 | 58 → 83 |
| Horde | 67 → 62 | 83 → 83 |
| nur Wasserleichen | 50 → 67 | 62 → 75 |
| nur Schleuderer | 50 → 58 | 75 → 83 |
| nur Bogenschützen | 42 → 58 | 62 → 79 |
| nur Moorleichen | 54 → 58 | 58 → 75 |
| nur Totenlichter | 88 → 62 | 96 → 71 |
| nur Ghule | 46 → 50 | 62 → 79 |
| nur Knochenhexer | 42 → 54 | 67 → 75 |
| nur Grabdruidinnen | 33 → 50 | 54 → 71 |

Der Abstand zwischen schwächster und stärkster dieser Armeen schrumpft im Stand „mitte“ von 33–96 % auf 50–88 %. Offen: Volle Armeen gewinnen weiter fast alles, das löst kein Einheitenpreis.

## Epochen 1571 und 1671 (30.12.2026)

Kampagnen-Bot, 100 Tage, je ein Lauf (`node tools/test/campaign.js <stil> 100 1 <Saat> <Epoche> voll|leer`):

| Lauf | Orte an Tag 10 | 20 | 40 | 60 | 100 | übrige Armee nach Sieg |
|-|-|-|-|-|-|-|
| 1571 gemischt, volles Vermächtnis | 3 | 10 | 17 | 25 | 37 | 0,98 |
| 1571 masse, voll | 7 | 11 | 19 | 24 | 40 | 0,97 |
| 1571 pulver, voll | 5 | 10 | 20 | 23 | 33 | 0,96 |
| 1571 gemischt, ohne | 4 | 6 | 7 | 10 | 12 | 0,82 |
| 1671 gemischt, voll | 4 | 8 | 14 | 20 | 30 | 0,96 |
| 1671 gemischt, ohne | 3 | 4 | 8 | 10 | 15 | 0,84 |

Beide liegen im Rahmen von 1471 (34 und 19 Orte). Danach `veterans` in 1571 von 2,4 auf 2,8 % angehoben (nicht nachgemessen). Die Verbrennungs-Regel in 1671 bremst spürbar. Offen wie in 1471: Mit vollem Vermächtnis bleiben volle Armeen spät zu stark.

