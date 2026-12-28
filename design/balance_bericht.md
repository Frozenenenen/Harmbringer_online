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
