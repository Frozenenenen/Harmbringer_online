# Bilder überarbeiten

Durchsicht aller 806 Story-Bilder auf Sinn (26.12.2026, Auftrag von Kevin). **534 Bilder** stehen auf der Liste, noch keins ist neu gerechnet. Erster Durchgang verkleinert über alle Bilder, zweiter Durchgang in voller Größe über die 643 Bilder ohne Eintrag. UI-Symbole, Wappen und Einheitenbilder sind nicht Teil dieser Durchsicht.

| Abschnitt | Bilder | Rechenzeit (Turbo, eine Fassung) |
|-|-|-|
| 1. Falscher Inhalt | 66 | 24 min |
| 2. Falsche Stimmung | 51 | 19 min |
| 3. Zeit- und Logikfehler | 156 | 57 min |
| 4. Untote sehen aus wie Lebende | 46 | 17 min |
| 5. Klein, nur bei Gelegenheit | 215 | 79 min |

**Stand:** 522 von 535 Bildern sind neu im Spiel (Zeilen gelöscht), der Rest wird gerade gerechnet. Neue Prompts: `design/data/bilder_neu.json`.

**Abarbeiten:** von oben nach unten. Neues Bild unter derselben Nummer und demselben Namen mit `tools/add_picture.py` einbauen (WebP), Prompt in `design/ui_bilder.md` bzw. `design/data/ortsbilder_tageszeit.json` anpassen, Zeile hier löschen. Jedes neue Bild in voller Größe prüfen, bevor es ins Spiel kommt.

**Vorgaben von Kevin (26.12.2026):**

- Am meisten stört, wenn Untote zwischen Lebenden stehen und das niemanden kümmert. Falsche Technik stört wenig.
- Alle 535 Bilder der Prüfdatei werden neu gemacht, Qwen mit ausgebautem Prompt (Kevin, 20:16 Uhr).
- Es muss kein Untoter zu sehen sein. Überrascht: dann hat sie eben niemand bemerkt. Aufruhr: Es reicht, dass die Menschen fliehen, Angst haben oder sich wappnen.
- Gruppen im Prompt örtlich trennen (links/rechts, oben/unten, leerer Raum dazwischen).
- Wenige Menschen, immer mit Zahl. Kein Volksfest: 171 von 549 alten Prompts nennen eine Gruppe ohne Zahl.
- Aufruhr bei Nacht: Fackeln und Feuerkörbe als Zeichen der Verteidigung. Zahl nennen, „a long line of torches“ macht daraus eine Menschenmenge.

**Test Qwen gegen Flux 3 (26.12.2026, 10 Orte):** Qwen 2.1 Turbo mit kurzem Prompt 7 von 10 brauchbar (22 s), mit dem Prompt-Ausbau von Flux 3 9 von 10 (46 s), Flux 3 Klein Base 7 von 10 (150 s). Entschieden: Qwen mit ausgebautem Prompt.

**Regeln für die neuen Prompts** (daraus kommen die meisten Fehler):

- „undead“ nie allein, sondern „skeletons with bare skulls and ribs, in rags“. Allein ergibt es nackte alte Männer.
- Verteidiger ausdrücklich beschreiben: „living men with bearded faces“, Skelette nur an einem genannten Ort („only outside, below the wall“).
- Lebende und Skelette durch einen Abstand trennen („a gap of ten paces between them“), sonst entsteht eine gemischte Menge.
- Wenige Figuren mit fester Zahl und Platz statt „a crowd“; „unnoticed“ immer mit „behind their backs“ und Blickrichtung der Lebenden.
- Skelette am Boot: „in the water outside the boat, only skulls and hands above the rim“, sonst sitzen sie mit drin.
- „kettle hat“ wird zum Hexenhut: „wide-brimmed iron helmet“. Mützen: „hood“ statt „cap“, sonst Schirmmützen.
- „lantern“ wird zur Petroleumlampe: „small horn lantern held in his hand“. „ship“ wird zum Dreimaster: „single-masted cog with one square sail“. „barge“: „flat open wooden boat without cabin“.
- Hexen: „young woman with a headscarf“, sonst bärtige Zauberer mit Spitzhut.
- Bewegung mit Richtung angeben („seen from behind, running into the gate“).
- Innenräume: Lichtzeile ohne Himmel, Mond und Sterne.

## 1. Falscher Inhalt (66)

Die Szene stimmt nicht: Lebende sind Skelette, wichtige Figuren fehlen oder schweben.

| Nr. | Datei | Problem | Soll zeigen |
|-|-|-|-|
| 762 | `ort_teufelsmoor_ahnungslos_tag.jpg` | Zwei Leute rudern statt der Kräuterfrau mit Stange | Eine Kräuterfrau stakt den Torfkahn und singt |
| 907 | `ort_bielefeld_aufruhr_nacht.jpg` | Keine Bleicher zu sehen, nur Skelette am Leinen | Lebende Bleicher fliehen, einer im Tuch verheddert |

## 2. Falsche Stimmung (51)

Das Bild passt nicht zum Zustand des Orts: „überrascht“, obwohl jemand die Untoten bemerkt, oder „in Aufruhr“, obwohl alle ruhig sind.

| Nr. | Datei | Problem | Soll zeigen |
|-|-|-|-|
| 782 | `ort_syke_ahnungslos_nacht.jpg` | Überrascht, aber der Jäger schaut genau auf die Skelette | Er sitzt mit dem Rücken zu ihnen, nur die Hirsche fliehen |

## 3. Zeit- und Logikfehler (156)

| Nr. | Datei | Problem | Soll zeigen |
|-|-|-|-|
| 719 | `ort_fallingbostel_aufruhr_nacht.jpg` | wie Nr. 35 | wie Nr. 35, Nacht |
| 746 | `ort_schwarmstedt_ahnungslos_nacht.jpg` | Laterne schwebt zwischen den Booten | Laterne am Bootsrand |
| 961 | `ort_neuruppin_ahnungslos_nacht.jpg` | Bänke stehen im Freien statt in der Kirche | Geschlossenes Kirchenschiff |
| 971 | `ort_nauen_ahnungslos_nacht.jpg` | Hexenhüte und Petroleumlaterne, die Bauern stehen neben statt im Graben | Gugeln, Hornlaterne, Skelette am Grabenrand hinter ihnen |

## 4. Untote sehen aus wie Lebende (46)

Immer derselbe Fehler, meist bei Prompts mit „undead“. Lässt sich in einem Rutsch beheben: Wort im Prompt ersetzen, neu rechnen.

| Nr. | Datei | Problem | Soll zeigen |
|-|-|-|-|
| 830 | `ort_schwerin_ahnungslos_tag.jpg` | Untote wie nackte Männer | Knochen und Lumpen deutlich |

## 5. Klein, nur bei Gelegenheit (215)

| Nr. | Datei | Problem | Soll zeigen |
|-|-|-|-|
| 651 | `ort_luckau_aufruhr.jpg` | Die Leute stehen auf der Brücke und schauen heraus, statt ins Tor zu laufen | Von hinten: Leute rennen ins offene Tor |
| 763 | `ort_teufelsmoor_aufruhr_tag.jpg` | Die Skelette sitzen mit im Boot | Skelette ziehen von außen am Rand, sie schlägt mit der Stange |
| 770 | `ort_nienburg_ahnungslos_nacht.jpg` | Der Ritter hat zwei Schwerter | Nur das Schwert auf dem Steg |
| 832 | `ort_minden_ahnungslos_nacht.jpg` | Die Skelette unter der Brücke sind ein Knochengewirr | Wenige klare Skelette klammern sich an die Steine |
| 1044 | `ort_luebben_aufruhr_nacht.jpg` | Die Skelette sitzen mit im Kahn, die Frauen bleiben ruhig | Skelette greifen von außen, die Frauen schreien und schlagen zu |
