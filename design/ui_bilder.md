# Harmbringer – Bilder für das UI

Stand und Prompts für alle Bilder der Oberfläche. Kevin erzeugt die Bilder, Claude baut sie ein.

- **Offene Bilder stehen oben**, erledigte unten. Neue Bilder kommen in die offene Liste.
- **Ablage:** Kevin gibt die Bilder an Claude; Claude legt sie als JPG unter `assets/ui/<Dateiname>` ab (Endung `.jpg`, auch wo unten `.png` steht), führt `python tools/build_ui_art.py` aus (Liste fürs Spiel, Papier der Strichzeichnungen wird weiß) – dann zeigt das Spiel sie automatisch.
- **Format:** PNG oder JPG, so groß wie möglich. Auflösung egal, das Verhältnis zählt. Claude verkleinert.
- **Nummern** (Kevin, 18.11.2026): Jedes Bild hat eine feste Nummer (Nr. 001 bis Nr. 2139, nächste freie: 2140), zum Wiederfinden per Suche, z. B. „Nr. 042“. Die Nummer bleibt, auch wenn ein Bild nach „Erledigt“ wandert oder umsortiert wird. Neue Bilder bekommen die nächste freie Nummer – zuletzt vergeben: **Nr. 1048**.
- **Später überarbeiten:** Bilder, die nicht ganz passen, bleiben drin und stehen in der Liste „Später überarbeiten“ (vor „Erledigt“).
- **Seitenverhältnis nie im Prompt** (Kevin, 18.11.2026): Das Verhältnis wird im Bildprogramm vor dem Erzeugen eingestellt, der Prompt kann es nicht mehr ändern. Es steht deshalb nur in der Überschrift hinter dem Dateinamen (z. B. „· 21:9“) – dort ablesen und im Programm einstellen. Prompts beschreiben nur Motiv, Standpunkt und Stil.
- **Symbole:** schwarze Linien auf hellem Papier. Claude legt sie im Spiel per „Multiplizieren“ über den Papiergrund, ein freigestellter Hintergrund ist nicht nötig.
- **Texturen** (Papier): sollten sich kacheln lassen. Wenn nicht ganz, macht Claude sie nahtlos.
- **Prompts auf Englisch**, weil die meisten Bildmodelle damit am besten arbeiten. Der Stilteil ist in jedem Prompt gleich, damit alles zusammenpasst.
- **Bildkomposition muss stimmen** (Kevin, 18.11.2026): Jeder Prompt für eine Szene nennt Standpunkt und Blickwinkel und zeigt nur, was von dort aus sichtbar ist – z. B. nichts hinter einer Mauer, wenn man davor steht; Innen und Außen zugleich nur als bewusster Schnitt.
- Erzeugt das Programm Schrift, Signaturen oder Dürers Monogramm „AD“ mit, bitte neu erzeugen oder Claude sagen, er entfernt es.

## Offen (30.12.2026)

Nichts offen.

## Erledigt: Gezeichnete Rahmen (Nr. 2131–2139, 30.12.2026)

Von Claude in Kevins ComfyUI (Qwen Image 2.1 Turbo), zugeschnitten mit `tools/build_frames.py`, eingebunden in `src/theme.css`.

- **Nr. 2131** `rahmen/rahmen_1371`: An empty square ornamental frame made of long bones laid end to end and wrapped with thorny briar branches and dry roots, a human skull in each of the four corners. The frame runs along all four edges of the picture and is narrow, about one eighth of the picture width. The large inside of the frame is completely empty, flat pure black. Seen exactly from the front, perfectly symmetric, straight outer edges, in the style of Albrecht Dürer, German Renaissance copper engraving, dense fine cross-hatching, pale bone-white lines and highlights on pure black, very dark, grim, macabre, high contrast, monochrome, no text, no lettering
- **Nr. 2132** `rahmen/rahmen_1471`: An empty square ornamental frame made of black wrought iron and carved gothic tracery with pointed arches and thistle leaves, a small skull with a hood in each of the four corners. The frame runs along all four edges of the picture and is narrow, about one eighth of the picture width. The large inside of the frame is completely empty, flat pure black. Seen exactly from the front, perfectly symmetric, straight outer edges, in the style of Albrecht Dürer, German Renaissance copper engraving, dense fine cross-hatching, pale bone-white lines and highlights on pure black, very dark, grim, macabre, high contrast, monochrome, no text, no lettering
- **Nr. 2133** `rahmen/rahmen_1571`: An empty square ornamental frame of Renaissance strapwork and scrollwork carved from dark oak with iron nails and burnt ends, a winged hourglass with a skull in each of the four corners. The frame runs along all four edges of the picture and is narrow, about one eighth of the picture width. The large inside of the frame is completely empty, flat pure black. Seen exactly from the front, perfectly symmetric, straight outer edges, in the style of Albrecht Dürer, German Renaissance copper engraving, dense fine cross-hatching, pale bone-white lines and highlights on pure black, very dark, grim, macabre, high contrast, monochrome, no text, no lettering
- **Nr. 2134** `rahmen/rahmen_1671`: An empty square ornamental frame of heavy baroque cartouche scrolls in tarnished black iron, wrapped with torn mourning ribbon and pike shafts, a skull with crossed bones in each of the four corners. The frame runs along all four edges of the picture and is narrow, about one eighth of the picture width. The large inside of the frame is completely empty, flat pure black. Seen exactly from the front, perfectly symmetric, straight outer edges, in the style of Albrecht Dürer, German Renaissance copper engraving, dense fine cross-hatching, pale bone-white lines and highlights on pure black, very dark, grim, macabre, high contrast, monochrome, no text, no lettering
- **Nr. 2135** `rahmen/leiste_1371`: A single long straight horizontal ornamental border strip in the middle of the picture: a row of long bones laid end to end, wrapped with thorny briar and dry roots, repeating evenly from the left edge to the right edge. Everything above and below the strip is flat pure black. Seen exactly from the front, in the style of Albrecht Dürer, German Renaissance copper engraving, dense fine cross-hatching, pale bone-white lines and highlights on pure black, very dark, grim, macabre, high contrast, monochrome, no text, no lettering
- **Nr. 2136** `rahmen/leiste_1471`: A single long straight horizontal ornamental border strip in the middle of the picture: carved gothic tracery with pointed arches and iron thistle leaves, repeating evenly from the left edge to the right edge. Everything above and below the strip is flat pure black. Seen exactly from the front, in the style of Albrecht Dürer, German Renaissance copper engraving, dense fine cross-hatching, pale bone-white lines and highlights on pure black, very dark, grim, macabre, high contrast, monochrome, no text, no lettering
- **Nr. 2137** `rahmen/leiste_1571`: A single long straight horizontal ornamental border strip in the middle of the picture: Renaissance strapwork and scrollwork of dark oak with iron nails, repeating evenly from the left edge to the right edge. Everything above and below the strip is flat pure black. Seen exactly from the front, in the style of Albrecht Dürer, German Renaissance copper engraving, dense fine cross-hatching, pale bone-white lines and highlights on pure black, very dark, grim, macabre, high contrast, monochrome, no text, no lettering
- **Nr. 2138** `rahmen/leiste_1671`: A single long straight horizontal ornamental border strip in the middle of the picture: baroque iron scrolls with mourning ribbon wound around a pike shaft, repeating evenly from the left edge to the right edge. Everything above and below the strip is flat pure black. Seen exactly from the front, in the style of Albrecht Dürer, German Renaissance copper engraving, dense fine cross-hatching, pale bone-white lines and highlights on pure black, very dark, grim, macabre, high contrast, monochrome, no text, no lettering
- **Nr. 2139** `rahmen/grund`: Close-up of a flat dark slab of weathered black slate with fine scratches, faint cracks and stains, evenly lit, uniform texture filling the whole picture, no objects, very dark, in the style of Albrecht Dürer, German Renaissance copper engraving, dense fine cross-hatching, pale bone-white lines and highlights on pure black, very dark, grim, macabre, high contrast, monochrome, no text, no lettering

## Erledigt: 1571, 1671 und Welfenross (Nr. 1979–2130, 30.12.2026)

Von Claude in Kevins ComfyUI erzeugt (Qwen Image 2.1 Turbo, 8 Schritte). Prompts in `design/data/bilder_1571.json` (Nr. 1980–2055) und `design/data/bilder_1671.json` (Nr. 2056–2130). Nr. 1979 `wappen/welfen` (Sachsenross) ersetzt den Löwen Nr. 298. Rund 30 Motive in zweiter Fassung. Häufige Fehler: „fireplace“ malt einen gemauerten Kamin, besser „ring of field stones with cold ash“; „ferry“ wird ein Dampfer, besser „flat open wooden rowing barge“; „tall black hat“ wird ein Hexenhut; „grenadier“ wird napoleonisch, besser Rock und Mütze beschreiben. Galgen bleiben leer, mit Raben.

## Erledigt: New Game+ 1471 (Nr. 1081–1978, 27.12.2026)

Prompts stehen in JSON-Dateien statt hier (zu viele): Nr. 1081–1088 `design/data/bilder_1471.json`, Nr. 1089–1916 `design/data/ortsbilder_1471.json` (Orte, je ahnungslos/Aufruhr × Tag/Nacht), Nr. 1917–1978 `design/data/ui_1471.json`. Alle eingebaut.

## Stil

Vorbild Albrecht Dürer: Holzschnitt und Kupferstich um 1500, feine Kreuzschraffur, schwarz auf vergilbtem Papier, düster, Totentanz, Memento mori.

**Negativ-Prompt (für alle Bilder, falls das Programm einen hat):**

```
color, colorful, photo, 3d render, glossy, modern, anime, cartoon, text, letters, numbers, watermark, signature, monogram, logo, blurry
```

### Stil je Epoche (New Game+, festgelegt 18.11.2026)

Jede Epoche des New Game+ (Design-Dokument „New Game+“, Abschnitt 7) bekommt den Bildstil ihrer Zeit, damit man schon an den Bildern sieht, in welchem Jahrhundert man spielt. Vorbilder sind Druckgrafiken aus Norddeutschland und Mitteleuropa, die es in dieser Zeit wirklich gab. Gleich bleibt in allen Epochen: Druckgrafik auf altem Papier, düster, Totentanz, Standpunkt und Blickwinkel im Prompt. Der Stilteil ersetzt im Prompt den Dürer-Teil, alles andere bleibt.

| Epoche | Vorbild | Technik und Wirkung | Farbe |
|-|-|-|-|
| **1371** (Grundspiel) | Albrecht Dürer, um 1500 | Holzschnitt und Kupferstich, feine Kreuzschraffur, hoher Kontrast | schwarz auf vergilbtem Papier |
| **1471** | Schedelsche Weltchronik (Michael Wolgemut, 1493), Martin Schongauer; Lübecker Totentanz (Bernt Notke, 1463) | kräftiger, etwas derber Holzschnitt mit dicken Konturen, einfache Schraffur, Städte als Stadtansicht | sparsam handkoloriert: Rot, Ocker, Grün in dünnen Wasserfarben, Linien bleiben schwarz |
| **1571** | Pieter Bruegel d. Ä. (Stiche bei Hieronymus Cock, 1550er–60er), Braun & Hogenberg, „Civitates Orbis Terrarum“ (1572); Holbeins Totentanz (1538) | feiner Kupferstich, Wimmelszenen mit vielen kleinen Figuren, Städte in Vogelschau | handkoloriert in gedeckten Wasserfarben: Ziegelrot, Ocker, Grün, Blaugrau |
| **1671** | Matthäus Merian, „Topographia Germaniae“ (1640er–50er); Jacques Callot, „Die großen Schrecken des Krieges“ (1633) | barocke Radierung, feine geätzte Linien, weite Landschaften, dramatischer Himmel, Grauen des Krieges | Sepia und Schwarz auf cremefarbenem Papier, keine Farbe |
| **1771** (Idee) | Daniel Chodowiecki (Berlin); Francisco de Goya, „Los Caprichos“ (1799) | Radierung mit Aquatinta: weiche Grauflächen, Nacht und Schatten als Flächen, unheimliche Figuren | Grau- und Brauntöne, keine Farbe |
| *1871* (falls es so weit kommt) | Gustave Doré, Adolph Menzel | Holzstich (Xylografie) des 19. Jahrhunderts, feinste Linien, Licht und Nebel sehr plastisch | schwarz-weiß |

**Stilteil der Prompts (Englisch, ans Ende jedes Prompts):**

- **1371:** `in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371`
- **1471:** `in the style of the woodcuts of the Nuremberg Chronicle (1493) and the prints of Martin Schongauer, late 15th-century German woodcut with bold black outlines and simple parallel hatching, sparsely hand-coloured with thin washes of red, ochre and green, aged rag paper, grim, macabre, Danse Macabre mood, northern Germany around 1471`
- **1571:** `in the style of 16th-century Netherlandish and German copper engravings after Pieter Bruegel the Elder and the city views of Braun and Hogenberg's Civitates Orbis Terrarum, fine engraved lines, many small figures, hand-coloured with muted watercolour in brick red, ochre, green and blue-grey, aged paper, grim, macabre, northern Germany around 1571`
- **1671:** `in the style of 17th-century Baroque etchings by Matthäus Merian and Jacques Callot's Miseries of War, fine etched lines, wide landscape, dramatic sky, sepia and black ink on cream paper, no colour, grim, macabre, the horrors of war, northern Germany around 1671`
- **1771:** `in the style of late 18th-century etching and aquatint after Daniel Chodowiecki and Francisco de Goya's Los Caprichos, soft tonal grey aquatint areas, deep shadows, uncanny figures, brown-grey ink on cream paper, no colour, grim, macabre, northern Germany around 1771`

**Negativ-Prompt je Epoche:** 1371, 1671, 1771 wie oben (ohne Farbe). Für 1471 und 1571 `color, colorful` weglassen, dafür `saturated colors, bright colors` nehmen:

```
saturated colors, bright colors, photo, 3d render, glossy, modern, anime, cartoon, text, letters, numbers, watermark, signature, monogram, logo, blurry
```

**Oberfläche:** Papier und Rahmen des UI folgen der Epoche (1471/1571 wärmeres Papier mit Farbspuren, 1671 cremefarben mit Sepia, 1771 kühleres Grau). Eigene Papier- und Rahmenbilder je Epoche kommen in die Liste, wenn die Epoche gebaut wird.

## Offen

14 Bilder. Reihenfolge = Priorität (Abschnitt 1–4 machen das UI schon spürbar schöner). Abschnitt 0 sind die neuesten.

**Größen im Spiel (24.12.2026):** `tools/build_ui_art.py` verkleinert UI-Bilder selbst auf rund das Dreifache der Anzeigegröße: Einheiten 300 × 400, Gebäude 320 × 240, Artefakte, Siegel, Forschung und Pfade 256 × 256, Wappen 160 × 160, Symbole 128 × 128. Banner und Story-Bilder bleiben groß; für die Bilder-Galerie entstehen Vorschaubilder in `assets/story/thumb/`. Große Originale: Git-Verlauf bis Version 201 und Kevins ComfyUI-Ordner.



### 0 Neu am 27.12.2026: Geschichte 1471 (New Game+, Nr. 1049–1080)

32 Bilder, 21:9, handkolorierter Holzschnitt. **Alle erzeugt und in `assets/story/e1471_*` abgelegt**, noch nirgends im Spiel benutzt (New Game+ ist nicht gebaut). Prompts: `design/data/bilder_1471.json`. Neue Technik nur in kleinen Dosen: Druckerpresse, Handbüchse, Feldschlange, Piken, Dreimaster.

**Prompt-Lehre:** Für den Lich „skeleton king with a bare white skull“ schreiben; bei „lich“ allein malt das Modell oft einen lebenden Mann.

| Nr. | Datei | Titel |
|-|-|-|
| 1049 | `e1471_intro_brocken` | Das Feuer |
| 1050 | `e1471_intro_huegelgrab` | Das Hügelgrab |
| 1051 | `e1471_intro_erwachen` | Das Erwachen |
| 1052 | `e1471_intro_heide` | Hundert Jahre |
| 1053 | `e1471_flugblatt` | Das Flugblatt |
| 1054 | `e1471_flugblatt_markt` | Die Nachricht |
| 1055 | `e1471_handbuechse` | Feuer und Rauch |
| 1056 | `e1471_feldschlange` | Die Feldschlange |
| 1057 | `e1471_pikenhaufen` | Der Haufen |
| 1058 | `e1471_orden` | Der Orden vom Grabe |
| 1059 | `e1471_orden_schwur` | Der Schwur |
| 1060 | `e1471_orden_scheiterhaufen` | Asche |
| 1061 | `e1471_erste_ernte` | Die erste Ernte |
| 1062 | `e1471_heiliges_licht` | Heiliger Boden |
| 1063 | `e1471_sturmleitern` | Vor den Mauern |
| 1064 | `e1471_hamburg` | Hamburg |
| 1065 | `e1471_lueneburg` | Lüneburg |
| 1066 | `e1471_magdeburg` | Magdeburg |
| 1067 | `e1471_rungholt` | Rungholt |
| 1068 | `e1471_kyffhaeuser` | Kyffhäuser |
| 1069 | `e1471_spreewald` | Spreewald |
| 1070 | `e1471_brocken` | Der Brocken |
| 1071 | `e1471_enkelin` | Die Hexenkönigin |
| 1072 | `e1471_phylakterium` | Das Phylakterium |
| 1073 | `e1471_scheiterhaufen` | Die Lebenden |
| 1074 | `e1471_buendnis` | Das Bündnis |
| 1075 | `e1471_ley_knoten` | Die Ley-Linien |
| 1076 | `e1471_totentanz` | Der Totentanz |
| 1077 | `e1471_untoter_landsknecht` | Die neuen Toten |
| 1078 | `e1471_gipfel` | Der Gipfel |
| 1079 | `e1471_schatten` | Der lange Schatten |
| 1080 | `e1471_letzte_glut` | Die letzte Glut |

### 0 Neu am 25.12.2026 (abends): Tag und Nacht je Ort (Nr. 692–1048)

357 Bilder, 21:9. Nummern, Dateinamen und Prompts stehen der Länge wegen in `design/data/ortsbilder_tageszeit.json` (erzeugt von `tools/place_times.py`). **Alle eingebaut (26.12.2026).** Erzeugt mit dem Turbo-Modell (`qwen_image_2.1_turbo_int8_convrot`, 8 Schritte).

### 0 Neu am 25.12.2026: Zweites Bild je Ort (überrascht / in Aufruhr)

Kevin, 25.12.2026: Jeder Ort bekommt zwei Bilder. `_ahnungslos`: Die Menschen merken nichts, schauen weg, die Toten sind schon da. `_aufruhr`: Flucht, Kampf, Entsetzen. Erste Runde: die Orte rund um das Hügelgrab. Fehlt ein Bild, zeigt das Spiel das normale.

**Wichtig für neue Prompts:** Nie „room for subtitle text“ schreiben, das Modell malt dann Untertitel. Stattdessen „no lettering, no caption, no inscription“.

### 0 Neu am 18.11.2026 (abends): Story-Bilder für jeden Ort, jedes Artefakt und jeden Kommandeur

Kevins Wunsch: Jeder Ort, jedes Artefakt und jeder Kommandeur bekommt ein Story-Bild. 204 Bilder, alle **21:9** wie die fertigen Story-Bilder (unten bei „Erledigt“), Ablage `assets/story/<Dateiname>`. Fehlt ein Bild, zeigt das Spiel den gezeichneten Platzhalter mit dem Titel – man kann also nach und nach liefern. Texte und Auslöser: `story` in `data/world_data.js` (`on: "battle"` + `at: <Ort>` vor dem ersten Angriff, `on: "artifact"` beim Fund, `on: "commander"` beim Erwecken oder ersten Rekrutieren). Jeder Prompt nennt Standpunkt und Blickwinkel; das untere Drittel bleibt ruhig für den Text.

**Alle 204 Story-Bilder (Nr. 001–204) sind fertig, siehe „Erledigt“. Was nicht ganz passt, steht unter „Später überarbeiten“.**

### 0 Neu am 15.11.2026: Spielstile, Skillbaum, Schleichen

#### Nr. 219 · `icons/merkmal_meuchler.png` · 1:1
Verwendung: Merkmal Meuchler

```
a dagger held behind a back in a bony hand, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 220 · `icons/merkmal_schwarm.png` · 1:1
Verwendung: Merkmal Schwarm

```
a tight cluster of many small skulls, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 222 · `icons/merkmal_schildwache.png` · 1:1
Verwendung: Merkmal Schildwache

```
a tower shield planted in the ground, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 223 · `icons/merkmal_zaeh.png` · 1:1
Verwendung: Merkmal Zäh

```
a cracked bone bound with a growing vine of stitches, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 224 · `icons/merkmal_trommler.png` · 1:1
Verwendung: Merkmal Trommler

```
a drum with two crossed thigh bones, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 225 · `icons/wache_schlaeft.png` · 1:1
Verwendung: Wache schläft (Marke über der Einheit)

```
a snuffed-out candle with a thin trail of smoke, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 226 · `icons/wache_posten.png` · 1:1
Verwendung: Wache auf Posten

```
a wide-open human eye, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 228 · `icons/glocke.png` · 1:1
Verwendung: Glöckner / Glocke läutet

```
a swinging church bell with its rope, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 229 · `banner/angriffsplan.jpg` · 3:1
Verwendung: Kopfbild des Fensters „Angriff auf …“ (Seite wählen)

```
a small medieval village at night seen from a dark heath hill, a few watch fires, skeletal figures crouching in the tall grass in the foreground, wind bending the grass, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

### 1 Grundlagen (Rahmen, Papier, Titel)

#### Nr. 230 · `ui/papier.jpg` · 1:1
Verwendung: Hintergrund aller Fenster und Leisten (wird gekachelt)

```
blank aged rag paper with faint fibres, foxing stains and a few tiny ink specks, seamless tileable texture, even lighting, no motif, no text, flat top-down view, like the paper of an Albrecht Dürer print from around 1500, realistic high-resolution scan
```

#### Nr. 231 · `ui/papier_dunkel.jpg` · 1:1
Verwendung: Seitenleiste und untere Leiste (dunkler Grund, gekachelt)

```
dark smoke-stained parchment, almost black-brown, scorched and worn, with faint hatching, seamless tileable texture, even lighting, no motif, no text, flat top-down view, like the paper of an Albrecht Dürer print from around 1500, realistic high-resolution scan
```

#### Nr. 232 · `ui/rahmen.png` · 1:1
Verwendung: Zierrahmen für Fenster (wird in 9 Teile zerschnitten)

```
ornamental rectangular frame border of twisted thorn branches, bones and small skulls in the four corners, completely empty plain paper in the middle, symmetric, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 233 · `ui/ecke.png` · 1:1
Verwendung: Eckzier für Panels (oben links, wird gespiegelt)

```
corner ornament: a small skull with crossed bones entwined by a dry thorn vine, filling the top-left corner only, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 234 · `ui/trenner.png` · 21:9
Verwendung: Trennlinie zwischen Abschnitten

```
horizontal ornament: a femur bone with a thorn vine wound around it, ending in tiny skulls at both ends, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

### 2 Ressourcen-Symbole

### 3 Aktions-Symbole (Seitenleiste, Kampf)

### 4 Werte- und Zustands-Symbole (Einheitenkarte)

### 5 Tageszeiten (Uhr unten rechts)

### 6 Fenster-Banner (Kopfbild der Fenster)

### 7 Erzähler

### 8 Fraktionswappen

### 9 Pantheon-Siegel

### 10 Gebäude des Hügelgrabs (Baumenü)

### 11 Artefakte (Inventar)

### 12 Einheitenbilder (Rekrutieren, Einheitenkarte, Initiativeleiste)

## Später überarbeiten

Kevin (19.11.2026): Bilder, die nicht ganz zum Prompt passen, bleiben vorerst drin – wichtiger ist, dass überhaupt ein Bild da ist. Hier gesammelt, damit sie später neu erzeugt werden können. Die Nummer bleibt dieselbe, die Datei wird einfach ersetzt.

| Nr. | Bild | Was nicht passt | Hinweis für den neuen Prompt |
|-|-|-|-|
| – | – | zurzeit nichts offen (535 Bilder am 27.12.2026 neu gemacht, Prompts in `design/data/bilder_neu.json`) | – |

**Lehre für Prompts:** Kommen Untote und Lebende im selben Bild vor, überträgt das Bildprogramm „skeleton/undead“ gern auf alle Figuren. Die Lebenden deshalb ausdrücklich als lebende Menschen mit Gesichtern beschreiben (z. B. „living human townsmen with bearded faces“), möglichst früh im Prompt. Am besten hat jedes Bild eine einzige klare Idee, passend zur Pointe des Erzähltextes, mit wenigen Figuren. „Room for subtitle text“ nicht mehr schreiben (erzeugt vermutlich chinesische Untertitel).

## Erledigt

### Mythische Orte Nr. 664–691 (eingebaut 26.12.2026)

#### Nr. 664 · `story/ort_arendsee_ahnungslos.jpg` · 21:9
Verwendung: Arendsee, überrascht

```
A living young witch in a plain cloak kneels at the lake shore and washes herbs, humming, her back to the water; behind her, unnoticed, a row of skulls and rusty helmets rises silently out of the still lake. Moonlit night, viewpoint: on the shore at eye level, looking past the woman over the lake, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 665 · `story/ort_arendsee_aufruhr.jpg` · 21:9
Verwendung: Arendsee, in Aufruhr

```
A living young witch in a plain cloak stumbles backwards up the shore with a scream, one hand raised with a glowing spell, while skeletons in rotten mail wade out of the lake towards her and pale bog spirits rush to defend her. Stormy night, viewpoint: on the shore at eye level, looking from the side along the waterline, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 666 · `story/ort_arkona_ahnungslos.jpg` · 21:9
Verwendung: Kap Arkona, überrascht

```
Living Slavic druids in long white robes stand in a ring around a tall wooden idol with four faces, eyes closed in prayer; unnoticed, skeletons climb over the edge of the chalk cliff behind them. Night with torches, viewpoint: on the cliff top at eye level just outside the ring, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 667 · `story/ort_arkona_aufruhr.jpg` · 21:9
Verwendung: Kap Arkona, in Aufruhr

```
Living Slavic druids in white robes break their ring in horror, some flee between broken palisades, others strike with staffs at skeletons swarming over the edge of the chalk cliff; the tall four-faced wooden idol sways. Night with torches and storm clouds, viewpoint: on the cliff top at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 668 · `story/ort_duemmer_ahnungslos.jpg` · 21:9
Verwendung: Dümmer-Moor, überrascht

```
Two living peat cutters rest on their spades and share bread, talking and looking at each other; behind them, unnoticed, leathery hands reach out of the black peat ditch. Foggy evening, viewpoint: on the peat bank at eye level, wide flat moor with a distant lake, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 669 · `story/ort_duemmer_aufruhr.jpg` · 21:9
Verwendung: Dümmer-Moor, in Aufruhr

```
Two living peat cutters throw away their spades and run over a plank path with wide open mouths; bog spirits with trailing hair and will-o-the-wisps fight against skeletons that climb out of the black peat ditches. Foggy dusk, viewpoint: on the plank path at eye level, the fleeing men come towards the viewer, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 670 · `story/ort_externsteine_ahnungslos.jpg` · 21:9
Verwendung: Externsteine, überrascht

```
Living Saxon warriors with round shields sit around a fire at the foot of tall narrow sandstone pillars, laughing and drinking from horns; unnoticed, skeletons stand in the dark gaps between the rocks. Night, viewpoint: at eye level on the clearing in front of the rocks, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 671 · `story/ort_externsteine_aufruhr.jpg` · 21:9
Verwendung: Externsteine, in Aufruhr

```
Living Saxon warriors with round shields form a desperate shield wall, shouting, eyes wide, against a flood of skeletons pouring out of the gaps between tall narrow sandstone pillars; ravens whirl above. Night with firelight, viewpoint: behind the shield wall at eye level, looking at the rocks, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 672 · `story/ort_hackelberg_ahnungslos.jpg` · 21:9
Verwendung: Hackelbergs Grab, überrascht

```
A ghostly giant huntsman on a black horse blows his horn and looks up into the storm clouds, his black hounds with raised heads howl; unnoticed at the edge of the forest below, a lich, a skeletal king with an iron crown, waits with his skeletons. Stormy night, viewpoint: on a hill clearing at eye level beside the hounds, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 673 · `story/ort_hackelberg_aufruhr.jpg` · 21:9
Verwendung: Hackelbergs Grab, in Aufruhr

```
A ghostly giant huntsman on a rearing black horse hurls his spear, his black hounds leap with bared teeth into a line of skeletons; bones fly, skeletons hold the hounds by the neck. Stormy night in a mountain forest, viewpoint: at eye level from the side, between the hounds and the skeletons, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 674 · `story/ort_hexentanzplatz_ahnungslos.jpg` · 21:9
Verwendung: Hexentanzplatz, überrascht

```
Living witches with loose hair dance in a ring around a high fire on a rock plateau, heads thrown back, eyes closed; unnoticed, skeletons climb over the rock edge behind them. Night, viewpoint: on the plateau at eye level, a deep river gorge in the background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 675 · `story/ort_hexentanzplatz_aufruhr.jpg` · 21:9
Verwendung: Hexentanzplatz, in Aufruhr

```
Living witches flee screaming from their fire on a rock plateau, some rise into the air on brooms, one throws burning brands at skeletons that break into the ring. Night, viewpoint: on the plateau at eye level, sparks fly, a deep river gorge in the background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 676 · `story/ort_iberg_ahnungslos.jpg` · 21:9
Verwendung: Zwergenlöcher am Iberg, überrascht

```
Bearded dwarves hammer at an anvil deep in a dripstone cave, sweating, their eyes on the glowing iron; behind them, unnoticed, skeletons come out of a dark side tunnel. Viewpoint: inside the cave at the eye level of the dwarves, lit only by the forge, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 677 · `story/ort_iberg_aufruhr.jpg` · 21:9
Verwendung: Zwergenlöcher am Iberg, in Aufruhr

```
A crowned dwarf king with a raised hammer shouts and pushes against a wall of skeletons in a dripstone cave, other dwarves drag a heavy stone door shut with faces full of fear. Viewpoint: inside the cave at eye level behind the dwarves, lit by a toppled forge, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 678 · `story/ort_oldendorf_ahnungslos.jpg` · 21:9
Verwendung: Oldendorfer Totenstatt, überrascht

```
A tall pale heath queen with a crown of heather sits on a long stone grave and listens to a harp player, her ladies in long robes weave wreaths; unnoticed, skeleton hands push up between the boulders of the next grave. Evening, viewpoint: at eye level between two long megalithic stone graves on a heath, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 679 · `story/ort_oldendorf_aufruhr.jpg` · 21:9
Verwendung: Oldendorfer Totenstatt, in Aufruhr

```
A tall pale heath queen with a crown of heather stands up with a face of rage and terror and raises both arms, thorns grow from the ground, her ladies in long robes flee behind her; a lich, a skeletal king with an iron crown, walks towards her with many skeletons. Dusk, viewpoint: at eye level from the side between long megalithic stone graves on a heath, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 680 · `story/ort_pestrup_ahnungslos.jpg` · 21:9
Verwendung: Pestruper Gräberfeld, überrascht

```
Two living druids walk between countless low round burial mounds with a lantern, talking, their backs turned; behind them, unnoticed, the mounds open and skeletons sit up. Foggy night, viewpoint: on the heath at eye level behind the skeletons, looking at the backs of the druids, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 681 · `story/ort_pestrup_aufruhr.jpg` · 21:9
Verwendung: Pestruper Gräberfeld, in Aufruhr

```
Living druids run for their lives between countless low round burial mounds, one has fallen and stretches out his hand; from every mound skeletons climb, large black hounds leap at them. Foggy night, viewpoint: on top of a low mound, looking slightly down over the field of mounds, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 682 · `story/ort_schierke_ahnungslos.jpg` · 21:9
Verwendung: Schierke, überrascht

```
Living mountain villagers hang bunches of herbs over their doors, busy, looking up at the lintels; at the end of the village street, unnoticed, a lich, a skeletal king with an iron crown, stands in the fog with his skeletons. Evening, viewpoint: on the village street at eye level, wooden houses, a dark bald mountain far behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 683 · `story/ort_schierke_aufruhr.jpg` · 21:9
Verwendung: Schierke, in Aufruhr

```
Living mountain villagers slam shutters and drag children into wooden houses with faces full of horror, bunches of herbs fall from the doors; skeletons march up the village street. Stormy dusk, viewpoint: on the village street at eye level behind the first skeletons, looking at the fleeing people, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 684 · `story/ort_sieben_steinhaeuser_ahnungslos.jpg` · 21:9
Verwendung: Sieben Steinhäuser, überrascht

```
Living druids in hooded robes cut mistletoe in an oak and look up into the branches; beside them, unnoticed, a huge skeletal hand pushes up from below the capstone of a megalithic grave. Morning fog, viewpoint: in the forest at eye level next to the stone grave, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 685 · `story/ort_sieben_steinhaeuser_aufruhr.jpg` · 21:9
Verwendung: Sieben Steinhäuser, in Aufruhr

```
Living druids in hooded robes stagger back with raised arms and open mouths as the capstone of a megalithic grave tips over and a giant skeleton climbs out; smaller skeletons come between the trees. Night, viewpoint: in the forest at a low eye level beside the druids, looking up at the giant, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 686 · `story/ort_teufelsmauer_ahnungslos.jpg` · 21:9
Verwendung: Teufelsmauer, überrascht

```
A living witch and an old living shepherd play dice at a small fire in the shelter of a jagged sandstone rock wall, bent over the dice; unnoticed, a row of skeletons looks down from the top of the rock. Night, viewpoint: at eye level at the foot of the rock wall, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 687 · `story/ort_teufelsmauer_aufruhr.jpg` · 21:9
Verwendung: Teufelsmauer, in Aufruhr

```
Living witches run along the foot of a jagged sandstone rock wall, looking back in terror, black hounds snap at skeletons that jump down from the rock. Night with a full moon, viewpoint: at eye level at the foot of the wall, the fleeing women come towards the viewer, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 688 · `story/ort_teufelsmoor_ahnungslos.jpg` · 21:9
Verwendung: Teufelsmoor, überrascht

```
A living herb woman poles a flat peat boat along a black canal and sings, looking ahead at a lantern; behind the boat, unnoticed, skeletons walk through the shallow water. Foggy night, viewpoint: from the bank at eye level, crooked birches, will-o-the-wisps in the distance, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 689 · `story/ort_teufelsmoor_aufruhr.jpg` · 21:9
Verwendung: Teufelsmoor, in Aufruhr

```
A living herb woman in a flat peat boat beats with her pole at skeletons that pull at the side of the boat, her face full of horror; will-o-the-wisps and bog spirits rush over the black water to help her. Foggy night, viewpoint: from the bank at eye level, crooked birches, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 690 · `story/ort_vineta_ahnungslos.jpg` · 21:9
Verwendung: Vineta, überrascht

```
Drowned merchants in rich rotten robes stroll with empty eyes through the streets of a sunken town under the sea, looking into empty shop windows; unnoticed, a lich, a skeletal king with an iron crown, walks through the open town gate behind them. Under water, light rays from above, viewpoint: on the sunken street at eye level, fish swim between gables, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 691 · `story/ort_vineta_aufruhr.jpg` · 21:9
Verwendung: Vineta, in Aufruhr

```
Drowned men and pale mermaids with torn mouths rise up in the streets of a sunken town under the sea and throw themselves against marching skeletons, bubbles and mud swirl, a great bell swings in a broken tower. Under water, viewpoint: on the sunken street at eye level from the side, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

### Ortsbilder Nr. 586 und 644–663, Symbole Nr. 221, 227, 250, 257 (eingebaut 25.12.2026, abends)

#### Nr. 586 · `story/ort_goettingen_ahnungslos.jpg` · 21:9
Verwendung: Göttingen, überrascht

```
Two living burghers on a new town wall admire the masonry, one pats the stones proudly; right below the edge, unnoticed, the first skeletal hand reaches for the battlement. Evening, viewpoint: on the wall at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 644 · `story/ort_hameln_ahnungslos.jpg` · 21:9
Verwendung: Hameln, überrascht

```
Living townsfolk dance in a ring on a market square to the tune of a bagpiper, laughing, hands joined; from every cellar hatch around the square, unnoticed, skulls look out. Evening, viewpoint: on the square at eye level, timber-framed houses with a stone church, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 645 · `story/ort_hameln_aufruhr.jpg` · 21:9
Verwendung: Hameln, in Aufruhr

```
Living parents in nightshirts run through a narrow street, clutching their children to their chests, a mother pulls the last child in through a door; skeletons with hooded cloaks come around the corner. Night, viewpoint: in the street at eye level, moonlight on timber-framed gables, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 646 · `story/ort_kassel_ahnungslos.jpg` · 21:9
Verwendung: Kassel, überrascht

```
Living carpenters sit in a row on a high scaffold beam of a castle under construction, eat bread and swing their legs, laughing at each other; on the ladders below them, unnoticed, skeletons climb up. Day, viewpoint: in front of the scaffold at the height of the beam, a river valley behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 647 · `story/ort_kassel_aufruhr.jpg` · 21:9
Verwendung: Kassel, in Aufruhr

```
Living soldiers with lion shields brace themselves against a castle gate, shouting, boots sliding on the stones, while skeletal arms with swords push through the gap. Dusk, viewpoint: inside the gate at eye level, torchlight, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 648 · `story/ort_koenigslutter_ahnungslos.jpg` · 21:9
Verwendung: Königslutter, überrascht

```
Living monks scrub the floor of a Romanesque church on their knees, eyes on their brushes; behind them, unnoticed, the stone lid of a royal tomb slides aside and a skeletal hand with rings feels along the edge. Morning, viewpoint: in the nave at eye level, light through round-arched windows, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 649 · `story/ort_koenigslutter_aufruhr.jpg` · 21:9
Verwendung: Königslutter, in Aufruhr

```
Living monks flee out of the portal of a Romanesque church between two carved stone lions, robes flying, one has fallen on the steps and crawls; in the dark portal stands a skeletal emperor with a crown. Dusk, viewpoint: in front of the portal at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 650 · `story/ort_luckau_ahnungslos.jpg` · 21:9
Verwendung: Luckau, überrascht

```
Living townsmen hold a pig market, one lifts a piglet by the ears and praises it with a grin, the others look only at the animal; on the city gate behind them, unnoticed, skeletons raise a black banner. Day, viewpoint: on the market road at eye level, a brick town wall, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 651 · `story/ort_luckau_aufruhr.jpg` · 21:9
Verwendung: Luckau, in Aufruhr

```
Living townsfolk run over a wooden bridge toward an open city gate, dragging pigs and a crying child, a guard waves them in frantically; skeletons wade out of the moat on both sides. Evening, viewpoint: on the bridge at eye level, brick wall and a gate tower, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 652 · `story/ort_moelln_ahnungslos.jpg` · 21:9
Verwendung: Mölln, überrascht

```
A living fool in a cap with bells walks on a rope between two houses, the living crowd below him looks up with open mouths, laughing; between the people, unnoticed, hooded skeletons stand and look at them, not at the rope. Day, viewpoint: in the crowd at eye level, a hill church behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 653 · `story/ort_moelln_aufruhr.jpg` · 21:9
Verwendung: Mölln, in Aufruhr

```
Living townsfolk stumble down the steps of a hill church in panic, a market stall overturns, apples roll; between the gravestones at the top of the steps the dead rise, one wears a fool's cap. Dusk, viewpoint: at the foot of the steps at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 654 · `story/ort_naumburg_ahnungslos.jpg` · 21:9
Verwendung: Naumburg, überrascht

```
A living stone mason with a hammer and chisel carves the smile of a life-sized statue of a noblewoman, his nose close to the stone, humming; in the row of statues behind him, unnoticed, one figure is a skeleton that slowly turns its head. Day, viewpoint: inside a Gothic cathedral choir at eye level, stone dust in the light, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 655 · `story/ort_naumburg_aufruhr.jpg` · 21:9
Verwendung: Naumburg, in Aufruhr

```
Living canons throw their weight against a heavy church door, one drags a bench, one holds a candlestick like a club, faces full of terror; through a broken stained glass window skeletons climb in behind them. Night, viewpoint: inside a Gothic cathedral at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 656 · `story/ort_wittingen_ahnungslos.jpg` · 21:9
Verwendung: Wittingen, überrascht

```
Three living burghers in kettle hats play bowls with wooden balls on the grass inside a town wall, bending down and arguing over the distance; the ball at which they point is, unnoticed, a skull, more skulls look through the gate behind them. Day, viewpoint: on the grass at eye level, timber-framed houses, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 657 · `story/ort_wittingen_aufruhr.jpg` · 21:9
Verwendung: Wittingen, in Aufruhr

```
Living burghers throw stones and boiling water from a low town wall, one falls backwards with a cry, a woman passes up a bucket; skeletons climb over each other up the outer side. Dusk, viewpoint: on top of the wall at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 658 · `story/ort_zerbst_ahnungslos.jpg` · 21:9
Verwendung: Zerbst, überrascht

```
Living brewers roll big beer barrels over a market square and joke with each other; out of the open bunghole of the last barrel, unnoticed, look the fingers of a skeleton, another skeleton sits in the shadow of a tall stone statue of a knight. Morning, viewpoint: on the square at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 659 · `story/ort_zerbst_aufruhr.jpg` · 21:9
Verwendung: Zerbst, in Aufruhr

```
Living townsfolk with pitchforks and torches stand in a tight ring around their children at the foot of a tall stone statue of a knight, shouting; skeletons close in from all alleys. Night, viewpoint: on the market square at eye level, firelight, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 660 · `story/ort_bergen_ruegen_ahnungslos.jpg` · 21:9
Verwendung: Bergen auf Rügen, überrascht

```
Living nuns tie sheaves on a hill field, chatting, backs bent; behind them, unnoticed, an old wooden idol with several bearded faces stands in the earth rampart and skeletons crouch around its foot. Summer evening, viewpoint: in the field at eye level, a brick convent church and the sea far away, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 661 · `story/ort_bergen_ruegen_aufruhr.jpg` · 21:9
Verwendung: Bergen auf Rügen, in Aufruhr

```
Living nuns and fishermen flee down a grassy hill, skirts and nets flying, one looks back screaming; on the earth rampart above them skeletons carry an old wooden idol with several bearded faces on their shoulders. Dusk, viewpoint: on the slope at eye level, a brick convent church, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 662 · `story/ort_harzburg_ahnungslos.jpg` · 21:9
Verwendung: Harzburg, überrascht

```
A living charcoal burner and his wife sit in front of their hut, she cuts his hair with a pair of shears and both laugh; on the forest slope behind the hut, unnoticed, skeletons carry baskets of bones down the path. Evening, viewpoint: in front of the hut at eye level, a castle ruin on the mountain top, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 663 · `story/ort_harzburg_aufruhr.jpg` · 21:9
Verwendung: Harzburg, in Aufruhr

```
Living villagers run out of small wooden houses at the foot of a steep forested mountain, a man carries his old mother on his back, a goat jumps aside; an avalanche of skeletons rolls and runs down the slope behind the roofs. Dusk, viewpoint: on the village path at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```

#### Nr. 221 · `icons/merkmal_sturmangriff.png` · 1:1
Verwendung: Merkmal Sturmangriff

```
a lowered lance with a fluttering pennon, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 227 · `icons/wache_streife.png` · 1:1
Verwendung: Wache auf Streife

```
a lantern on a pole with footprints around it in a circle, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 250 · `icons/act_los.png` · 1:1
Verwendung: Los (Befehle ausführen)

```
a skeleton drummer beating a war drum, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 257 · `icons/act_abziehen.png` · 1:1
Verwendung: Abziehen

```
a closed city gate seen from outside, the army turning away, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

### Zweites Bild je Ort, zweite Runde (eingebaut 25.12.2026, Nr. 520–643)

#### Nr. 490 · `story/ort_amelinghausen_ahnungslos.jpg` · 21:9
Verwendung: Amelinghausen, überrascht

```
A living bearded medieval farmer in a linen smock and straw hat walks behind his wooden plough and two oxen, seen from behind, moving away from the viewer, his head bowed over the furrow, mouth closed, nothing in his mouth. Behind his back, close to the viewer, the top of an ancient burial mound in the field has cracked open and, unnoticed by him, a bony hand and a skull with a bronze circlet rise out of it. Morning, viewpoint: beside the burial mound at eye level, a small village with a church in the distance, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 499 · `story/ort_buxtehude_aufruhr.jpg` · 21:9
Verwendung: Buxtehude, in Aufruhr

```
Living harbour people flee from a narrow quay between brick houses, a fishwife hurls a basket at a skeleton climbing up a mooring rope, two dock men fight back with boat hooks, a man falls into the water. Skeletons climb out of the canal on all sides. Evening, viewpoint: on the quay at eye level, small sailing barges, gabled brick houses and a church tower behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 506 · `story/ort_unterluess_aufruhr.jpg` · 21:9
Verwendung: Unterlüß, in Aufruhr

```
Living charcoal burners in sooty smocks defend themselves with burning logs in both hands, sparks flying, back to back in front of a smoking charcoal kiln; skeletons with singed shrouds close in around them. Night, viewpoint: beside the kiln at eye level, dark trunks of a dense forest lit by the fire, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 511 · `story/ort_stade_ahnungslos.jpg` · 21:9
Verwendung: Stade, überrascht

```
Two living toll collectors in hats and cloaks bend over an open ledger on a barrel at a river quay and argue, one taps on the page with his finger. At the edge of the quay behind them, unnoticed, a row of skeletal hands and skulls comes up over the planks. Dusk, viewpoint: on the wooden quay at eye level, medieval warehouses and a church tower behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 517 · `story/ort_syke_aufruhr.jpg` · 21:9
Verwendung: Syke, in Aufruhr

```
Living hunters with crossbows and spears stand in a half circle in an oak forest with their hounds barking and pulling at the leashes, one has just shot, one winds his crossbow with trembling hands. Between the trunks a wide line of skeletons comes at them, bolts in their ribs. Morning mist, viewpoint: behind the hunters at eye level, great old oaks, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 520 · `story/ort_bremen_aufruhr.jpg` · 21:9
Verwendung: Bremen, in Aufruhr

```
Living dock workers and merchants flee over a river quay toward the city, crates and cloth bales tumble, a guard swings a halberd at skeletons climbing the landing stage. Grey morning, viewpoint: on the quay at eye level, tall gabled houses, two cathedral towers and a big stone statue of a knight behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 522 · `story/ort_dannenberg_aufruhr.jpg` · 21:9
Verwendung: Dannenberg, in Aufruhr

```
Living herdsmen drive panicking cattle toward a town, a boy is pulled up onto a horse, an old man stabs with a pitchfork at the undead behind the herd. Evening, viewpoint: on a marsh meadow at eye level, a thick round brick tower and small houses behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 523 · `story/ort_ratzeburg_ahnungslos.jpg` · 21:9
Verwendung: Ratzeburg, überrascht

```
Living canons in white habits stroll along a causeway over a lake, deep in conversation, faces turned to each other; under the clear water on both sides, unnoticed, skeletons walk beside them on the lake bottom. Calm evening, viewpoint: on the causeway in front of them at eye level, a Romanesque brick cathedral on an island behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 524 · `story/ort_neustadt_aufruhr.jpg` · 21:9
Verwendung: Neustadt am Rübenberge, in Aufruhr

```
Living castle servants run over a small bridge into a castle, a cook throws a pot, a guard bars the way with a spear against skeletons breaking out of the willow thicket. Dusk, viewpoint: at the bridge at eye level, a small moated castle and a river behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 525 · `story/ort_hannover_ahnungslos.jpg` · 21:9
Verwendung: Hannover, überrascht

```
Living masons on a scaffold of a church tower lay bricks and whistle, their eyes on their work; at the foot of the ladder behind them, unnoticed, a skeleton already puts its hand on the first rung, more stand in the shadow of the wall. Afternoon, viewpoint: on the ground beside the ladder looking up, a medieval brick town behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 526 · `story/ort_salzwedel_ahnungslos.jpg` · 21:9
Verwendung: Salzwedel, überrascht

```
Living councillors in fur-trimmed robes sit at a table and clink goblets, laughing at each other; in the dark window behind them, unnoticed, bare skulls press against the panes. Evening, viewpoint: inside a brick town hall at the end of the table at eye level, candlelight, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 527 · `story/ort_hagenow_ahnungslos.jpg` · 21:9
Verwendung: Hagenow, überrascht

```
Living villagers thresh grain with flails in a circle in front of a barn, all looking down at the sheaves; behind the wooden fence at their backs, unnoticed, a row of skulls looks over the top. Evening, viewpoint: in front of the threshers at eye level, a modest heath town with a church tower, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 528 · `story/ort_segeberg_aufruhr.jpg` · 21:9
Verwendung: Segeberg, in Aufruhr

```
Living miners rush out of a cave in a white gypsum rock, torches in hand, stumbling over each other, one turns and strikes with a pick at skeletons following out of the dark. Night, viewpoint: outside the cave mouth at eye level, a castle on top of the rock, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 529 · `story/ort_gifhorn_aufruhr.jpg` · 21:9
Verwendung: Gifhorn, in Aufruhr

```
Living carters whip their horses, a wagon has broken an axle and blocks the road, two men fight with whip and club against skeletons that climb on the load. Day, viewpoint: on the trade road at eye level, a castle on a hill behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 530 · `story/ort_delmenhorst_aufruhr.jpg` · 21:9
Verwendung: Delmenhorst, in Aufruhr

```
Living guards drop a portcullis in a castle gate, one skeleton is pinned underneath, others reach through the bars, a guard falls back with a cry. Dusk, viewpoint: inside the gate behind the guards at eye level, torchlight, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 531 · `story/ort_itzehoe_aufruhr.jpg` · 21:9
Verwendung: Itzehoe, in Aufruhr

```
Living cowherds run from a pasture, their cattle stampede with horns lowered straight through a line of skeletons, bones fly. Day, viewpoint: on the marsh pasture at eye level, a small town with a church on the horizon, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 532 · `story/ort_neumuenster_aufruhr.jpg` · 21:9
Verwendung: Neumünster, in Aufruhr

```
Living monks jump up from their choir stalls in horror, candles fall, one climbs over the desk, skeletons in old monk's habits walk in through the door in a row with burning candles. Night, viewpoint: inside a Romanesque choir at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 533 · `story/ort_gadebusch_ahnungslos.jpg` · 21:9
Verwendung: Gadebusch, überrascht

```
Living farmers stand in a queue in front of a tithe table and count coins into their hands, eyes on the money; the tax collector behind the table with a deep hood over his face is, unnoticed, a skeleton. Day, viewpoint: beside the table at eye level, a squat medieval brick church behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 534 · `story/ort_peine_ahnungslos.jpg` · 21:9
Verwendung: Peine, überrascht

```
Living archers sit on a low castle wall and string their bows, one tells a story with wide gestures, the others look at him; at the foot of the wall behind them, unnoticed, skeletons lie flat in the grass. Evening, viewpoint: outside the wall at eye level, a flag on a tower, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 535 · `story/ort_luebeck_aufruhr.jpg` · 21:9
Verwendung: Lübeck, in Aufruhr

```
Living merchants and porters run into a tall twin-towered brick gate, a crane drops its load, crossbowmen in the windows shoot down at skeletons that climb out of the river at the salt barns. Dusk, viewpoint: on the river bank at eye level, seven church spires behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 536 · `story/ort_kloetze_aufruhr.jpg` · 21:9
Verwendung: Klötze, in Aufruhr

```
Living foresters with axes fight among beech trunks against skeletons, one is pressed against a tree, another pulls him free, dogs bite into the bones. Dusk, viewpoint: in the forest at eye level, a small castle with a gate behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 537 · `story/ort_otterndorf_ahnungslos.jpg` · 21:9
Verwendung: Otterndorf, überrascht

```
Living marsh farmers sit in a row on the grass of a dike, eat bread and look out at the sea on the horizon; in the earth of the dike below them, unnoticed, skeletal hands push through the turf. Day, viewpoint: in front of the dike at eye level, a thatched farmhouse, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 538 · `story/ort_schwerin_aufruhr.jpg` · 21:9
Verwendung: Schwerin, in Aufruhr

```
Living fishermen row for their lives toward a castle island, oars splashing, skeletons hold on to the last boat, a man strikes at the fingers with an oar. Evening, viewpoint: on the lake at water level beside the boats, a castle with many towers on an island, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 539 · `story/ort_fallersleben_ahnungslos.jpg` · 21:9
Verwendung: Fallersleben, überrascht

```
Living women sit on a bench in front of a half-timbered house, shell peas and gossip, heads together; a skeleton steps on tiptoe through the garden gate behind them, unnoticed. Day, viewpoint: in the village street at eye level, thatched houses, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 540 · `story/ort_hildesheim_aufruhr.jpg` · 21:9
Verwendung: Hildesheim, in Aufruhr

```
Living canons flee through a Romanesque cloister, robes flying, one shields a golden chalice with his body, skeletons break through the thorns of a huge rose bush on the apse wall. Dusk, viewpoint: in the cloister at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 541 · `story/ort_wildeshausen_aufruhr.jpg` · 21:9
Verwendung: Wildeshausen, in Aufruhr

```
Living townsfolk on their way to church scatter over a heath, a priest swings a heavy cross, skeletons rise between the boulders of megalithic graves. Dusk, viewpoint: among the boulders at eye level, a large church behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 542 · `story/ort_stadthagen_ahnungslos.jpg` · 21:9
Verwendung: Stadthagen, überrascht

```
Living hunters rest around a small fire in a forest, roast a hare and look into the flames; between the trees behind them, unnoticed, dead eyes and skulls all around. Night, viewpoint: beside the fire at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 544 · `story/ort_diepholz_aufruhr.jpg` · 21:9
Verwendung: Diepholz, in Aufruhr

```
Living peat cutters run over a narrow plank road through a bog, one has broken in up to the waist and reaches out his arms, skeletons walk beside him on the moor without sinking. Misty morning, viewpoint: on the planks at eye level, a castle in the haze, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 545 · `story/ort_gardelegen_ahnungslos.jpg` · 21:9
Verwendung: Gardelegen, überrascht

```
Two living brewers in linen aprons taste beer from a ladle with closed eyes and smile; behind the copper kettles in the steam, unnoticed, stand skeletons. Night, viewpoint: in the brewery yard at eye level, wood fires, thatched timber-framed houses, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 546 · `story/ort_vechta_aufruhr.jpg` · 21:9
Verwendung: Vechta, in Aufruhr

```
Living peat cutters hurl burning peat bricks at the undead that come out of the smoke, sparks and embers, one beats out the flames on his sleeve. Dusk, viewpoint: on a moor road at eye level, a small castle behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 547 · `story/ort_ploen_ahnungslos.jpg` · 21:9
Verwendung: Plön, überrascht

```
A living fisherman dozes in his rowing boat, hat over his face, the line tied to his toe; around the boat, unnoticed, pale hands rise slowly out of the smooth lake. Early morning, viewpoint: close to the boat at water level, a castle on a peninsula in the mist, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 548 · `story/ort_oldenburg_ahnungslos.jpg` · 21:9
Verwendung: Oldenburg, überrascht

```
Living washerwomen beat linen on stones at a moat and sing, eyes on their work; on the reflection in the water, unnoticed, skeletons stand behind them on the bank. Day, viewpoint: from the water at water level, a moated castle with a flag, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 549 · `story/ort_alfeld_aufruhr.jpg` · 21:9
Verwendung: Alfeld, in Aufruhr

```
Living townsfolk slam a town gate shut, a woman squeezes through at the last moment with her child, a guard thrusts his spear through the gap at skeletons. Dusk, viewpoint: outside the gate at eye level, forested hills and a church, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 550 · `story/ort_wolfenbuettel_ahnungslos.jpg` · 21:9
Verwendung: Wolfenbüttel, überrascht

```
A living sentry on a castle tower blows on his cold hands and turns his back to the marsh; far below in the fog, unnoticed, hundreds of skulls stick out of the swamp water. Foggy morning, viewpoint: on the tower beside the sentry, looking down at the marsh, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 551 · `story/ort_kiel_ahnungslos.jpg` · 21:9
Verwendung: Kiel, überrascht

```
Two living merchants in fur caps haggle over a bale of furs on a pier, noses almost touching; in the white fog behind them, unnoticed, a row of tall skeletons wades toward the pier. Morning, viewpoint: on the pier in front of them at eye level, masts of single-masted cogs, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 552 · `story/ort_minden_ahnungslos.jpg` · 21:9
Verwendung: Minden, überrascht

```
Living market women drive geese and carts over a stone bridge into a town, talking; under the arches, unnoticed, skeletons cling to the stones like bats. Morning, viewpoint: from the river at water level looking at the bridge, a cathedral and two forested mountains, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 553 · `story/ort_rendsburg_ahnungslos.jpg` · 21:9
Verwendung: Rendsburg, überrascht

```
Two living guards in kettle hats play cards on the planks of a drawbridge, eyes on the cards; in the river below them, unnoticed, skulls look up between the piles. Grey day, viewpoint: at the bridge from the bank at water level, a castle on a river island, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 554 · `story/ort_wismar_ahnungslos.jpg` · 21:9
Verwendung: Wismar, überrascht

```
Living harbour men sit on barrels on a pier, mend a sail and laugh with bent heads; behind them, unnoticed, a ghost ship with torn sails and skeletons at the rail glides into the harbour without a sound. Dusk, viewpoint: on the pier in front of them at eye level, brick Gothic churches, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 555 · `story/ort_rinteln_aufruhr.jpg` · 21:9
Verwendung: Rinteln, in Aufruhr

```
Living ferry passengers scream and lean to one side of a crowded river boat, skeletons in floating coffins hook their fingers over the side, the ferryman strikes with his pole. Grey morning, viewpoint: in the water beside the boat at water level, a small walled town, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 556 · `story/ort_osterburg_aufruhr.jpg` · 21:9
Verwendung: Osterburg, in Aufruhr

```
A living miller pushes a sack of flour through the loft door onto skeletons below, white dust explodes, his helper kicks the ladder away. Evening, viewpoint: in front of the watermill at eye level, a cart beside it, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 557 · `story/ort_helmstedt_ahnungslos.jpg` · 21:9
Verwendung: Helmstedt, überrascht

```
Living monks walk in procession behind a golden reliquary, heads bowed, singing with half-closed eyes; the last four figures of the procession under their hoods are, unnoticed, skeletons. Dusk, viewpoint: beside the end of the procession at eye level, a Romanesque monastery church, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 558 · `story/ort_parchim_ahnungslos.jpg` · 21:9
Verwendung: Parchim, überrascht

```
Living guards warm their hands at a fire basket between two town towers and look into the embers; at the edge of the light behind them, unnoticed, skeletons creep past on all fours. Night, viewpoint: beside the fire at eye level, a wet road, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 559 · `story/ort_cloppenburg_ahnungslos.jpg` · 21:9
Verwendung: Cloppenburg, überrascht

```
A living rider waters his horse at a ford, bends down and washes his face; beside the horse's legs, unnoticed, a skull rises out of the brook while the horse rolls its eyes. Evening, viewpoint: at the ford at water level, a castle on a mound, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 560 · `story/ort_gandersheim_aufruhr.jpg` · 21:9
Verwendung: Stift Gandersheim, in Aufruhr

```
Living nuns flee through a Romanesque hall, benches fall over, a young nun throws a heavy book at a skeleton, another holds a burning candlestick in front of her. Candlelight, viewpoint: in the hall at eye level, a small wooden stage behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 561 · `story/ort_perleberg_aufruhr.jpg` · 21:9
Verwendung: Perleberg, in Aufruhr

```
Living townsfolk throw roof tiles, stools and buckets down from the windows of half-timbered houses onto skeletons that fill the market square below, a man bars his door. Rain, viewpoint: on the square at eye level, a tall stone statue of a knight, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 562 · `story/ort_einbeck_ahnungslos.jpg` · 21:9
Verwendung: Einbeck, überrascht

```
A living brewer taps a barrel by candlelight in a vaulted cellar, watches the jug fill and hums; in the dark arch behind him, unnoticed, skeletons sit on the barrels. Viewpoint: in the cellar beside the brewer at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 563 · `story/ort_stendal_ahnungslos.jpg` · 21:9
Verwendung: Stendal, überrascht

```
Two living guards lean asleep against each other in front of a town gate with two round towers, chins on their chests; skeletons walk past them on tiptoe into the open gate, unnoticed. Night, viewpoint: in front of the gate at eye level, a lantern on the ground, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 564 · `story/ort_seesen_ahnungslos.jpg` · 21:9
Verwendung: Seesen, überrascht

```
Living merchants with packhorses walk along a road toward a town and count their coins; the last three packhorses are led by hooded skeletons, unnoticed. Evening, viewpoint: beside the end of the caravan at eye level, a castle on a hill, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 565 · `story/ort_haldensleben_ahnungslos.jpg` · 21:9
Verwendung: Haldensleben, überrascht

```
Living foot soldiers sit in front of a town wall and polish their helmets, heads bent, joking; in the tall grain right behind them, unnoticed, a line of spear points and skulls. Evening, viewpoint: in front of the soldiers at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 566 · `story/ort_jever_ahnungslos.jpg` · 21:9
Verwendung: Jever, überrascht

```
Living Frisian peasants stand on a dike with their backs to the sea and watch two rams fighting, cheering; behind them on the mudflats, unnoticed, the undead come closer in a long line. Grey day, viewpoint: on the land side in front of them at eye level, a small castle at the side, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 567 · `story/ort_goslar_aufruhr.jpg` · 21:9
Verwendung: Goslar, in Aufruhr

```
Living miners in hoods storm out of a mine entrance and run downhill, lamps swinging, one swings a hammer at skeletons in rotten miners' clothes behind him. Dusk, viewpoint: at the mine entrance at eye level, a rich town with many towers in the valley, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 568 · `story/ort_tangermuende_aufruhr.jpg` · 21:9
Verwendung: Tangermünde, in Aufruhr

```
A living boatman pushes a skeleton off his rowing boat with the oar, his passengers huddle together screaming, dozens of undead wade toward them. Evening, viewpoint: on the Elbe at water level, a brick castle and town on the high bank, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 569 · `story/ort_schleswig_aufruhr.jpg` · 21:9
Verwendung: Schleswig, in Aufruhr

```
Living fishwives and monks flee along a shore toward a cathedral, a fish rack collapses, Viking skeletons with round shields and axes jump out of a rotten longship. Dusk, viewpoint: on the beach at eye level, a long narrow sea inlet, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 570 · `story/ort_northeim_aufruhr.jpg` · 21:9
Verwendung: Northeim, in Aufruhr

```
A living priest and an altar boy run up the steps of a crypt, the boy looks back crying, stone lids slide off the tombs and the dead sit up and reach out. Torchlight, viewpoint: in the crypt at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 571 · `story/ort_herford_ahnungslos.jpg` · 21:9
Verwendung: Herford, überrascht

```
Living canonesses embroider a large cloth in a courtyard, heads bent over their needles, smiling; through the iron gate behind them, unnoticed, skeletons watch, their fingers on the bars. Afternoon, viewpoint: in front of the women at eye level, a Romanesque church, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 572 · `story/ort_lemgo_aufruhr.jpg` · 21:9
Verwendung: Lemgo, in Aufruhr

```
Living weavers barricade the door of a workshop with a loom, threads tear, a woman holds shears like a dagger, skeletal arms break through the window. Night, viewpoint: inside the workshop at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 574 · `story/ort_guestrow_aufruhr.jpg` · 21:9
Verwendung: Güstrow, in Aufruhr

```
Living worshippers climb over the benches of a dark church to get out, a sacristan holds a cross in front of him, a skeletal prince steps out of his opened tomb. Night, viewpoint: in the nave at eye level, candles, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 575 · `story/ort_osnabrueck_aufruhr.jpg` · 21:9
Verwendung: Osnabrück, in Aufruhr

```
Living pilgrims shield a golden shrine with their bodies, one prays loudly with outstretched arms, one beats with his staff at skeletons creeping out of the crypt arches. Night, viewpoint: beside the shrine at eye level, golden light, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 576 · `story/ort_burg_ahnungslos.jpg` · 21:9
Verwendung: Burg, überrascht

```
Living cloth makers stretch long white cloths on wooden frames in a meadow and chat; behind the sheets, in the low sun, unnoticed, the shadows of skeletons show on the linen. Evening, viewpoint: in front of the cloths at eye level, a town with church towers, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 577 · `story/ort_osterode_aufruhr.jpg` · 21:9
Verwendung: Osterode, in Aufruhr

```
Living mill workers run from the mills on a river, a woman stumbles in the shallow water, a man drags her on, undead with dripping rags close behind. Day, viewpoint: in the river bed at eye level, a small town with a church under hills, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 578 · `story/ort_corvey_ahnungslos.jpg` · 21:9
Verwendung: Kloster Corvey, überrascht

```
Living monks sit in a row at writing desks and copy books, noses close to the parchment; the last scribe in the row under his hood is, unnoticed, a skeleton who also writes. Evening light through round-arched windows, viewpoint: along the desks at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 579 · `story/ort_ilsenburg_aufruhr.jpg` · 21:9
Verwendung: Ilsenburg, in Aufruhr

```
Living monks pour hot soup and throw stones from a monastery wall, one has lost his balance and is held by the belt, skeletons stand on each other's shoulders below. Dusk, viewpoint: on top of the wall at eye level, a high dark mountain behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 580 · `story/ort_genthin_aufruhr.jpg` · 21:9
Verwendung: Genthin, in Aufruhr

```
A living reed cutter stands in his flat boat and swings his sickle wildly at skeletal hands that pull at the boat from all sides, his mouth open in a scream. Misty morning, viewpoint: in the reeds at water level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 581 · `story/ort_oschersleben_aufruhr.jpg` · 21:9
Verwendung: Oschersleben, in Aufruhr

```
Living farmers flee over a narrow causeway through a marsh toward a castle, a cart sinks at the edge, birds fly up, skeletons walk behind them out of the reeds. Evening, viewpoint: on the causeway at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 583 · `story/ort_doberan_ahnungslos.jpg` · 21:9
Verwendung: Kloster Doberan, überrascht

```
Living Cistercian monks in white habits kneel in a herb garden and smell a bunch of herbs together, smiling; in the open church door behind them, unnoticed, a skeletal prince with a coronet. Dusk, viewpoint: in the herb garden at eye level, a tall brick abbey church, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 584 · `story/ort_wernigerode_ahnungslos.jpg` · 21:9
Verwendung: Wernigerode, überrascht

```
Living neighbours lean out of the windows of a narrow half-timbered street and chat across to each other, laughing; down in the dark street below them, unnoticed, skeletons walk close to the walls. Evening, viewpoint: in the street at eye level looking up, a castle on a hill, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 588 · `story/ort_aurich_ahnungslos.jpg` · 21:9
Verwendung: Aurich, überrascht

```
A living Frisian chieftain in a fur cloak sits in front of his brick tower house and sharpens his sword, eyes on the blade; behind the corner of the house, unnoticed, skeletons wait. Grey day, viewpoint: in front of him at eye level, a flat heath plain, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 589 · `story/ort_rathenow_ahnungslos.jpg` · 21:9
Verwendung: Rathenow, überrascht

```
Two living fishermen in a boat pull up a fish trap and argue whose turn it is, looking at each other; in the trap between them, unnoticed, lies a skull with open jaws. Morning, viewpoint: in the boat at eye level, a small town with a church, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 590 · `story/ort_rostock_ahnungslos.jpg` · 21:9
Verwendung: Rostock, überrascht

```
A living fisherman in a wool cap hangs herrings on a rack, his back to the smoke, whistling; in the thick white smoke behind him, unnoticed, stand the outlines of skeletons. Evening, viewpoint: in front of him at eye level, tall church towers above the smoke, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 591 · `story/ort_wittstock_ahnungslos.jpg` · 21:9
Verwendung: Wittstock, überrascht

```
A living bishop with a small escort rides slowly through a castle gate, blessing the children on the roadside, all eyes on him; the last riders of his escort under their hoods are, unnoticed, skeletons. Dusk, viewpoint: at the gate at eye level, a tall round keep, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 592 · `story/ort_quedlinburg_aufruhr.jpg` · 21:9
Verwendung: Quedlinburg, in Aufruhr

```
Living canonesses run up a long steep stone stairway to a church, skirts gathered, the abbess at the top stretches out her hand to them, skeletons follow only a few steps behind. Dusk, viewpoint: on the stairway at eye level looking up, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 593 · `story/ort_muenden_aufruhr.jpg` · 21:9
Verwendung: Münden, in Aufruhr

```
Living merchants and boatmen fight on a landing stage with boat hooks and barrels against skeletons that unload themselves from wooden boats, a fat merchant falls backwards into a pile of cloth. Day, viewpoint: on the landing at eye level, half-timbered gables, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 594 · `story/ort_brandenburg_aufruhr.jpg` · 21:9
Verwendung: Brandenburg, in Aufruhr

```
Living monks and soldiers defend the bank of a cathedral island with long poles, pushing skeletons back into the river, one monk is dragged in by his robe. Evening, viewpoint: on the bank at eye level, a big brick cathedral behind a wall, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 595 · `story/ort_paderborn_ahnungslos.jpg` · 21:9
Verwendung: Paderborn, überrascht

```
A living woman in a headscarf fills her clay jug at a clear spring pool and smiles at her reflection; beside her reflection, unnoticed, a skull looks up from the bottom. Morning, viewpoint: at the edge of the pool at water level, a cathedral with a massive tower, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 596 · `story/ort_waren_aufruhr.jpg` · 21:9
Verwendung: Waren, in Aufruhr

```
Living fishermen drag their boats up a beach in panic, one boat still in the water is boarded by skeletons, a man jumps out of it. Dusk, viewpoint: on the shore at eye level, a vast lake with no far shore, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 597 · `story/ort_emden_ahnungslos.jpg` · 21:9
Verwendung: Emden, überrascht

```
Living sailors sit in a circle on a harbour quay, drink and sing, arms around each other's shoulders; behind them in the mist, unnoticed, a glowing ghost ship lies at the quay and lowers its gangplank. Night, viewpoint: on the quay in front of them at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 598 · `story/ort_belzig_ahnungslos.jpg` · 21:9
Verwendung: Belzig, überrascht

```
A living sentry on a castle tower eats an apple and carves his name into the battlement; far behind him on the wide plain, unnoticed, a long column of undead comes nearer. Evening, viewpoint: on the tower beside him at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 599 · `story/ort_nordhausen_ahnungslos.jpg` · 21:9
Verwendung: Nordhausen, überrascht

```
Living burghers paint a tall wooden statue of a knight on a market square, brushes in hand, looking up at it; between the onlookers behind them, unnoticed, stand hooded skeletons. Day, viewpoint: on the square at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 600 · `story/ort_bernburg_aufruhr.jpg` · 21:9
Verwendung: Bernburg, in Aufruhr

```
Living castle servants roll barrels and stones down a cliff path at climbing skeletons, one barrel bursts, a guard shouts from the wall. Evening, viewpoint: on the cliff path at eye level, a river far below, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 601 · `story/ort_lehnin_aufruhr.jpg` · 21:9
Verwendung: Kloster Lehnin, in Aufruhr

```
Living monks flee along a brick cloister walk toward the viewer, one drops a small lead box, the crowned lich with a bare skull face walks after them without haste. Dusk, viewpoint: in the arcade at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 602 · `story/ort_neuruppin_ahnungslos.jpg` · 21:9
Verwendung: Neuruppin, überrascht

```
Living people sit on church benches, some asleep, some looking up at the preacher in the pulpit; in the last row behind them, unnoticed, sit skeletons with folded hands. Day, viewpoint: in the side aisle at eye level beside the last row, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 603 · `story/ort_muenster_ahnungslos.jpg` · 21:9
Verwendung: Münster, überrascht

```
Living knights with crosses on their shields kneel on a cathedral square with bowed heads and receive a blessing; at the edge of the square behind them, unnoticed, the dead fill the arcades. Dusk, viewpoint: on the square in front of the knights at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 604 · `story/ort_nauen_ahnungslos.jpg` · 21:9
Verwendung: Nauen, überrascht

```
Living farmers dig a drainage ditch, backs bent, all looking down into the mud; behind them on the horizon of the flat moor, unnoticed, a long dark line of undead. Grey day, viewpoint: in the ditch in front of them at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 605 · `story/ort_treuenbrietzen_ahnungslos.jpg` · 21:9
Verwendung: Treuenbrietzen, überrascht

```
Living townsfolk dance around a maypole on a market square, laughing, hands joined; among the musicians on the platform behind them, unnoticed, plays a skeleton with a fiddle. Evening, viewpoint: on the square at eye level, a church, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 606 · `story/ort_mansfeld_aufruhr.jpg` · 21:9
Verwendung: Mansfeld, in Aufruhr

```
Living smelters run from glowing furnaces, one hurls a shovel of red-hot slag at skeletons that climb down a black slag heap. Night, viewpoint: at the furnace at eye level, a castle on a hill, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 607 · `story/ort_demmin_aufruhr.jpg` · 21:9
Verwendung: Demmin, in Aufruhr

```
Living boatmen and burghers cut the ropes of a floating bridge in desperate haste while skeletons already run over it toward them. Dusk, viewpoint: at the end of the bridge at eye level, a walled town between rivers, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 608 · `story/ort_koethen_ahnungslos.jpg` · 21:9
Verwendung: Köthen, überrascht

```
Three living reapers in linen shirts mow wheat in a row with bent backs; behind them, unnoticed, skeletons mow in the same rhythm with their own scythes. Summer evening, viewpoint: in the wheat in front of them at eye level, a small castle, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 609 · `story/ort_dessau_aufruhr.jpg` · 21:9
Verwendung: Dessau, in Aufruhr

```
Living charcoal carriers and a hunter climb up an old oak in panic, one is held by the foot, skeletons gather around the trunk. Dusk, viewpoint: on the forest floor at eye level, huge old oaks, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 610 · `story/ort_muehlhausen_ahnungslos.jpg` · 21:9
Verwendung: Mühlhausen, überrascht

```
Living burghers in kettle hats sit in the space between two town walls and throw dice, eyes on the ground; on the top of the wall above them, unnoticed, skulls look down. Dusk, viewpoint: between the walls at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 613 · `story/ort_eisleben_ahnungslos.jpg` · 21:9
Verwendung: Eisleben, überrascht

```
A living bearded miner sits in a low tunnel and eats bread by the light of a small open oil lamp, eyes closed with fatigue; in the crack of the rock wall behind his head, unnoticed, a skeletal eye socket and fingers. Viewpoint: in the tunnel at eye level, timber props, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 614 · `story/ort_potsdam_aufruhr.jpg` · 21:9
Verwendung: Potsdam, in Aufruhr

```
Two living bearded fishermen stumble backwards over their nets on a lake shore, one throws the net over a skeleton, the other crawls away on all fours. Morning, viewpoint: on the shore at eye level, a small wooden castle and thatched huts, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 616 · `story/ort_jueterbog_ahnungslos.jpg` · 21:9
Verwendung: Jüterbog, überrascht

```
Living burghers on top of a town gate share a jug of beer and look at each other laughing; on the road below, unnoticed, skeletons stand pressed against the gate. Evening, viewpoint: in front of the gate at eye level looking up, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 617 · `story/ort_stralsund_aufruhr.jpg` · 21:9
Verwendung: Stralsund, in Aufruhr

```
Living defenders on a harbour wall throw torches down on rowing boats full of skeletons, one boat burns, a man drags a wounded one away. Night, viewpoint: on the wall at eye level, magnificent brick gables, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 618 · `story/ort_neubrandenburg_aufruhr.jpg` · 21:9
Verwendung: Neubrandenburg, in Aufruhr

```
Living guards in small half-timbered watch houses on a round town wall beat on gongs and shoot arrows, women pass buckets of stones, a sea of spears and torn banners in front of the gate. Dusk, viewpoint: on the wall at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 619 · `story/ort_spandau_aufruhr.jpg` · 21:9
Verwendung: Spandau, in Aufruhr

```
Living guards roll barrels against the inner side of a castle gate, the wood splinters, skeletal hands reach through, a cook stands ready with a cleaver. Torchlight, viewpoint: inside the gate at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 620 · `story/ort_greifswald_aufruhr.jpg` · 21:9
Verwendung: Greifswald, in Aufruhr

```
Living barge men jump from their boat into the river, on the towpath skeletons pull the rope of the barge toward them hand over hand. Grey day, viewpoint: on the river at water level, brick churches behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 621 · `story/ort_halle_ahnungslos.jpg` · 21:9
Verwendung: Halle, überrascht

```
Living salt workers carry baskets of white salt in a long row, sweating, eyes on the ground; two carriers in the row are, unnoticed, skeletons with salt baskets on their backs. Day, viewpoint: in the salt works yard at eye level, brine wells with large wheels, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 622 · `story/ort_berlin_ahnungslos.jpg` · 21:9
Verwendung: Berlin, überrascht

```
Living fishermen sell eels from their boats under a wooden bridge, haggling with raised fingers; on the bridge above them, unnoticed, a column of skeletons marches past. Dawn, viewpoint: on the river at water level, two small brick towns, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 623 · `story/ort_delitzsch_aufruhr.jpg` · 21:9
Verwendung: Delitzsch, in Aufruhr

```
A living guard in a kettle hat falls backwards from an ox cart full of grain sacks, skeletons slit the sacks open from inside and climb out, the oxen bolt. Day, viewpoint: in the town gate at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 624 · `story/ort_templin_ahnungslos.jpg` · 21:9
Verwendung: Templin, überrascht

```
Living guards sit in a half-timbered watch house on a town wall and roast sausages over a fire basket; on the outside of the wall, unnoticed, a chain of skeletons climbs up. Evening, viewpoint: outside at the height of the wall, looking at both sides, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 625 · `story/ort_merseburg_aufruhr.jpg` · 21:9
Verwendung: Merseburg, in Aufruhr

```
Living canons run down a stone stairway from a cathedral, one turns and reads loudly from an old book with a raised hand, skeletons on the lower steps cover their skulls. Dusk, viewpoint: on the stairway at eye level, four towers, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 626 · `story/ort_anklam_ahnungslos.jpg` · 21:9
Verwendung: Anklam, überrascht

```
A living gatekeeper sits asleep in the window of a brick gate tower, a jug in his arm; below, unnoticed, a crowned lich with a bare skull face turns the key in the lock of the gate. Night, viewpoint: in front of the gate at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 627 · `story/ort_bernau_ahnungslos.jpg` · 21:9
Verwendung: Bernau, überrascht

```
Living townsmen stir a big brewing kettle on top of a gate tower and taste with a spoon, looking pleased; at the foot of the tower, unnoticed, skeletons lean a ladder against the wall. Evening, viewpoint: outside at half height of the tower, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 628 · `story/ort_wolgast_aufruhr.jpg` · 21:9
Verwendung: Wolgast, in Aufruhr

```
Living castle people pull up a rope ladder and throw stones from an island castle at skeletons walking out of the water, a horse rears in the gate. Evening, viewpoint: on the shore in front of the gate at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 629 · `story/ort_herzberg_aufruhr.jpg` · 21:9
Verwendung: Herzberg, in Aufruhr

```
Living townsfolk on a river bank scream and point at the water, a woman drops her laundry, hundreds of skulls drift toward them and the first skeletons stand up in the shallows. Dusk, viewpoint: on the bank at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 630 · `story/ort_koenigswusterhausen_ahnungslos.jpg` · 21:9
Verwendung: Wusterhausen, überrascht

```
A living nobleman in a fur-trimmed coat aims with a crossbow at a boar, one eye closed, holding his breath; behind him in the reeds, unnoticed, a pack of skeletal hounds waits to jump. Morning, viewpoint: beside him at eye level, a hunting lodge, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 631 · `story/ort_torgau_ahnungslos.jpg` · 21:9
Verwendung: Torgau, überrascht

```
A living ferryman with a long pole pushes his wooden ferry over a river, his back to his passengers, and tells a story to the air; the passengers behind him in hooded cloaks are, unnoticed, skeletons. Evening, viewpoint: in front of the ferry at water level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 632 · `story/ort_leipzig_ahnungslos.jpg` · 21:9
Verwendung: Leipzig, überrascht

```
Living merchants haggle over cloth and furs at a busy market, everyone looking at the goods; between the stalls, unnoticed, hooded skeletons stand and wait among the buyers. Noon, viewpoint: on the market square at eye level, half-timbered houses, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 634 · `story/ort_prenzlau_ahnungslos.jpg` · 21:9
Verwendung: Prenzlau, überrascht

```
Living townsfolk stand on a market square with their heads tilted back and admire the lacelike brick gable of a large church, a guide points upward; behind the group, unnoticed, skeletons in shrouds. Dusk, viewpoint: in front of the group at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 635 · `story/ort_eberswalde_ahnungslos.jpg` · 21:9
Verwendung: Eberswalde, überrascht

```
A living bearded smith in a leather apron hammers a glowing horseshoe, eyes on the sparks; in the red light behind him in the forge, unnoticed, skeletons stand along the wall. Night, viewpoint: in front of the anvil at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 636 · `story/ort_chorin_ahnungslos.jpg` · 21:9
Verwendung: Kloster Chorin, überrascht

```
Living monks sit at a long refectory table and spoon soup in silence, eyes on their bowls; through the tall Gothic windows behind them, unnoticed, skulls look in. Dusk, viewpoint: along the table at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 637 · `story/ort_pasewalk_aufruhr.jpg` · 21:9
Verwendung: Pasewalk, in Aufruhr

```
Living shepherds and a pedlar flee over an old battlefield, the pedlar's pack bursts open, dead knights in rusted armour rise out of the grass around them. Grey morning, viewpoint: on the battlefield at eye level, a small town, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 638 · `story/ort_strausberg_aufruhr.jpg` · 21:9
Verwendung: Strausberg, in Aufruhr

```
Living fishermen turn their boat around in panic, one stands and points, the other rows, along the whole shore under dark trees stand skeletons that now step into the water. Evening, viewpoint: in the boat at eye level, a town on the far shore, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 639 · `story/ort_angermuende_ahnungslos.jpg` · 21:9
Verwendung: Angermünde, überrascht

```
A living friar with a shaved head sits on a jetty and feeds ducks from his begging bowl, smiling; in the reeds behind the ducks, unnoticed, skulls between the stalks. Dusk, viewpoint: beside the jetty at water level, a small town with a monastery church, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 640 · `story/ort_luebben_aufruhr.jpg` · 21:9
Verwendung: Lübben, in Aufruhr

```
Three living women in white headscarves and aprons jump into a wooden punt and push off, one beats with a paddle at skeletons that grab at the boat, loaves of bread float in the water. Morning mist, viewpoint: on the narrow channel at water level, thatched log houses, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 641 · `story/ort_fuerstenwalde_ahnungslos.jpg` · 21:9
Verwendung: Fürstenwalde, überrascht

```
A living old bishop with a white beard and a mitre sits asleep on golden chests in an open wagon, his mouth open; the driver on the box in front of him under his hood is, unnoticed, a skeleton. Day, viewpoint: beside the wagon at eye level, a town with a cathedral, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 642 · `story/ort_meissen_aufruhr.jpg` · 21:9
Verwendung: Meißen, in Aufruhr

```
Living vine growers flee up steep terraces toward a castle, baskets of grapes roll down, a man pushes a wall of loose stones onto skeletons below him. Dusk, viewpoint: on the terraces at eye level, an unfinished Gothic cathedral, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 643 · `story/ort_dresden_aufruhr.jpg` · 21:9
Verwendung: Dresden, in Aufruhr

```
Living toll men pull a cart across the end of a stone arch bridge as a barrier, one runs to ring a bell, out of the fog marches a long column of skeletons with spears. Foggy morning, viewpoint: behind the barrier at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 518 · `story/ort_hitzacker_aufruhr.jpg` · 21:9
Verwendung: Hitzacker, in Aufruhr

```
Living grape pickers throw down their baskets and run down between the rows of vines, grapes trampled underfoot, a woman stabs with a pruning knife at a hand that holds her skirt; everywhere skeletons break out of the earth between the vines. Evening, viewpoint: in the vineyard on a slope at eye level, a wide river and a small town below, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```
(eingebaut ist ein zweiter Anlauf mit kürzerem Prompt)

#### Nr. 521 · `story/ort_oldesloe_aufruhr.jpg` · 21:9
Verwendung: Oldesloe, in Aufruhr

```
Living salt boilers fling ladles of boiling brine at skeletons that push through the door of a salt works, steam everywhere, one worker crawls under a trough. Night, viewpoint: inside the wooden boiling house at eye level, long iron pans over fires, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```
(eingebaut ist ein zweiter Anlauf mit kürzerem Prompt)

#### Nr. 543 · `story/ort_braunschweig_aufruhr.jpg` · 21:9
Verwendung: Braunschweig, in Aufruhr

```
Living burghers with spears and lids of barrels as shields stand back to back around the pedestal of a bronze lion statue, skeletons press on them from all sides. Night, torchlight, viewpoint: on the cobbled castle square at eye level, a cathedral behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```
(eingebaut ist ein zweiter Anlauf mit kürzerem Prompt)

#### Nr. 573 · `story/ort_havelberg_aufruhr.jpg` · 21:9
Verwendung: Havelberg, in Aufruhr

```
Living canons ring a bell with all their strength, two hang on the rope at once, others carry benches to the cathedral door, which bends under blows from outside. Night, viewpoint: inside the tower hall at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```
(eingebaut ist ein zweiter Anlauf mit kürzerem Prompt)

#### Nr. 582 · `story/ort_husum_aufruhr.jpg` · 21:9
Verwendung: Husum, in Aufruhr

```
Living islanders run before the rising tide over the mudflats toward a dike, children on their shoulders, behind them a long line of drowned dead with a bell. Stormy evening, viewpoint: on the mudflats at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```
(eingebaut ist ein zweiter Anlauf mit kürzerem Prompt)

#### Nr. 585 · `story/ort_bielefeld_aufruhr.jpg` · 21:9
Verwendung: Bielefeld, in Aufruhr

```
Living bleachers run over long white strips of linen, one is tangled in the cloth and falls, skeletons pull at the other end. Morning, viewpoint: on the bleaching meadow at eye level, a castle on a forested ridge, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```
(eingebaut ist ein zweiter Anlauf mit kürzerem Prompt)

#### Nr. 587 · `story/ort_halberstadt_aufruhr.jpg` · 21:9
Verwendung: Halberstadt, in Aufruhr

```
Living clerics and townsfolk press into the bright door of a Gothic cathedral, a deacon pulls the last ones in by the arms, skeletons stop at the edge of the light with raised arms. Night, viewpoint: on the cathedral square at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```
(eingebaut ist ein zweiter Anlauf mit kürzerem Prompt)

#### Nr. 611 · `story/ort_sangerhausen_aufruhr.jpg` · 21:9
Verwendung: Sangerhausen, in Aufruhr

```
Living ploughmen abandon plough and oxen and run toward a town, hats flying, a line of skeletons with spears marches over the furrows behind them. Evening, viewpoint: on the field at eye level, a town with a church below a forested castle hill, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```
(eingebaut ist ein zweiter Anlauf mit kürzerem Prompt)

#### Nr. 612 · `story/ort_barth_aufruhr.jpg` · 21:9
Verwendung: Barth, in Aufruhr

```
Living reed cutters paddle frantically between reeds, one boat has capsized, a man clings to it, skeletons push their punts out of the mist. Morning, viewpoint: at water level, a tall church tower, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```
(eingebaut ist ein zweiter Anlauf mit kürzerem Prompt)

#### Nr. 615 · `story/ort_wittenberg_ahnungslos.jpg` · 21:9
Verwendung: Wittenberg, überrascht

```
A living ferryman poles his raft across a wide river and looks ahead to the far bank, whistling; at the back edge of the raft, unnoticed, skeletons pull themselves up. Day, viewpoint: beside the raft at water level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```
(eingebaut ist ein zweiter Anlauf mit kürzerem Prompt)

#### Nr. 633 · `story/ort_weissenfels_aufruhr.jpg` · 21:9
Verwendung: Weißenfels, in Aufruhr

```
Living guards cut the ropes of a hoist on a white cliff, a basket full of skeletons falls into the depth, one guard is held by the wrist from below. Dusk, viewpoint: at the cliff edge at eye level, a river far below, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription
```
(eingebaut ist ein zweiter Anlauf mit kürzerem Prompt)

### Zweites Bild je Ort, erste Runde (eingebaut 25.12.2026, Nr. 483–519)

#### Nr. 483 · `story/ort_undeloh_ahnungslos.jpg` · 21:9
Verwendung: Undeloh, überrascht

```
A living shepherd sits on a boulder with his back to the viewer's right side, carves a stick with his knife and hums, his dog asleep at his feet; he looks down at his work. Far behind his back, unnoticed, skeletons rise silently out of the heather one after another. Dusk, viewpoint: on a sandy track in the heather at eye level, a tiny heath village with a small fieldstone church, a separate wooden bell tower and thatched farmhouses behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 484 · `story/ort_egestorf_ahnungslos.jpg` · 21:9
Verwendung: Egestorf, überrascht

```
Living villagers in linen clothes carry baskets and firewood home and chat with each other under a wooden bell tower, their faces turned to each other; a man yawns in a doorway. Nobody looks toward the dark fence in the foreground, where three skeletons crouch and wait. Evening, viewpoint: behind the crouching skeletons at eye level, looking into a heath village with half-timbered houses, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 485 · `story/ort_schneverdingen_aufruhr.jpg` · 21:9
Verwendung: Schneverdingen, in Aufruhr

```
A living beekeeper in a hooded smock hurls a burning straw beehive at skeletons that come at him along a sandy path; a dense swarm of bees whirls around the bones, a second beekeeper runs away with his arms over his head. Afternoon, viewpoint: beside the row of straw beehives at eye level, blooming heath to the horizon, a few farmhouses behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 486 · `story/ort_bispingen_aufruhr.jpg` · 21:9
Verwendung: Bispingen, in Aufruhr

```
Living villagers flee screaming from a stone-strewn field, a stone cart is overturned, an old man swings a crowbar at skeletons that push up between the boulders and grab at ankles. Grey day, viewpoint: in the field at eye level, a small fieldstone church on a rise behind them, its door just being slammed shut by a priest, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 487 · `story/ort_hanstedt_ahnungslos.jpg` · 21:9
Verwendung: Hanstedt, überrascht

```
Two living woodcutters sit side by side on a felled trunk with their backs to the forest, share bread and a jug and laugh, their axes stuck in the stump. Directly behind them, unnoticed, pale skulls look out from between the dark tree trunks. Dusk, viewpoint: in front of the two men at eye level in a clearing, a woodpile beside them, dense forest behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 488 · `story/ort_salzhausen_aufruhr.jpg` · 21:9
Verwendung: Salzhausen, in Aufruhr

```
A living woman at a stone well throws her bucket at a skeleton and screams, water splashing, her headscarf flying; behind her other villagers run uphill toward a church, dragging children by the hand. More skeletons come out of the bushes around the well. Afternoon, viewpoint: beside the well at eye level, a village with a church in gently rolling land behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 489 · `story/ort_tostedt_aufruhr.jpg` · 21:9
Verwendung: Tostedt, in Aufruhr

```
Living travellers and pilgrims scramble away from a table in front of a roadside inn, benches and jugs overturned, a pilgrim strikes out with his staff, the innkeeper drags her child through the door. A column of skeletons with the crowned lich at its head has reached the table. Evening, viewpoint: beside the inn at eye level, timber-framed houses, the setting sun behind the dead, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 491 · `story/ort_soltau_ahnungslos.jpg` · 21:9
Verwendung: Soltau, überrascht

```
A living shepherd walks at the head of his flock of horned heath sheep toward a small town, tired, his eyes on the path in front of him, his crook over his shoulder. At the very end of the flock, unnoticed, skeletons walk on all fours among the last sheep with fleeces over their backs. Dusk, viewpoint: beside the end of the flock at eye level, a watermill and a church tower behind thatched roofs ahead, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 492 · `story/ort_munster_aufruhr.jpg` · 21:9
Verwendung: Munster, in Aufruhr

```
Living townsfolk pile carts and barrels into a barricade across a sandy village street in a storm wind and shout to each other, cloaks torn by the wind; men with flails and bows stand ready behind it, one points outward with a stretched arm. Out of the blowing sand a line of ragged undead leans against the wind and comes toward them. Grey stormy day, viewpoint: behind the barricade at eye level among the defenders, a small town with a church behind the sand, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 493 · `story/ort_visselhoevede_aufruhr.jpg` · 21:9
Verwendung: Visselhövede, in Aufruhr

```
A living gravedigger smashes his spade into a skeleton that climbs out of an open grave, his face twisted with fear; his companion has fallen backwards over the heap of earth and crawls away, a skeletal hand holds his boot. Around them more graves break open. Grey morning, viewpoint: at the edge of the open grave at eye level, a church with a pointed tower and bare trees behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 494 · `story/ort_ebstorf_ahnungslos.jpg` · 21:9
Verwendung: Kloster Ebstorf, überrascht

```
Three living nuns kneel in prayer in a row with their eyes closed, facing an altar with candles on the left. Far behind their backs, unnoticed, the crowned lich with a bare skull face stands in a half-open door on the right and looks at a huge round medieval world map on the wall. Night, viewpoint: in a vaulted convent hall at eye level from the side, the map is a medieval circle map with tiny towers and beasts and the head of Christ at the top edge, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 495 · `story/ort_bergen_aufruhr.jpg` · 21:9
Verwendung: Bergen, in Aufruhr

```
Living villagers defend a churchyard wall: men and women with scythes and torches strike at skeletons that climb over it from both sides, a boy rings a hand bell with all his strength. Stormy evening, viewpoint: inside the churchyard among the defenders at eye level, a windmill and a church tower behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 496 · `story/ort_fallingbostel_ahnungslos.jpg` · 21:9
Verwendung: Fallingbostel, überrascht

```
A living miller stands in the open door of his watermill, wipes his hands on his apron and looks up at the sky to judge the weather, his wife beside him feeds chickens, her back turned to the river. Below them, unnoticed, only the tops of skulls stick out of the foaming water at the foot of a small weir. Morning, viewpoint: on the river bank below the weir at water level, the turning mill wheel, a village church behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 497 · `story/ort_bienenbuettel_ahnungslos.jpg` · 21:9
Verwendung: Bienenbüttel, überrascht

```
A living carter sits half asleep on the seat of his loaded wagon, the reins slack in his hands, his chin on his chest; his horse trots over a small wooden bridge. Under the bridge, unnoticed, skeletons hang from the beams and look up between the planks. Afternoon, viewpoint: on the river bank beside the bridge at water level, a village with a church behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 498 · `story/ort_hermannsburg_ahnungslos.jpg` · 21:9
Verwendung: Hermannsburg, überrascht

```
Living boys sit on a river bank with fishing rods, their feet in the water, and laugh at a joke, looking at each other. In the brown water right in front of their feet, unnoticed by them, pale skulls look up from below the surface. Summer afternoon, viewpoint: from the water at water level, looking up at the boys on the bank, a village with a church behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 500 · `story/ort_medingen_aufruhr.jpg` · 21:9
Verwendung: Kloster Medingen, in Aufruhr

```
Living nuns run across a convent courtyard at night with torches and habits flying, two of them throw their weight against a wooden gate to hold it shut, an abbess holds up a crucifix toward the wall, over whose top skeletons climb. Viewpoint: inside the courtyard at eye level, a tall brick church with lit windows behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 501 · `story/ort_bergedorf_aufruhr.jpg` · 21:9
Verwendung: Bergedorf, in Aufruhr

```
Living castle guards on a wooden drawbridge shoot crossbows and shout, one cranks the winch of the bridge in panic, farmers with bundles push past them into the gate. Along the causeway through the marsh a long line of undead comes toward them. Grey evening, viewpoint: on the drawbridge among the guards at eye level, looking along the causeway, a small moated castle at the side, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 502 · `story/ort_walsrode_ahnungslos.jpg` · 21:9
Verwendung: Kloster Walsrode, überrascht

```
Living nuns with candles in their hands walk in a calm row through a dark cloister gate, heads bowed, singing. In the black shadow of the wall beside the path, unnoticed by them, skeletons stand pressed against the stones, motionless. Night, viewpoint: on the path opposite the wall at eye level, a Romanesque convent church with two towers behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 503 · `story/ort_lauenburg_ahnungslos.jpg` · 21:9
Verwendung: Lauenburg, überrascht

```
Living ferrymen and washerwomen work on a river bank at the foot of a steep hill, bent over ropes and linen, all with their backs to the river. Behind them, unnoticed, flat boats full of skeletons glide toward the bank without a sound. Misty morning, viewpoint: from one of the boats at water level over the shoulders of the skeletons, a town on a steep slope with a castle on top, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 504 · `story/ort_uelzen_aufruhr.jpg` · 21:9
Verwendung: Uelzen, in Aufruhr

```
Living merchants drive their covered wagons in a mad rush through a town gate, a wagon has tipped over, sacks and barrels roll, a guard waves them in with both arms and shouts, two spearmen brace themselves on the road. Skeletons run out of the mist along the road toward the wagons. Morning, viewpoint: beside the gate at eye level, a brick town wall and a tall church tower, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 505 · `story/ort_suderburg_aufruhr.jpg` · 21:9
Verwendung: Suderburg, in Aufruhr

```
A living priest stands in the middle of a wooden bridge with a processional cross held out like a spear, his mouth open in a shout, while villagers behind him flee toward a small church. Two drowned dead have climbed over the railing and more pull themselves up from the stream. Evening, viewpoint: on the bridge at eye level, a large old oak and a small church with a wooden tower behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 507 · `story/ort_zeven_ahnungslos.jpg` · 21:9
Verwendung: Zeven, überrascht

```
A living rider in a cloak dozes in the saddle of his slowly walking horse on a sandy road, his hood pulled deep over his face; only the horse has pricked up its ears. On both sides of the road, unnoticed by the rider, the undead lie flat in the heather and lift their skulls. Night, viewpoint: in the heather beside the road at ground level, a lonely convent church on the horizon, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 508 · `story/ort_verden_aufruhr.jpg` · 21:9
Verwendung: Verden, in Aufruhr

```
Living farmers and monks flee from a plain full of old bones toward a town gate, looking back in terror, a monk stumbles; behind them thousands of skeletons with rusted swords and round shields stand up from the ground. Dawn, viewpoint: on the plain at eye level with the fleeing people running toward the viewer, a large unfinished Gothic cathedral behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 509 · `story/ort_boizenburg_ahnungslos.jpg` · 21:9
Verwendung: Boizenburg, überrascht

```
Two living guards sit on the threshold of a small river customs tower and play dice on a barrel, their heads together, their spears leaning against the wall. Behind them on the river, unnoticed, a boat full of skeletons drifts toward the bank, the sail slack. Evening, viewpoint: in front of the guards at eye level, a wide river behind them, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 510 · `story/ort_bleckede_ahnungslos.jpg` · 21:9
Verwendung: Bleckede, überrascht

```
A living toll keeper sits at a small table beside his barrier pole and counts coins into neat stacks, his nose close to the money. Directly behind him, unnoticed, skeletons step over the lowered barrier pole on the tips of their toes. Grey morning, viewpoint: in front of the table at eye level, a wide river and a small castle on the bank behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 512 · `story/ort_schwarmstedt_ahnungslos.jpg` · 21:9
Verwendung: Schwarmstedt, überrascht

```
Living fishermen stand in two small boats on a flooded meadow and pull at a heavy net, laughing about the good catch, all eyes on the net. Around the boats, unnoticed, the backs of heads and shoulders of the dead rise a hand's breadth out of the calm water. Morning, viewpoint: at water level behind the dead, a small church on a low island behind the boats, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 513 · `story/ort_celle_ahnungslos.jpg` · 21:9
Verwendung: Celle, überrascht

```
On the wall of a moated castle two living guards lean against the battlements and look bored at the sky, one drinks from a flask, the other scratches his head. Below them, unnoticed, skeletons stand up to the chest in the moat close to the wall and look up. Evening, viewpoint: from the water of the moat at the foot of the wall, looking steeply up at the guards, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 514 · `story/ort_achim_ahnungslos.jpg` · 21:9
Verwendung: Achim, überrascht

```
Living farmers rake hay on a meadow below a river dike and sing, all with their backs to the dike. On top of the dike behind them, unnoticed, a row of skeletons kneels and digs with bare hands, the first thin jet of water already breaks through. Grey day, viewpoint: on the meadow in front of the farmers at eye level, the dike like a wall behind them, a village with a church on a slope at the side, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 515 · `story/ort_hoya_aufruhr.jpg` · 21:9
Verwendung: Hoya, in Aufruhr

```
In a castle cellar living guards drop their mugs and jump up from a table in horror: the stone floor in front of them has broken open and skeletons with pickaxes climb out of the hole; one guard thrusts his spear down, one runs up the stairs shouting. Torchlight, viewpoint: in the vaulted cellar at eye level, barrels along the walls, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 516 · `story/ort_burgdorf_aufruhr.jpg` · 21:9
Verwendung: Burgdorf, in Aufruhr

```
A living messenger gallops through a village street bent low over his horse, his letter bag open, letters whirling behind him; a skeleton clings to the saddle, villagers slam their doors and shutters, a guard blows a horn. Evening, viewpoint: in the village street at eye level, a gatehouse and a castle tower behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 519 · `story/ort_nienburg_ahnungslos.jpg` · 21:9
Verwendung: Nienburg, überrascht

```
A living knight in armour without his helmet kneels on a wooden landing stage beside a river and washes his face with both hands, his eyes closed, his sword laid down beside him. In front of him, unnoticed, a skeletal hand comes slowly out of the water and reaches for the sword. Early morning, viewpoint: on the landing stage at eye level from the side, a castle with two round towers behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

### Lied der Sieben, Forschung, Pfade des Lichs (eingebaut 24.12.2026)

Nr. 425–430 gehören zu Etappe 2 (Name des Lichs), aus Nr. 430 ist auch das Fensterbild `fenster/fuerst.jpg` geschnitten.

#### Nr. 207 · `einheiten/knochentrommler.jpg` · 3:4
Verwendung: Knochentrommler

```
a skeleton in a pointed cap walks upright and beats one single small medieval tabor drum that hangs at his hip on a leather strap, he strikes it with two thigh bones held in his bony hands, seen to the knees, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371, monochrome, no text, no lettering
```

#### Nr. 209 · `einheiten/knochenreiter.jpg` · 3:4
Verwendung: Knochenreiter

```
a skeleton warrior with a bare skull in a kettle helmet, with a lance and a round shield, rides the skeleton of a horse: the horse has a bare long horse skull with empty eye sockets, bare neck bones and open ribs, seen from the front at an angle, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371, monochrome, no text, no lettering
```

#### Nr. 213 · `icons/pfad_schatten.jpg` · 1:1
Verwendung: Lich-Pfad Schatten

```
a hooded skeleton with a bare skull face crouching inside a black shadow, one bony finger held to its teeth, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 214 · `icons/pfad_flut.jpg` · 1:1
Verwendung: Lich-Pfad Flut

```
a dense crowd of skeletons climbing out of one open grave like a breaking wave, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 215 · `icons/pfad_auslese.jpg` · 1:1
Verwendung: Lich-Pfad Auslese

```
a single crowned skeleton knight in full plate armour standing upright on a heap of broken swords, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 216 · `icons/pfad_hexerei.jpg` · 1:1
Verwendung: Lich-Pfad Hexerei

```
a skeletal hand with the palm up, a tall burning flame with a small skull face in it hovering above the palm, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 217 · `icons/pfad_eile.jpg` · 1:1
Verwendung: Lich-Pfad Eile

```
the complete skeleton of a horse galloping at full speed, seen from the side: bare horse skull, bare spine, open ribs and thin leg bones, all hooves in the air, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 218 · `icons/pfad_bollwerk.jpg` · 1:1
Verwendung: Lich-Pfad Bollwerk

```
three tall wooden coffin lids standing side by side like a wall of shields, a skull looking over the rim, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 417 · `story/erbin_teufelsmoor.jpg` · 21:9
Verwendung: Etappe 1: Erbin im Teufelsmoor besiegt (Strophe Wasser)

```
A living old woman in a wet hooded cloak stands up to her waist in a black bog pool, sings with an open mouth and lets water run through her raised fingers; the rings on the water around her stand still like frozen. On the near bank in the foreground two skeletons wait, seen from behind. Dusk, mist, viewpoint: on the bank at eye level, dead birch trees and flat moor behind her, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 418 · `story/erbin_arendsee.jpg` · 21:9
Verwendung: Etappe 1: Erbin am Arendsee besiegt (Strophe Salz)

```
A living young woman in a plain hooded cloak kneels on a lake shore and draws a wide circle of white salt around herself with her hand, singing. Outside the circle skeletons stand shoulder to shoulder and cannot step over the white line. Night, moonlight, viewpoint: outside the circle at eye level, behind her a wide dark lake, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 419 · `story/erbin_hameln.jpg` · 21:9
Verwendung: Etappe 1: Erbin bei Hameln besiegt (Strophe Atem)

```
A living woman with long loose hair stands on a bare hill and sings; her breath streams out of her open mouth as a long white cloud over the land and bends the grass and trees before it. In front of her skeletons in rags lean against the wind and are pushed back. Autumn evening, viewpoint: on the hillside at eye level, seen from the side, far below a medieval town on a river, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 420 · `story/erbin_teufelsmauer.jpg` · 21:9
Verwendung: Etappe 1: Erbin an der Teufelsmauer besiegt (Strophe Stein)

```
A living strong middle-aged woman in a hooded cloak presses both palms against a high jagged sandstone cliff wall and sings; at her feet several skeletons are half enclosed in the rock, only skulls and arms stick out of the stone. Grey evening, viewpoint: at the foot of the rock wall at eye level, the long row of bizarre rocks runs over the hill into the distance, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 421 · `story/erbin_hexentanzplatz.jpg` · 21:9
Verwendung: Etappe 1: Erbin am Hexentanzplatz besiegt (Strophe Feuer)

```
A living woman with wild hair and a torn dress stands with raised arms in front of a wall of high flames that she sings up out of the ground in a half circle. On the other side of the flames stands the dark outline of a lich, a tall skeletal king with an iron crown. Night, viewpoint: on a rocky plateau at eye level behind the woman, who is seen from behind, beyond the flames a deep gorge, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 422 · `story/erbin_schierke.jpg` · 21:9
Verwendung: Etappe 1: Erbin in Schierke besiegt (Strophe Kräuter)

```
A living old village woman with a kind wrinkled face sits calmly at a wooden table in a low cottage and binds a bundle of herbs; many bundles of herbs hang from the ceiling beams. In the open door behind her stands a lich, a skeletal king with a bare skull face and an iron crown, and has to bow his head under the low lintel. Evening, light from the hearth fire, viewpoint: inside the cottage at the height of the table, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 423 · `story/heidekoenigin_zeugin.jpg` · 21:9
Verwendung: Etappe 1: Die Heidekönigin fällt (Oldendorfer Totenstatt)

```
An ancient queen with long white hair, a crown of heather twigs and a cloak of moss sits exhausted against a huge megalith stone and points with an outstretched arm at the far horizon, where a single tiny fire burns on a broad mountain. In front of her stands a lich, a tall figure in a dark robe with an iron crown, seen from behind, and follows her arm with his gaze. Night, viewpoint: behind the lich at eye level, a megalithic tomb in the heath, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 424 · `einheiten/erbin.jpg` · 3:4
Verwendung: Etappe 1: Erbin der Sieben (Einheit)

```
half-length portrait of a living medieval witch in a hooded cloak, singing with an open mouth and closed eyes, one hand raised, a cord with seven knots around her neck, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371, monochrome, no text, no lettering
```

#### Nr. 425 · `story/name_oldendorf.jpg` · 21:9
Verwendung: Etappe 2: Namensbruchstück Oldendorf

```
A skeletal hand wipes moss and earth from the underside of a huge megalith capstone; under the moss old carved spirals, cup marks and a sun wheel appear. Torchlight, viewpoint: inside a low megalithic burial chamber close to the stone, looking slightly up, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 426 · `story/name_pestrup.jpg` · 21:9
Verwendung: Etappe 2: Namensbruchstück Pestrup

```
A skeletal hand lifts a broad bronze-age arm ring, engraved with spirals and ships, out of the ashes of a broken clay urn. Around it lie bronze pins and burnt bones. Viewpoint: close, looking down at a slight angle into an opened small grave, behind it blurred many round grave mounds in the evening light, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 427 · `story/name_steinhaeuser.jpg` · 21:9
Verwendung: Etappe 2: Namensbruchstück Sieben Steinhäuser

```
A lich, a skeletal king with an iron crown and a dark robe, kneels in front of the low entrance of a megalithic tomb and holds his ear against the stone as if he were listening. Pale breath of mist comes out of the dark entrance. Night, moonlight, viewpoint: beside the tomb at eye level, seen from the side, more great stone tombs in the heath behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 428 · `story/name_ebstorf.jpg` · 21:9
Verwendung: Etappe 2: Namensbruchstück Ebstorf

```
A bony finger points at a tiny drawing of a grave mound with a crown on it on a huge old parchment map with rivers, towers and beasts; a candle held in another skeletal hand lights the spot. Night, viewpoint: very close in front of the map at eye level, seen at a slight angle, the edges of the map vanish in the darkness, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 429 · `story/name_merseburg.jpg` · 21:9
Verwendung: Etappe 2: Namensbruchstück Merseburg

```
A living old monk in a hooded robe kneels on the floor of a dark library and holds up an open old book with both hands, his eyes shut in fear. A lich, a skeletal king with a bare skull face and an iron crown, bends over the book and opens his jaw to read aloud; the candle flames all bend away from him. Night, viewpoint: in the library at eye level, seen from the side, shelves with chained books, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 430 · `story/finale_name.jpg` · 21:9
Verwendung: Etappe 2: Zweites Ende (den Namen aussprechen)

```
On a bare mountain top at sunrise an empty dark robe and an iron crown lie on the granite, fine dust blows away from them in the wind into the light. Beside them stands the faint transparent figure of a living bearded bronze-age prince in a fur cloak, who looks at the rising sun with a calm face. Viewpoint: on the mountain top at eye level, seen from the side, the wide plain far below in the morning light, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 431 · `forschung/sharpBones.jpg` · 1:1
Verwendung: Forschung Geschärfte Knochen

```
a thigh bone ground to a sharp blade on a round whetstone, sparks flying, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 432 · `forschung/wrappedBones.jpg` · 1:1
Verwendung: Forschung Umwickelte Knochen

```
a skeletal foot and shin wrapped tightly in strips of linen cloth, standing on dry leaves, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 433 · `forschung/bracedJoints.jpg` · 1:1
Verwendung: Forschung Verstrebte Gelenke

```
a skeletal knee joint held together with iron braces, bolts and rivets, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 434 · `forschung/lightFrames.jpg` · 1:1
Verwendung: Forschung Leichte Gerippe

```
a slender skeleton leaping high in the air with thin hollow bones, seen from the side, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 435 · `forschung/boneSights.jpg` · 1:1
Verwendung: Forschung Knochenvisiere

```
a crossbow made of bones with a small ring of bone as a sight, seen from the side, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 436 · `forschung/longSinews.jpg` · 1:1
Verwendung: Forschung Lange Sehnen

```
a very tall longbow made of rib bones, its long sinew string drawn back by a skeletal hand, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 437 · `forschung/limePitch.jpg` · 1:1
Verwendung: Forschung Kalk und Pech

```
a wooden bucket of dripping black pitch with a brush, beside it an open sack of white lime with a skull on it, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 438 · `forschung/embalmed.jpg` · 1:1
Verwendung: Forschung Einbalsamiert

```
an undead corpse wrapped in linen bandages like a mummy, bundles of herbs tied to its chest, seen from the front to the waist, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 439 · `forschung/rotBite.jpg` · 1:1
Verwendung: Forschung Fäulnisbiss

```
a wide open rotten human jaw with broken pointed teeth, dripping, seen from the side, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 440 · `forschung/packInstinct.jpg` · 1:1
Verwendung: Forschung Rudeltrieb

```
five gaunt ghouls with bare teeth crowded tightly together, all lunging in the same direction, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 441 · `forschung/stitched.jpg` · 1:1
Verwendung: Forschung Doppelte Nähte

```
a human hand and forearm, cut off below the elbow, fingers spread, two thick crooked rows of surgical stitches run around the wrist like a bracelet, a curved needle with thread hangs from the last stitch, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 442 · `forschung/rampantFlesh.jpg` · 1:1
Verwendung: Forschung Wucherndes Fleisch

```
a skeletal hand on which new muscle and skin grow in twisting strands, half bone and half flesh, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 443 · `forschung/soulBind.jpg` · 1:1
Verwendung: Forschung Seelenbindung

```
a pale wailing ghost bound with a heavy iron chain to a stone ring, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 444 · `forschung/hungrySouls.jpg` · 1:1
Verwendung: Forschung Hungrige Seelen

```
a ghost with a huge open mouth devouring a small candle flame, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 445 · `forschung/coldFlame.jpg` · 1:1
Verwendung: Forschung Kalte Flamme

```
a candle made of ice with a tall sharp flame and icicles hanging from it, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 446 · `forschung/graveChill.jpg` · 1:1
Verwendung: Forschung Grabeskälte

```
a ghost hand reaching out of a frost-covered gravestone and grasping from behind, ice crystals around the fingers, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 447 · `forschung/deadBanner.jpg` · 1:1
Verwendung: Forschung Banner der Toten

```
a torn war banner with a large skull on it, on a pole made of bones, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 448 · `forschung/lifeGuard.jpg` · 1:1
Verwendung: Forschung Leibgarde

```
two armoured skeletons with crossed halberds standing in front of an empty throne, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 449 · `forschung/ironDiscipline.jpg` · 1:1
Verwendung: Forschung Eiserne Zucht

```
an iron gauntlet closed to a fist around a bundle of bones bound with an iron ring, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 450 · `forschung/forcedMarch.jpg` · 1:1
Verwendung: Forschung Gewaltmarsch

```
three marching pairs of skeletal legs in worn boots, side by side in step, dust rising, seen from the side, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 451 · `forschung/forbidden.jpg` · 1:1
Verwendung: Forschung Verbotene Schriften

```
a thick old book closed with an iron chain and a padlock, a skull lying on top of it, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 452 · `forschung/anatomy.jpg` · 1:1
Verwendung: Forschung Anatomie der Lebenden

```
an anatomical figure of a standing man with open rib cage showing the heart, a dagger pointing at the heart, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 453 · `forschung/windLore.jpg` · 1:1
Verwendung: Forschung Windkunde

```
a weather vane in the shape of a skeletal raven, its pennon blown sideways by strong curling wind lines, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 454 · `forschung/roadLore.jpg` · 1:1
Verwendung: Forschung Wegekunde

```
an old wooden signpost with three blank arms at a crossroads, a skull on top of the post, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 455 · `forschung/soulAnchor.jpg` · 1:1
Verwendung: Forschung Seelenanker

```
a heavy iron ship's anchor with a glowing heart-shaped urn bound to it by a chain, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 456 · `forschung/soulWell.jpg` · 1:1
Verwendung: Forschung Seelenquell

```
a round stone well from which pale ghosts rise like water from a spring, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 457 · `forschung/crownOfDust.jpg` · 1:1
Verwendung: Forschung Krone aus Staub

```
an old iron crown crumbling into dust on one side, the dust blown away, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 458 · `forschung/rulersWill.jpg` · 1:1
Verwendung: Forschung Herrscherwille

```
a skeletal hand holding up a royal sceptre topped by a skull, rays around the skull, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 459 · `pfade/sh1.jpg` · 1:1
Verwendung: Pfad-Stufe Windlesen

```
a skeletal hand held up into the wind, dry leaves and curling wind lines streaming through the fingers, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 460 · `pfade/sh2.jpg` · 1:1
Verwendung: Pfad-Stufe Leiser Tritt

```
a skeletal foot wrapped in cloth stepping silently over a dry twig, seen from the side, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 461 · `pfade/sh3.jpg` · 1:1
Verwendung: Pfad-Stufe Meuchelkunst

```
a skeletal hand holding a thin dagger behind the back of a cloaked figure, seen from behind, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 462 · `pfade/sh4.jpg` · 1:1
Verwendung: Pfad-Stufe Nachtmantel

```
a wide dark cloak covered with stars and a crescent moon, spread out like wings, a skull in its hood, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 463 · `pfade/fl1.jpg` · 1:1
Verwendung: Pfad-Stufe Offene Gräber

```
three open graves side by side with skeletal arms reaching up out of each of them, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 464 · `pfade/fl2.jpg` · 1:1
Verwendung: Pfad-Stufe Reiche Ernte

```
a skeleton reaper with a scythe cutting a sheaf of bones instead of corn, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 465 · `pfade/fl3.jpg` · 1:1
Verwendung: Pfad-Stufe Wimmelnde Flut

```
a tight heap of many small skulls swarming over each other like ants, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 466 · `pfade/fl4.jpg` · 1:1
Verwendung: Pfad-Stufe Endloser Zug

```
a long winding column of skeletons with banners marching over hills into the far distance, seen from above, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 467 · `pfade/au1.jpg` · 1:1
Verwendung: Pfad-Stufe Gehärtet

```
a breastplate on an anvil, a hammer striking it, sparks flying, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 468 · `pfade/au2.jpg` · 1:1
Verwendung: Pfad-Stufe Geschärft

```
a long sword standing upright with a gleaming sharp edge, a whetstone beside the blade, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 469 · `pfade/au3.jpg` · 1:1
Verwendung: Pfad-Stufe Seelenpanzer

```
a suit of plate armour with no one inside, pale ghosts circling around it as a protecting ring, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 470 · `pfade/au4.jpg` · 1:1
Verwendung: Pfad-Stufe Auserwählte

```
a kneeling skeleton knight being crowned with a laurel wreath by a skeletal hand from above, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 471 · `pfade/hx1.jpg` · 1:1
Verwendung: Pfad-Stufe Tiefer Brunnen

```
a very deep round stone well seen from above at an angle, a glowing light far down at the bottom, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 472 · `pfade/hx2.jpg` · 1:1
Verwendung: Pfad-Stufe Dunkle Macht

```
a skeletal fist from which jagged lightning bursts in all directions, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 473 · `pfade/hx3.jpg` · 1:1
Verwendung: Pfad-Stufe Rascher Geist

```
an hourglass with a tiny skull in it, its sand rushing down in a whirl, wings on both sides, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 474 · `pfade/hx4.jpg` · 1:1
Verwendung: Pfad-Stufe Seelensturm

```
a whirlwind made of screaming ghost faces, seen from the side, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 475 · `pfade/ei1.jpg` · 1:1
Verwendung: Pfad-Stufe Totenmarsch

```
a skeleton drummer in full stride leading a march, beating a drum hanging at his side, seen from the side, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 476 · `pfade/ei2.jpg` · 1:1
Verwendung: Pfad-Stufe Flinke Glieder

```
a skeletal hand snatching a flying arrow out of the air, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 477 · `pfade/ei3.jpg` · 1:1
Verwendung: Pfad-Stufe Hetzjagd

```
two skeletal hounds running at full stretch, seen from the side, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 478 · `pfade/ei4.jpg` · 1:1
Verwendung: Pfad-Stufe Anlauf

```
a skeleton rider with a lowered lance charging on a skeletal horse, seen from the side, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 479 · `pfade/bo1.jpg` · 1:1
Verwendung: Pfad-Stufe Zähe Knochen

```
a massive thigh bone wrapped in iron bands, an axe blade breaking on it, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 480 · `pfade/bo2.jpg` · 1:1
Verwendung: Pfad-Stufe Geschlossene Reihen

```
a closed row of four skeleton warriors behind overlapping round shields, spears pointing forward, seen from the front, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 481 · `pfade/bo3.jpg` · 1:1
Verwendung: Pfad-Stufe Unverwüstlich

```
a broken skull whose cracks are closing again, held together with iron staples, a small plant growing from it, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

#### Nr. 482 · `pfade/bo4.jpg` · 1:1
Verwendung: Pfad-Stufe Band des Phylakteriums

```
a glowing reliquary jar with a chain running from it to a crowned skull, one single large bold motif, centered and filling most of the picture, clearly readable at small size, plain off-white paper background, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on off-white paper, monochrome, high contrast, grim, macabre, memento mori, no text, no lettering
```

### Rache des Lichs, Fensterbilder, neue Einheiten (eingebaut 24.12.2026)

Je zwei Varianten, die bessere eingebaut, Papierränder abgeschnitten. Nr. 061, 179 und 412 sind jetzt in dritter Fassung drin.

#### Nr. 413 · `story/erinnerung_fuerst.jpg` · 21:9
Verwendung: Erinnerung 1 (nach 4 Eroberungen)

```
A living Bronze Age prince with a stern gaunt face, a long beard, a gold neck ring and a heavy fur cloak stands on a grave mound and stretches out one open hand. All around him the heath, the crops and the trees wither away from his feet outward; a few living villagers in simple woollen tunics sink to their knees, weak and hollow-cheeked. Dusk, viewpoint: at the foot of the mound at eye level, looking slightly up at the prince, thatched longhouses in the distance, northern Germany in the Bronze Age, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 414 · `story/erinnerung_sieben.jpg` · 21:9
Verwendung: Erinnerung 2 (nach 10 Eroberungen)

```
Seven living women in long hooded cloaks stand in a wide ring around a great fire and sing with open mouths. In the middle beside the fire a bearded Bronze Age prince in a fur cloak is forced to his knees; two living warriors hold him down with crossed bronze spears. A line of white salt on the ground closes the ring. Night, viewpoint: outside the ring at eye level, open heath with juniper bushes, on the far horizon a single broad bare mountain with a tiny fire on its top, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 415 · `story/erinnerung_bann.jpg` · 21:9
Verwendung: Erinnerung 3 (nach 18 Eroberungen)

```
A bearded Bronze Age prince lies bound with ropes in a stone burial chamber and stares up with wide open living eyes. Above him six men push a huge flat capstone over the opening. At the edge kneels an old woman in a hooded cloak and closes the lid of a small bronze vessel, from which pale light shines. Night, torchlight, viewpoint: from inside the burial chamber at the feet of the prince, looking up at the opening and the night sky, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 416 · `story/finale_heimkehr.jpg` · 21:9
Verwendung: Finale, letztes Bild

```
A young living girl in a ragged hooded cloak kneels alone in a wide field of ash on a bare mountain top and blows gently into one last small glowing ember between her hands. Around her lie burnt logs and broken brooms. Night before dawn, viewpoint: on the mountain top at eye level beside the girl, behind her the wide dark plain far below to the horizon, on it one tiny distant grave mound, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 235 · `fenster/titel.jpg` · 16:9
Verwendung: Ladebildschirm und Titel

```
A lich, a skeletal king with a bare skull face, an iron crown and a tattered robe, rises from an opened bronze-age burial mound on a heath hill at night. Far away on the horizon a single small fire burns on a broad bare mountain. Ravens circle, bare twisted trees, mist over the heather. Viewpoint: at the foot of the mound at eye level, looking slightly up at the lich, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371, monochrome, no text, no lettering
```

#### Nr. 236 · `fenster/erwachen.jpg` · 16:9
Verwendung: Fenster beim Spielstart (Erwachen)

```
Inside a dark burial chamber of stone slabs a skeletal lich in bronze jewellery and rotten robes lies on a stone bier and lifts his skull. Beside him stands a small bronze vessel from which pale light shines. Torn ropes hang from his wrists, roots hang from the ceiling, bronze grave goods. Viewpoint: inside the chamber at the height of the bier, seen from the side, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371, monochrome, no text, no lettering
```

#### Nr. 237 · `fenster/tod_lich.jpg` · 16:9
Verwendung: Fenster, wenn der Lich fällt

```
A lich, a skeletal king, collapses to his knees on a battlefield and falls apart into dust, his iron crown rolls away over the ground. Pale smoke rises from him and drifts toward a small distant burial mound on the horizon. On the right a few living peasants with torches and pitchforks step back in fear. Dusk, viewpoint: on the battlefield at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371, monochrome, no text, no lettering
```

#### Nr. 238 · `fenster/sieg_brocken.jpg` · 16:9
Verwendung: Endbildschirm (Brocken erreicht)

```
A lich, a skeletal king with a bare skull face, an iron crown and a long dark robe, stands alone and still on a bare mountain top among burnt-out fires, broken brooms lie in the ash around him, thin smoke rises. Far below in the plain stands his silent army of skeletons. Dawn, viewpoint: on the mountain top at eye level, seen from the side, granite boulders, wide sky, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371, monochrome, no text, no lettering
```

#### Nr. 205 · `einheiten/nachzehrer.jpg` · 3:4
Verwendung: Nachzehrer (Meuchler)

```
half-length portrait of a gaunt undead revenant wrapped in a torn burial shroud, chewing on the end of the shroud, sunken face, long clawed fingers, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371, monochrome, no text, no lettering
```

#### Nr. 206 · `einheiten/gruftwaechter.jpg` · 3:4
Verwendung: Gruftwächter (Schildwache)

```
half-length portrait of a skeleton guard with a bare skull in a kettle helmet and mail, holding a wooden coffin lid with an iron cross as a tower shield in front of him, a hammer in the other hand, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371, monochrome, no text, no lettering
```

#### Nr. 208 · `einheiten/knochenhexer.jpg` · 3:4
Verwendung: Knochenhexer

```
half-length portrait of a skeleton sorcerer in a hooded robe with a bone staff, a ball of fog swirling in his open hand, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371, monochrome, no text, no lettering
```

#### Nr. 210 · `einheiten/nachtvogt.jpg` · 3:4
Verwendung: Nachtvogt (Kommandeur, Aura Schatten)

```
half-length portrait of a medieval executioner in a black hood and mask with a long two-handed executioner's sword, standing in deep shadow, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371, monochrome, no text, no lettering
```

#### Nr. 211 · `einheiten/seuchenvogt.jpg` · 3:4
Verwendung: Seuchenvogt (Kommandeur, Aura Horde)

```
half-length portrait of an undead medieval grave digger from the plague years, gaunt rotten face, a cloth tied over his nose and mouth, a simple hood, a spade over his shoulder and a hand bell in his other hand, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371, monochrome, no text, no lettering
```

#### Nr. 212 · `einheiten/gruftfuerst.jpg` · 3:4
Verwendung: Gruftfürst (Kommandeur, Aura Bollwerk)

```
half-length portrait of a crowned skeleton prince in heavy plate armour with a great shield and a war hammer, in front of a megalithic stone chamber, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371, monochrome, no text, no lettering
```

#### Nr. 340 · `einheiten/schleuderer.jpg` · 3:4
Verwendung: Knochenschleuderer

```
half-length portrait of a skeleton with a sling and a pouch of skull stones, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371, monochrome, no text, no lettering
```

#### Nr. 356 · `einheiten/ratsherr.jpg` · 3:4
Verwendung: Ratsherr von Rungholt

```
half-length portrait of a drowned undead medieval town councillor, bloated pale dead face, rich fur-trimmed robes and a gold chain covered in seaweed and shells, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371, monochrome, no text, no lettering
```

**Zweite Fassung (24.12.2026):** 45 Story-Bilder mit neu gedachten Motiven und Prompts ersetzt, je zwei Varianten erzeugt, die bessere eingebaut (Nr. 003, 013, 014, 022, 033, 045, 054, 056, 057, 058, 059, 061, 071, 073, 074, 075, 079, 081, 087, 096, 100, 102, 107, 132, 136, 142, 146, 147, 148, 149, 153, 154, 155, 158, 169, 179, 187, 190, 192, 194, 201, 202, 399, 404, 412). Retuschiert: Nr. 146 (schwache Pseudoschrift unten links), Nr. 073 (Grünstich auf Papierton).

### Story-Bilder Orte Nr. 162–204 (eingebaut 24.12.2026)

Von Claude direkt in Kevins ComfyUI erzeugt (Qwen Image 2.1, 25 Schritte, 2160 × 928), JPG Qualität 84, keine Retusche nötig. Damit hat jeder Ort, jedes Artefakt und jeder Kommandeur ein Bild.

#### Nr. 162 · `story/ort_mansfeld.jpg` · 21:9
Verwendung: Erster Angriff auf Mansfeld (Stadt, 16×16)

```
Skeletons in ragged shrouds dig human bones out of a black slag heap with their bony hands. Dusk, viewpoint: on the slag heap at eye level, behind the skeletons a castle on a hill and a medieval mining town with thatched smelting huts and smoke, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 163 · `story/ort_demmin.jpg` · 21:9
Verwendung: Erster Angriff auf Demmin (Dorf, 16×16)

```
A crowd of skeletons with spears, seen from behind, gathers on a narrow strip of land in the foreground. Dusk, viewpoint: on a hill at eye level behind them, looking down at a small walled medieval town surrounded by three glinting rivers, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 164 · `story/ort_koethen.jpg` · 21:9
Verwendung: Erster Angriff auf Köthen (Dorf, 16×16)

```
Three living reapers in linen shirts flee through high wheat toward the viewer, straw hats flying off, one still holds his scythe and swings it back at a skeleton that is grabbing his shirt. A long row of skeletons with scythes mows its way through the wheat right behind them. Summer evening, viewpoint: in the wheat field at eye level, a small castle and a town on the flat plain behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 165 · `story/ort_dessau.jpg` · 21:9
Verwendung: Erster Angriff auf Dessau (Dorf, 16×16)

```
Skeletons in ragged shrouds walk between the trunks of huge old oaks along a forest path. A living stag leaps across the path in front of them. Dusk, viewpoint: in a floodplain forest at eye level, looking along the path toward a small medieval town in the distance, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 166 · `story/ort_muehlhausen.jpg` · 21:9
Verwendung: Erster Angriff auf Mühlhausen (Stadt, 16×16)

```
Skeletons drop down from an outer town wall into the narrow space between two medieval walls. On the higher inner wall living bearded burghers in kettle hats defend with spears and crossbows. Dusk, viewpoint: at the bottom between the two walls at eye level, looking up at a gate tower, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 167 · `story/ort_sangerhausen.jpg` · 21:9
Verwendung: Erster Angriff auf Sangerhausen (Dorf, 16×16)

```
A long line of skeletons with spears, seen from behind, walks across a ploughed field toward a small medieval town with a church. Evening, viewpoint: on the field at eye level, behind the town on the horizon a forested mountain with a castle ruin on top, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 168 · `story/ort_barth.jpg` · 21:9
Verwendung: Erster Angriff auf Barth (Dorf, 16×16)

```
Skeletons stand in flat wooden punts and push them with long poles through the reeds toward a town. Early morning mist, viewpoint: at water level in a reed lagoon, looking toward a small medieval town with one tall brick church tower, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 169 · `story/ort_eisleben.jpg` · 21:9
Verwendung: Erster Angriff auf Eisleben (Dorf, 16×16)

```
A living bearded miner in a hooded smock falls backwards in terror, his pickaxe dropped, one arm raised in front of his face; from a hole he has just broken into the rock wall skeletons force their way out, bony hands clutch his sleeve and his hood. On a ledge an open clay oil lamp with a bare flame throws long shadows. Viewpoint: in a low mining tunnel with timber props at eye level, seen from the side, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 170 · `story/ort_potsdam.jpg` · 21:9
Verwendung: Erster Angriff auf Potsdam (Dorf, 16×16)

```
Dripping skeletons step out of a lake among the reeds. In front of them two living bearded fishermen sit on the shore, mend their nets and have not noticed them. Morning, viewpoint: on the lake shore at eye level, a small medieval fishing village with thatched houses and a modest wooden castle behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 171 · `story/ort_wittenberg.jpg` · 21:9
Verwendung: Erster Angriff auf Wittenberg (Stadt, 16×16)

```
Skeletons step out of willow bushes into the shallow water on the near bank of a wide river. In the middle of the river a wooden ferry raft with one living ferryman, who stares back at the skeletons. Viewpoint: on the sandy bank at eye level, on the far bank a small medieval town with a castle and a brick church tower, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 172 · `story/ort_jueterbog.jpg` · 21:9
Verwendung: Erster Angriff auf Jüterbog (Dorf, 16×16)

```
A crowd of skeletons with spears, seen from behind, stands on a road before a tall brick town gate tower. On top of the gate living bearded burghers in kettle hats throw stones down at them. Grey morning, viewpoint: on the road at eye level, looking at the gate, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 173 · `story/ort_stralsund.jpg` · 21:9
Verwendung: Erster Angriff auf Stralsund (Stadt, 32×32)

```
Skeletons row several wooden boats across the sea toward a town. In the foreground a parchment scroll with hanging wax seals drifts on the water. Dusk, viewpoint: on the sea strait at water level, looking toward a medieval Hanseatic town with tall brick Gothic churches and town gates, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 174 · `story/ort_neubrandenburg.jpg` · 21:9
Verwendung: Erster Angriff auf Neubrandenburg (Stadt, 16×16)

```
A mass of skeletons with spears and torn banners, seen from behind, stands before a town gate. The gate is a tall ornate brick tower with pointed gables; small half-timbered watch houses sit on the round town wall, living guards with crossbows look out of them. Grey day, viewpoint: on a field outside the wall at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 175 · `story/ort_spandau.jpg` · 21:9
Verwendung: Erster Angriff auf Spandau (Dorf, 16×16)

```
Skeletons carry barrels and sacks on their shoulders out of a castle gate. Two living guards in kettle hats lie on the ground beside the gate. Dusk, viewpoint: on the riverbank opposite at eye level, the castle has one massive round brick tower and stands at the meeting of two rivers, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 176 · `story/ort_greifswald.jpg` · 21:9
Verwendung: Erster Angriff auf Greifswald (Stadt, 16×16)

```
A line of skeletons walks along a towpath beside a small river toward a town and pulls on a rope. On the river a flat wooden barge drifts without a crew. Grey day, viewpoint: on the river meadow at eye level, looking toward a medieval brick town with one large church, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 177 · `story/ort_halle.jpg` · 21:9
Verwendung: Erster Angriff auf Halle (Stadt, 32×32)

```
Skeletons enter a medieval salt-works yard from the left and carry off sacks of salt. On the right living salt workers with baskets step back in fear. Brine wells with large wooden wheels, thatched boiling huts with steam. Viewpoint: in the yard at eye level, a town with several church towers behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 178 · `story/ort_berlin.jpg` · 21:9
Verwendung: Erster Angriff auf Berlin (Stadt, 64×64)

```
In the foreground two living fishermen row away from a wooden bridge as fast as they can, bent hard over their oars, looking up over their shoulders with horror; a skeleton has fallen or jumped from the bridge and clings to the stern of their boat. Above them a column of skeletons with spears marches over the bridge toward a town gate where people run. Dawn, viewpoint: on the river at water level close to the boat, two small medieval brick towns with church towers on either bank, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 179 · `story/ort_delitzsch.jpg` · 21:9
Verwendung: Erster Angriff auf Delitzsch (Dorf, 16×16)

```
A big ox cart loaded with plump grain sacks, seen from behind, drives through an open town gate into the town. Between the sacks at the back of the cart two skulls peek out and one bony hand holds the edge. A living guard in a kettle hat leans on his spear beside the gate, yawns and looks the other way. Grey day, viewpoint: on the road directly behind the cart at eye level, roofs and a castle tower behind the town wall, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 180 · `story/ort_templin.jpg` · 21:9
Verwendung: Erster Angriff auf Templin (Dorf, 16×16)

```
Skeletons climb up a long fieldstone town wall, their bony fingers in the cracks. From small half-timbered watch houses on top of the wall living bearded guards look down at them. Grey morning, viewpoint: outside at the foot of the wall at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 181 · `story/ort_bergen_ruegen.jpg` · 21:9
Verwendung: Erster Angriff auf Bergen auf Rügen (Dorf, 16×16)

```
Skeletons kneel around an old carved wooden idol, a tall post with several bearded faces, that sticks out of a dug-up earth wall. Dusk, viewpoint: on a hilltop at eye level at the edge of an old earthen rampart, a brick convent church in the background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 182 · `story/ort_merseburg.jpg` · 21:9
Verwendung: Erster Angriff auf Merseburg (Kloster/Kirche, 16×16)

```
Skeletons climb a stone stairway from a river up to the door of a Romanesque cathedral. A single raven flies over the towers. Dusk, viewpoint: on the riverbank at eye level, looking up at the cathedral with four towers and a castle on the hill, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 183 · `story/ort_anklam.jpg` · 21:9
Verwendung: Erster Angriff auf Anklam (Dorf, 16×16)

```
A lich, a skeletal king with a bare skull face, an iron crown and a long dark robe, stands still in the foreground on the left, seen from the side, before a closed brick town gate tower. In a small window of the gate one living bearded watchman with a lantern peers out. Night, viewpoint: in front of the gate at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 184 · `story/ort_bernau.jpg` · 21:9
Verwendung: Erster Angriff auf Bernau (Dorf, 16×16)

```
Skeletons hold round wooden shields over their heads under a town gate. From the top of the gate tower living townsmen pour steaming water out of wooden buckets onto them. Evening, viewpoint: outside a fieldstone town wall at eye level, looking at the gate tower, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 185 · `story/ort_wolgast.jpg` · 21:9
Verwendung: Erster Angriff auf Wolgast (Dorf, 16×16)

```
Dripping skeletons walk out of the water of a wide river estuary toward a castle on an island. Far out over the water a faint pale mirage of church spires. Evening, viewpoint: on the shore at eye level, looking toward the medieval castle, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 186 · `story/ort_herzberg.jpg` · 21:9
Verwendung: Erster Angriff auf Herzberg (Dorf, 16×16)

```
Pale human skulls float just at the surface of a black slow river, many of them in a long row drifting toward a town. Dusk, viewpoint: on the riverbank at water level, looking along the river toward a small medieval town with a brick church, reeds and bare trees, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 187 · `story/ort_koenigswusterhausen.jpg` · 21:9
Verwendung: Erster Angriff auf Wusterhausen (Dorf, 16×16)

```
Skeletal hounds, dogs of bare bones, chase one living nobleman in a torn fur-trimmed coat, who runs on foot through the reeds and looks back in terror. Behind the hounds skeletons with hunting spears and a hunting horn. A riderless horse gallops away on the left. Dusk, viewpoint: on a lake shore in a pine forest at eye level, a small castle tower in the background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 188 · `story/ort_torgau.jpg` · 21:9
Verwendung: Erster Angriff auf Torgau (Dorf, 16×16)

```
Skeletons in hooded cloaks stand as passengers on a wooden river ferry raft, their skull faces visible under the hoods. In the foreground one living bearded ferryman with a long pole looks back over his shoulder in horror. Evening, viewpoint: on the ferry in the middle of a wide river, a castle on the far bank, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 189 · `story/ort_leipzig.jpg` · 21:9
Verwendung: Erster Angriff auf Leipzig (Stadt, 64×64)

```
Panic on a crowded market square: living merchants and buyers flee toward the viewer, stalls topple, bolts of cloth and furs lie trampled on the ground, a woman pulls her child away, a merchant abandons his money chest, faces full of terror. Behind them a dense column of skeletons with spears pushes into the square from a street. Noon, viewpoint: in the middle of the square at eye level, medieval half-timbered houses around it, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 190 · `story/ort_naumburg.jpg` · 21:9
Verwendung: Erster Angriff auf Naumburg (Kloster/Kirche, 16×16)

```
A stone statue of a medieval noblewoman with a crown, who holds the collar of her cloak up to her cheek, stands on a pedestal in a Gothic cathedral choir and looks down fearfully. In front of her in the foreground, seen from behind, stands a lich, a tall figure in a dark robe with an iron crown, and raises a torch with a bony hand to her face. Left and right of her two more stone statues of knights. Night, viewpoint: in the choir at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 191 · `story/ort_weissenfels.jpg` · 21:9
Verwendung: Erster Angriff auf Weißenfels (Dorf, 16×16)

```
Skeletons climb a steep white cliff toward a castle on top; around their hands the white rock turns dark and cracks. Dusk, viewpoint: on a riverbank at the foot of the cliff at eye level, looking up at the medieval castle, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 192 · `story/ort_vineta.jpg` · 21:9
Verwendung: Erster Angriff auf Vineta (mythischer Ort, 16×16)

```
A sunken medieval city lies deep under water on the seabed: rooftops, walls and a tall church tower with a large bell that swings, fish swim between the towers. Far above at the surface floats one small rowing boat, seen from below as a dark shape, and a crowned skeletal figure leans over its side and looks down. Viewpoint: under water beside the rooftops, looking slightly up through the clear water, rays of light fall from above, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 193 · `story/ort_prenzlau.jpg` · 21:9
Verwendung: Erster Angriff auf Prenzlau (Stadt, 16×16)

```
Living townsfolk in hoods and gowns recoil in horror on a market square: some run up the steps of a church and beat with their fists on its closed door, others press together with raised hands, one man holds up a torch against the dead. Skeletons in ragged shrouds, seen from behind in the foreground, close in on them in a half circle. Dusk, viewpoint: behind the skeletons at eye level, a large Gothic brick church with a richly decorated gable of lacelike tracery, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 194 · `story/ort_luckau.jpg` · 21:9
Verwendung: Erster Angriff auf Luckau (Dorf, 16×16)

```
Skeletons hoist a torn black banner on top of a town gate tower. On the muddy ground before the gate lie several other banners with lions and eagles, thrown down and trampled. A few living townsmen in hoods and simple caps stand before the gate with bowed heads. Evening, viewpoint: on the road before the gate at eye level, a very large brick church rises behind the wall, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 195 · `story/ort_eberswalde.jpg` · 21:9
Verwendung: Erster Angriff auf Eberswalde (Dorf, 16×16)

```
A living bearded smith in a leather apron swings his heavy hammer with both hands and smashes the skull of the skeleton in front of him, his face grim, sparks and bone splinters fly; two more skeletons reach for him, his apprentice flees behind him. Beside them a row of wooden water mills, one mill wheel stands still, blocked by dead bodies. Morning, viewpoint: on the riverbank in front of the forge at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 196 · `story/ort_arkona.jpg` · 21:9
Verwendung: Erster Angriff auf Kap Arkona (mythischer Ort, 32×32)

```
A line of skeletons with spears approaches along the edge of a white chalk cliff in the foreground. Further back living pagan islanders in cloaks stand in a ring with torches around a toppled wooden idol with four bearded faces. Night, viewpoint: on the grassy clifftop at eye level, ruins of an old earthen rampart, the sea glimmers below the cliff, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 197 · `story/ort_chorin.jpg` · 21:9
Verwendung: Erster Angriff auf Kloster Chorin (Kloster/Kirche, 16×16)

```
At the open door of a church a living monk stands with his legs apart and holds a crucifix high in both hands, shouting, his robe blown back; behind him in the doorway other monks strain to push the heavy door shut, their faces desperate. Skeletons in ragged shrouds climb the steps toward him and are almost within reach. Dusk, viewpoint: at the foot of the steps close to the door at eye level, the tall red-brick west front of a Gothic abbey church above, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 198 · `story/ort_pasewalk.jpg` · 21:9
Verwendung: Erster Angriff auf Pasewalk (Dorf, 16×16)

```
Skeletons of dead knights and foot soldiers in rusted armour rise out of the grass of an old battlefield, earth falling from their skulls. Grey morning, viewpoint: on the battlefield at eye level, a small medieval town with a church on a river behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 199 · `story/ort_strausberg.jpg` · 21:9
Verwendung: Erster Angriff auf Strausberg (Dorf, 16×16)

```
Skeletons stand motionless in a long row along a lake shore under dark trees, their skulls turned toward a town. Early evening, viewpoint: in a wooden rowing boat on the lake at water level, the shore with the skeletons on the left, a small medieval town on the shore on the right, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 200 · `story/ort_angermuende.jpg` · 21:9
Verwendung: Erster Angriff auf Angermünde (Dorf, 16×16)

```
A living friar with a shaved bare head and a plain hooded robe with a rope belt flees along a lake shore toward the viewer, his robe gathered up, his begging bowl falling and coins scattering, his mouth open in a cry. Skeletons break out of the reeds beside and behind him and grab at his robe. Dusk, viewpoint: on the edge of the lake at eye level, a small medieval town with a castle and a monastery church behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 201 · `story/ort_luebben.jpg` · 21:9
Verwendung: Erster Angriff auf Lübben (Dorf, 16×16)

```
Three living women in white headscarves and aprons kneel on a riverbank and drop loaves of bread into the water, their anxious eyes on the water. Directly behind them, unnoticed, stand three tall skeletons in rags and bend over them. Morning mist, viewpoint: from a wooden punt on a narrow channel at water level, looking at the bank, thatched log houses and alder trees behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 202 · `story/ort_fuerstenwalde.jpg` · 21:9
Verwendung: Erster Angriff auf Fürstenwalde (Kloster/Kirche, 16×16)

```
A living old bishop with a round frightened face, a white beard and a mitre stands up in an open wooden wagon loaded with chests and golden crosses. Across the road in front of the horses stands a silent row of skeletons with spears and blocks the way. Dusk, viewpoint: on a road beside a river at eye level, seen from the side, behind the skeletons a small medieval town with a brick church, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 203 · `story/ort_meissen.jpg` · 21:9
Verwendung: Erster Angriff auf Meißen (Stadt, 32×32)

```
Skeletons, seen from behind, climb steep vineyard terraces toward a castle on a rock. Dusk, viewpoint: on a riverbank at the foot of the rock at eye level, looking up at a medieval castle and an unfinished Gothic cathedral with wooden scaffolding above a small town, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 204 · `story/ort_dresden.jpg` · 21:9
Verwendung: Erster Angriff auf Dresden (Stadt, 16×16)

```
A long column of skeletons with spears marches out of thick fog over a stone arch bridge toward the viewer. At the near end of the bridge a small empty wooden toll booth. Foggy morning, viewpoint: at the end of the bridge at eye level, looking along it across a wide river, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```


### Story-Bilder Orte Nr. 084–104 und 133–161 (eingebaut 23.12.2026)

Von Claude direkt in Kevins ComfyUI erzeugt (Qwen Image 2.1, 25 Schritte, 2160 × 928), JPG Qualität 84. Retuschiert: Nr. 085, 100, 146 (rötliche Farbflecken auf den Papierton gebracht). Am 23./24.12. mit neuem Prompt neu erzeugt (zweite Fassung, Untote stehen jetzt am Anfang des Prompts): Nr. 089, 094, 099, 101, 145 (chinesischer Untertitel retuschiert), 150, 151, 157.

#### Nr. 084 · `story/ort_wildeshausen.jpg` · 21:9
Verwendung: Erster Angriff auf Wildeshausen (Dorf, 16×16)

```
dusk, viewpoint: in a heath with megalithic stone graves, at eye level, looking toward a town with a large church. Undead rise from between the boulders of the stone graves and walk toward the church, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 085 · `story/ort_arendsee.jpg` · 21:9
Verwendung: Erster Angriff auf Arendsee (mythischer Ort, 16×16)

```
dusk, viewpoint: on the shore of a round lake at water level, looking out over the water. Bubbles rise in the middle of the lake; drowned knights in rusty armour rise slowly from the water, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 086 · `story/ort_stadthagen.jpg` · 21:9
Verwendung: Erster Angriff auf Stadthagen (Dorf, 16×16)

```
dusk, viewpoint: at the edge of a forest at eye level, looking toward a small walled town. A hunting party flees out of the forest past the viewer toward the town; undead follow among the trees, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 087 · `story/ort_braunschweig.jpg` · 21:9
Verwendung: Erster Angriff auf Braunschweig (Stadt, 64×64)

```
A bronze lion statue stands upright on four legs on a tall stone pedestal, its mouth open. A crowd of skeletons, seen from behind, stands silent before it and looks up at it. Night, moonlight, viewpoint: on a cobbled castle square at eye level behind the skeletons, behind the lion a Romanesque cathedral and a medieval palace hall, a few lit windows, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 088 · `story/ort_diepholz.jpg` · 21:9
Verwendung: Erster Angriff auf Diepholz (Dorf, 16×16)

```
morning mist, viewpoint: on a wooden plank road across a bog, at eye level, looking toward a castle. Undead walk beside the plank road through the bog without sinking, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 089 · `story/ort_gardelegen.jpg` · 21:9
Verwendung: Erster Angriff auf Gardelegen (Dorf, 16×16)

```
Two living brewers in linen aprons run screaming straight toward the viewer, arms stretched out, a ladle flying through the air, beer spilling from an overturned barrel under their feet. Right behind them skeletons in ragged shrouds storm through the open wooden gate of the brewery yard. Night, viewpoint: inside the yard at eye level, round open copper kettles over wood fires with steam, timber-framed houses with thatched roofs, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 090 · `story/ort_vechta.jpg` · 21:9
Verwendung: Erster Angriff auf Vechta (Dorf, 16×16)

```
dusk, viewpoint: on a moor road at eye level, looking toward a small castle. Peat fires smoke along the road; undead walk through the smoke toward the castle, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 091 · `story/ort_ploen.jpg` · 21:9
Verwendung: Erster Angriff auf Plön (Dorf, 16×16)

```
A living fisherman in a small rowing boat throws himself back in horror and lets go of his net, the boat tips dangerously; pale dead hands from the net have grabbed his sleeve and the side of the boat. Early morning, viewpoint: very close to the boat at water level on a calm misty lake, a small castle on a peninsula in the distance, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 092 · `story/ort_oldenburg.jpg` · 21:9
Verwendung: Erster Angriff auf Oldenburg (Stadt, 64×64)

```
grey day, viewpoint: on a moor at eye level, looking toward a moated castle and town on a river. The counts' banner flies; defenders stand on the walls. Undead walk out of the moor in the foreground, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 093 · `story/ort_alfeld.jpg` · 21:9
Verwendung: Erster Angriff auf Alfeld (Dorf, 16×16)

```
dusk, viewpoint: at the edge of a forest on a hillside, at eye level, looking down into a valley with a small town and church on the river. Undead emerge from the forest next to the viewer and walk down toward the town, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 094 · `story/ort_duemmer.jpg` · 21:9
Verwendung: Erster Angriff auf Dümmer-Moor (mythischer Ort, 16×16)

```
A lich, a skeletal king with a bare skull face, an iron crown and a long dark robe, stands on the left at the edge of a bog with one bony hand raised. In front of him bog bodies rise out of the black peat: shrivelled mummified corpses with dark leathery skin, hollow eyes and ropes around their necks. Dusk, viewpoint: on the shore of a shallow lake at eye level, reeds and wide flat water behind them, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 095 · `story/ort_wolfenbuettel.jpg` · 21:9
Verwendung: Erster Angriff auf Wolfenbüttel (Dorf, 16×16)

```
foggy morning, viewpoint: at the edge of a marsh at water level, looking toward a moated castle with towers rising from the fog. Undead walk through the swamp water toward the castle, up to their chests in the water; a sentry on the tower raises a horn, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 096 · `story/ort_kiel.jpg` · 21:9
Verwendung: Erster Angriff auf Kiel (Stadt, 16×16)

```
Two living merchants in fur caps run away along a wooden pier toward the viewer, one drags the other by the arm, bales and barrels knocked over behind them, their faces full of fear. Behind them a row of tall skeletons steps out of thick white fog and climbs from the water onto the pier. Morning, viewpoint: on the pier at eye level, the masts of single-masted cogs in the fog, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 097 · `story/ort_koenigslutter.jpg` · 21:9
Verwendung: Erster Angriff auf Königslutter (Kloster/Kirche, 16×16)

```
night, viewpoint: inside a Romanesque imperial cathedral at eye level, looking toward the imperial tomb in the nave. The lid of the emperor's tomb lies broken; the skeletal emperor in a crown sits up. Above, a stone frieze shows hunters and hares, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 098 · `story/ort_minden.jpg` · 21:9
Verwendung: Erster Angriff auf Minden (Kloster/Kirche, 32×32)

```
dusk, viewpoint: on the riverbank at eye level, looking at a stone bridge over the Weser leading to a town with a cathedral; two forested mountains rise behind. Undead march across the bridge; defenders on the far side lower a chain, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 099 · `story/ort_rendsburg.jpg` · 21:9
Verwendung: Erster Angriff auf Rendsburg (Dorf, 16×16)

```
Two living guards with kettle hats and padded coats brace themselves on a wooden drawbridge, spears thrust down with all their strength at skeletons that climb out of the river onto the planks; one guard shouts back toward the castle gate, where other men haul at the chains to raise the bridge. Grey day, viewpoint: close to the drawbridge at eye level, a castle on a river island behind, more skulls rising from the water, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 100 · `story/ort_hameln.jpg` · 21:9
Verwendung: Erster Angriff auf Hameln (mythischer Ort, 16×16)

```
A piper in patchwork clothes and a pointed hat walks ahead and plays one simple straight wooden flute, which he holds in front of his mouth with both hands. Behind him a long line of small children in medieval smocks follows him, seen from behind, toward a dark opening in a hillside. Dusk, viewpoint: on a path at the foot of the hill behind the children at eye level, on the left far away the walls and church tower of a medieval town by a river, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 101 · `story/ort_wismar.jpg` · 21:9
Verwendung: Erster Angriff auf Wismar (Stadt, 32×32)

```
A ghost ship, a single-masted medieval Hanseatic cog with one torn square sail and high wooden castles at bow and stern, comes out of a storm toward the harbour, its deck crowded with skeletons. On the wooden pier in the foreground three living harbour men in hoods and tunics draw their knives. Dusk, viewpoint: on the pier at eye level, behind the ship a medieval town with tall brick Gothic churches, the pier is bare wooden planks and mooring posts, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 102 · `story/ort_rinteln.jpg` · 21:9
Verwendung: Erster Angriff auf Rinteln (Dorf, 16×16)

```
Skeletons sit upright in open wooden coffins that float down a river like boats, and paddle with bony hands. Many coffins in a long line. Grey morning, viewpoint: on the river at water level, looking downstream at the coffins, in the distance a medieval wooden bridge and a small town with earth ramparts, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 103 · `story/ort_osterburg.jpg` · 21:9
Verwendung: Erster Angriff auf Osterburg (Dorf, 16×16)

```
evening, viewpoint: on a riverbank at eye level, looking at a watermill near a small town. A farmer's cart stands abandoned at the mill; undead stand in the mill doorway, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 104 · `story/ort_helmstedt.jpg` · 21:9
Verwendung: Erster Angriff auf Helmstedt (Kloster/Kirche, 16×16)

```
dusk, viewpoint: in front of a Romanesque monastery church at eye level. Monks carry a saint's reliquary out of the church in procession; undead block the procession's way in the foreground, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 133 · `story/ort_doberan.jpg` · 21:9
Verwendung: Erster Angriff auf Kloster Doberan (Kloster/Kirche, 16×16)

```
Living Cistercian monks in white habits flee through a monastery herb garden toward the viewer, skirts gathered up, trampling the herb beds, one stumbles over a watering can, one looks back and crosses himself. Behind them skeletons in rotten princely robes and coronets step out of the open church door. Dusk, viewpoint: in the herb garden at eye level, a tall brick abbey church behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 134 · `story/ort_wernigerode.jpg` · 21:9
Verwendung: Erster Angriff auf Wernigerode (Dorf, 16×16)

```
evening, viewpoint: in a narrow street of half-timbered houses at eye level, looking up the street toward a castle on a forested hill. Undead walk down the street toward the viewer; residents close their shutters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 135 · `story/ort_bielefeld.jpg` · 21:9
Verwendung: Erster Angriff auf Bielefeld (Dorf, 16×16)

```
morning, viewpoint: in a meadow where long strips of white linen are laid out to bleach, at eye level, looking up at a castle on a forested ridge. Undead walk across the linen and leave grey footprints, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 136 · `story/ort_goettingen.jpg` · 21:9
Verwendung: Erster Angriff auf Göttingen (Stadt, 32×32)

```
Skeletons climb on top of each other and form a slope of bones that reaches almost up to the top of a new smooth town wall. On the wall two living burghers with bearded faces and kettle hats push the first skull back with a pole. Grey day, viewpoint: at the foot of the wall at eye level, looking up along the wall, a round tower, wooden building scaffold on the right, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 137 · `story/ort_externsteine.jpg` · 21:9
Verwendung: Erster Angriff auf Externsteine (mythischer Ort, 32×32)

```
night, viewpoint: on the forest floor at the foot of tall weathered sandstone rock pillars, at eye level, looking up. A large relief of the Descent from the Cross is carved into one rock; glowing lines of light run up the rock like veins. Druids and Saxon spirits stand around the pillars; undead approach through the trees, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 138 · `story/ort_halberstadt.jpg` · 21:9
Verwendung: Erster Angriff auf Halberstadt (Kloster/Kirche, 32×32)

```
night, viewpoint: on the cathedral square at eye level, looking at the Gothic cathedral under construction. The cathedral windows glow with a holy light; undead stand at the square's edge and shield their eyes, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 139 · `story/ort_schierke.jpg` · 21:9
Verwendung: Erster Angriff auf Schierke (Dorf, 16×16)

```
night, viewpoint: at the end of a steep village lane at the forest edge, at eye level. Wooden houses with herbs and horseshoes over the doors, shutters closed. A witch with a besom stands in the lane and looks at undead coming out of the spruce forest in the foreground, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 140 · `story/ort_aurich.jpg` · 21:9
Verwendung: Erster Angriff auf Aurich (Dorf, 16×16)

```
A living Frisian chieftain in a fur cloak stands in the doorway of his fortified brick tower house and strikes down the first skeleton with a long sword, bone splinters fly; behind him men hastily drag a heavy bar and a table to the door, a crossbowman shoots from the window above. More undead press toward the door from all sides. Grey day, viewpoint: close to the door at eye level, a flat heath plain around, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 141 · `story/ort_rathenow.jpg` · 21:9
Verwendung: Erster Angriff auf Rathenow (Dorf, 16×16)

```
A living fisherman hacks with an axe at a skeletal arm that has come up in his fishing net and claws into the edge of the boat; the second fisherman has fallen backwards over the bench and screams, his hat floats away. A skull rises out of the water behind the net. Morning, viewpoint: in the water close to the boat at water level, a small town with a church on the far bank, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 142 · `story/ort_rostock.jpg` · 21:9
Verwendung: Erster Angriff auf Rostock (Stadt, 32×32)

```
A living fisherman in a wool cap runs straight toward the viewer with a scream, his basket flying from his hand, herrings scattered through the air. Behind him skeletons lunge out of thick white smoke between wooden racks full of hanging herrings, one bony hand grips his collar. Evening, viewpoint: on a riverbank among low smoking huts at eye level, tall church towers of a medieval town above the smoke, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 143 · `story/ort_teufelsmauer.jpg` · 21:9
Verwendung: Erster Angriff auf Teufelsmauer (mythischer Ort, 16×16)

```
dusk, viewpoint: in a field at eye level, looking at a long jagged ridge of sandstone rocks that runs across the landscape like a broken wall. On top of the rocks horned shadows sit; undead walk along the foot of the wall toward the viewer, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 144 · `story/ort_wittstock.jpg` · 21:9
Verwendung: Erster Angriff auf Wittstock (Dorf, 16×16)

```
night, viewpoint: in front of a castle with a tall round keep, at eye level. A bishop on horseback with a small escort gallops in through the gate; behind him, in the foreground, undead follow at a run, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 145 · `story/ort_quedlinburg.jpg` · 21:9
Verwendung: Erster Angriff auf Quedlinburg (Kloster/Kirche, 16×16)

```
Many skeletons climb a long steep stone stairway up a sandstone castle rock. Far away at the top of the stairs stands one tiny human figure, an abbess in a veil with a crozier, much smaller than the church door behind her. Above her a massive Romanesque abbey church with two towers on the rock. Dusk, viewpoint: in the lane at the foot of the rock, at eye level, looking up the stairs, the skeletons seen from behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 146 · `story/ort_hexentanzplatz.jpg` · 21:9
Verwendung: Erster Angriff auf Hexentanzplatz (mythischer Ort, 32×32)

```
A lich, a skeletal king with a bare skull face, an iron crown and a torn dark robe, dances with raised arms beside a great fire on a rocky plateau. Around him witches, wild old and young women with loose hair and ragged dresses, dance in a ring, brooms lie on the ground. Night, full moon, viewpoint: on the plateau high above a deep gorge at eye level, on the other side of the gorge a cliff, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 147 · `story/ort_muenden.jpg` · 21:9
Verwendung: Erster Angriff auf Münden (Dorf, 16×16)

```
Skeletons carry wooden barrels and bales on their shoulders from small open wooden river boats up a landing. One living fat merchant in a fur-trimmed robe stands beside them, holds up a parchment with a seal and protests in vain. Morning, viewpoint: on the riverbank where two rivers meet at eye level, a town of half-timbered houses and a church behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 148 · `story/ort_brandenburg.jpg` · 21:9
Verwendung: Erster Angriff auf Brandenburg (Stadt, 32×32)

```
A mass of skeletons wades through a wide river toward an island, seen from behind, the water up to their ribs. On the island a large medieval brick cathedral with two towers behind a wall, small lights in the windows. Dusk, viewpoint: on the riverbank among willows at eye level, no boats on the river, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 149 · `story/ort_paderborn.jpg` · 21:9
Verwendung: Erster Angriff auf Paderborn (Kloster/Kirche, 32×32)

```
Skeletons wade through a clear spring pool, and around their legs the water turns black like ink. On the edge in the foreground one living woman in a headscarf steps back and her clay jug breaks on the stones. Morning, viewpoint: outdoors at the edge of the pool at eye level, a large medieval cathedral with one mighty square tower rises directly behind the pool, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 150 · `story/ort_waren.jpg` · 21:9
Verwendung: Erster Angriff auf Waren (Dorf, 16×16)

```
Four skeletons in rags sit in a wooden rowing boat and row it toward the shore, bare skulls and bony hands on the oars. Behind them other fishing boats drift empty on a vast lake with no visible far shore. Dusk, mist on the water, viewpoint: on the lake shore at water level, looking across the lake at the approaching boat, no living people, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 151 · `story/ort_emden.jpg` · 21:9
Verwendung: Erster Angriff auf Emden (Stadt, 16×16)

```
A ghost ship, a single-masted medieval cog with one tattered square sail, a broken hull and skeletons at the rail, pale and glowing in the mist, approaches the harbour mouth from the open sea in the centre of the picture. At the sides of the harbour lie small medieval single-masted cogs with furled sails. Stormy dusk, viewpoint: on a harbour quay at eye level, looking out to sea, a few living sailors on the quay point at the ghost ship, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 152 · `story/ort_belzig.jpg` · 21:9
Verwendung: Erster Angriff auf Belzig (Dorf, 16×16)

```
dusk, viewpoint: on a castle tower behind a sentry, looking out over a wide flat landscape of heath and forest. Far away a long column of undead crosses the plain toward the castle; the sentry raises a horn to his mouth, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 153 · `story/ort_zerbst.jpg` · 21:9
Verwendung: Erster Angriff auf Zerbst (Dorf, 16×16)

```
Skeletons and living townsfolk dance hand in hand in a big ring, always one skeleton and one living person in turn, around a tall stone statue of a standing knight with an upright sword and a shield. A skeleton plays the fiddle. The living faces are full of horror. Night, torchlight, viewpoint: on a medieval market square at eye level, half-timbered houses around it, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 154 · `story/ort_nordhausen.jpg` · 21:9
Verwendung: Erster Angriff auf Nordhausen (Stadt, 16×16)

```
Living burghers with bearded faces, simple caps and spears stand shoulder to shoulder in front of a tall painted wooden statue of a knight, who stands upright and holds his sword straight up. Facing them in the foreground, seen from behind, stands a lich, a tall figure in a dark robe with an iron crown. Dusk, viewpoint: on a small market square behind the lich at eye level, half-timbered medieval houses and a small town hall, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 155 · `story/ort_kassel.jpg` · 21:9
Verwendung: Erster Angriff auf Kassel (Stadt, 32×32)

```
A living knight in armour on a rearing horse has driven his lance through the rib cage of a lich, a skeletal king with a bare skull face, an iron crown and a torn dark robe. The lich stands calmly, unhurt, and grips the lance with one bony hand. The shield of the knight shows a lion. Grey day, viewpoint: on a hillside at eye level, seen from the side, a medieval castle and town on a river in the valley behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 156 · `story/ort_bernburg.jpg` · 21:9
Verwendung: Erster Angriff auf Bernburg (Dorf, 16×16)

```
evening, viewpoint: on the Saale river bank below a steep sandstone cliff, at eye level, looking up at a castle with a round tower on top. Undead climb the cliff path toward the castle; a boat on the river turns away, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 157 · `story/ort_lehnin.jpg` · 21:9
Verwendung: Erster Angriff auf Kloster Lehnin (Kloster/Kirche, 16×16)

```
Three living monks in plain hooded robes, bareheaded with shaved tonsures, carry a small lead box to an open hole in the brick wall of a cloister walk. Far behind them at the end of the arcade stands a single dark figure, a skeletal king with a skull face and an iron crown. Evening, viewpoint: in the cloister walk of a brick monastery at eye level, looking along the pointed arches, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 158 · `story/ort_neuruppin.jpg` · 21:9
Verwendung: Erster Angriff auf Neuruppin (Dorf, 16×16)

```
A lich, a tall figure in a dark robe with an iron crown, stands in the open door of a church in the foreground, seen from behind. The people on the benches turn their living frightened faces toward him. In the pulpit a living friar, bareheaded with a shaved tonsure, stops in the middle of his sermon with a raised finger; on the wall behind him a painting of a horned devil. Evening, viewpoint: behind the lich at the church door at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 159 · `story/ort_muenster.jpg` · 21:9
Verwendung: Erster Angriff auf Münster (Kloster/Kirche, 32×32)

```
dusk, viewpoint: on a cathedral square at eye level, looking at a large Gothic cathedral with two towers. Mounted knights with crosses on their shields gather in front; undead fill the square in the foreground, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 160 · `story/ort_nauen.jpg` · 21:9
Verwendung: Erster Angriff auf Nauen (Dorf, 16×16)

```
Living farmers run across a field toward the viewer, hoes and baskets thrown away, a mother carries her child, an old man is pulled along by two others, all of them look terrified. Behind them, filling the whole width of the flat moor, a long line of undead comes closer. Grey day, viewpoint: on a field dike at eye level, a small town with a church tower at the side, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 161 · `story/ort_treuenbrietzen.jpg` · 21:9
Verwendung: Erster Angriff auf Treuenbrietzen (Dorf, 16×16)

```
A living town elder kneels in the dirt before the crowned lich, his head bowed, his trembling hands hold up a big iron key; behind him the townsfolk have fallen to their knees too, some hide their faces, a mother covers the eyes of her child. The lich, seen from behind in the foreground, stretches out a bony hand for the key. Dusk, viewpoint: on a market square behind the lich at eye level, a church and medieval houses around, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

### Story-Bilder Orte Nr. 053–083 (eingebaut 23.12.2026)

Von Claude direkt in Kevins ComfyUI erzeugt (Qwen Image 2.1, 25 Schritte, 2160 × 928), JPG Qualität 84. Retuschiert: Nr. 065 (Ratzeburg, erfundene Untertitel), Nr. 069 (Hagenow, heller Strich unten).

#### Nr. 053 · `story/ort_achim.jpg` · 21:9
Verwendung: Erster Angriff auf Achim (Dorf, 16×16)

```
Living farmers on the top of a river dike fight desperately: they strike down with spades and pitchforks at skeletons that dig into the slope below them, one farmer is pulled down by the leg, a woman runs along the dike toward the village waving both arms to warn it. Water already bursts through a gap in the dike. Grey day, viewpoint: on top of the dike at eye level, looking along it, high water on one side, a village with a church on a slope on the other, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 054 · `story/ort_hoya.jpg` · 21:9
Verwendung: Erster Angriff auf Hoya (Dorf, 16×16)

```
Skeletons dig a tunnel deep under a castle with bony hands and pickaxes and crawl upward toward its cellars. The picture is a cut through the earth like in an old engraving: below in the dark soil the tunnel with the skeletons, tree roots and old graves; above on the surface a proud medieval castle with banners beside a river with a small ferry raft. Viewpoint: seen from the side, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 055 · `story/ort_teufelsmoor.jpg` · 21:9
Verwendung: Erster Angriff auf Teufelsmoor (mythischer Ort, 16×16)

```
night, viewpoint: standing on a narrow plank path across a dark moor, looking ahead. Black pools of water and peat banks, a few crooked birches. Will-o'-the-wisps hover over the water as small glowing orbs and lead toward deeper water. In a pool to the left a bog body with leathery skin rises, a rope around its neck. Low mist, the moon behind clouds, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 056 · `story/ort_wittingen.jpg` · 21:9
Verwendung: Erster Angriff auf Wittingen (Dorf, 16×16)

```
A lich, a skeletal king with a bare skull face, an iron crown and a long dark robe, stands alone on a road before a town wall and looks up; far behind him a dark mass of skeletons waits. In the foreground on top of the wall three living burghers in kettle hats, seen from behind, lean over the battlements and look down at him; one crosses himself. Grey day, viewpoint: on the town wall behind the burghers, looking down onto the road and wide heath, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 057 · `story/ort_moelln.jpg` · 21:9
Verwendung: Erster Angriff auf Mölln (Dorf, 16×16)

```
A skeletal jester in a ragged fool's cap with bells stands upright in his open grave, visible from the chest up, laughs with a wide open jaw and holds up a round hand mirror. An owl sits on the edge of the grave. In front of him in the foreground, seen from behind, stands a tall figure in a dark robe with an iron crown, whose skull face is reflected in the mirror. Night, full moon, viewpoint: in a small churchyard at eye level, a brick church tower behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 058 · `story/ort_burgdorf.jpg` · 21:9
Verwendung: Erster Angriff auf Burgdorf (Dorf, 16×16)

```
A skeleton in rags bends over a fallen messenger on a road and holds up a sealed letter in its bony hand; more letters lie scattered on the ground beside a leather bag. A riderless horse gallops away. More skeletons climb out of the ditch. Dusk, viewpoint: on the road at eye level, a small medieval town gate and a castle tower in the distance, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 059 · `story/ort_syke.jpg` · 21:9
Verwendung: Erster Angriff auf Syke (Dorf, 16×16)

```
Skeletons in ragged shrouds advance in a wide line between the trunks of an oak forest. In front of them five red deer leap toward the viewer in panic. On the right one living hunter with a crossbow sits on a fallen trunk with his back to the skeletons and looks at the deer in surprise. Morning mist, viewpoint: in the forest at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 060 · `story/ort_hitzacker.jpg` · 21:9
Verwendung: Erster Angriff auf Hitzacker (Dorf, 16×16)

```
autumn, viewpoint: on a vineyard slope above a small town on an island where two rivers meet, looking down over the rows of vines. Harvesters with baskets flee down the slope. In the foreground undead pick grapes with bony fingers and crush them, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 061 · `story/ort_nienburg.jpg` · 21:9
Verwendung: Erster Angriff auf Nienburg (Dorf, 16×16)

```
One living proud count in plate armour, on foot, stands alone at the end of a wooden landing stage with a drawn sword and his legs apart. Dripping skeletons climb out of the river onto the landing stage in front of him and behind him. Beside the landing lies a small open medieval river boat with a single mast. Grey day, viewpoint: on the riverbank at eye level, on the far bank a medieval castle with two round towers, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 062 · `story/ort_bremen.jpg` · 21:9
Verwendung: Erster Angriff auf Bremen (Stadt, 32×32)

```
foggy morning, viewpoint: on the Weser river bank at a wooden landing stage, looking toward a Hanseatic town: a large cathedral with two towers, gabled houses, and in the market place a tall wooden statue of a knight with a sword and shield. Cogs at anchor. Undead wade out of the river onto the landing stage in the foreground, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 063 · `story/ort_oldesloe.jpg` · 21:9
Verwendung: Erster Angriff auf Oldesloe (Dorf, 16×16)

```
viewpoint: inside a small salt-boiling house at eye level. Steam rises from large flat iron pans over fires; salt boilers with rakes turn toward the open door, where undead stand against the daylight, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 064 · `story/ort_dannenberg.jpg` · 21:9
Verwendung: Erster Angriff auf Dannenberg (Dorf, 16×16)

```
evening, viewpoint: on the low marshy bank of a slow river, at eye level, looking toward a round stone castle tower rising over a small town. Cattle on the pasture run away. Undead come through the reeds along the river toward the tower, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 065 · `story/ort_ratzeburg.jpg` · 21:9
Verwendung: Erster Angriff auf Ratzeburg (Kloster/Kirche, 16×16)

```
dusk, viewpoint: at the land end of a long causeway across a lake, at eye level, looking along it toward an island with a large Romanesque brick cathedral. On the causeway undead march toward the island; others wade through the lake on both sides, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 066 · `story/ort_neustadt.jpg` · 21:9
Verwendung: Erster Angriff auf Neustadt am Rübenberge (Dorf, 16×16)

```
dusk, viewpoint: on a meadow by the Leine river, at eye level, looking at a small castle beside a town. Its garrison rides out over the bridge with lances. In the foreground undead stand in a line between the willows and wait, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 067 · `story/ort_hannover.jpg` · 21:9
Verwendung: Erster Angriff auf Hannover (Stadt, 32×32)

```
evening, viewpoint: outside the town wall on the Leine river meadows, at eye level, looking at a brick town wall with a gate and, behind it, an unfinished brick church tower surrounded by wooden scaffolding. Workers flee from the scaffolding. In the foreground, on the meadows, undead advance in a loose line, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 068 · `story/ort_salzwedel.jpg` · 21:9
Verwendung: Erster Angriff auf Salzwedel (Dorf, 16×16)

```
Living councillors in fur-trimmed robes have jumped up from a long council table in terror: chairs are overturned, one crawls under the table, two press themselves against the wall, an old man clutches his chest, goblets roll over the table top. In the open door at the far end stands the crowned lich with a bare skull face, skeletons behind him. Evening, viewpoint: inside a brick town hall at the near end of the table, looking down its length, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 069 · `story/ort_hagenow.jpg` · 21:9
Verwendung: Erster Angriff auf Hagenow (Dorf, 16×16)

```
Living villagers stand shoulder to shoulder in front of their town gate, their knees bent, flails and pitchforks raised to strike, teeth clenched and eyes wide with fear; behind them women pull children through the closing gate. Skeletons charge at them across the heath and are only a few steps away. Evening, viewpoint: beside the defenders at eye level, a sandy road through pine heath, a modest town with a church tower behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 070 · `story/ort_segeberg.jpg` · 21:9
Verwendung: Erster Angriff auf Segeberg (Stadt, 16×16)

```
viewpoint: inside a white limestone cave below a hill, standing deep in a passage and looking toward the cave mouth, which shows daylight. Undead with torches walk through the passage toward the exit; beyond the cave mouth, high above, a castle wall is just visible on the hilltop, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 071 · `story/ort_gifhorn.jpg` · 21:9
Verwendung: Erster Angriff auf Gifhorn (Dorf, 16×16)

```
Skeletons lead a long line of open two-wheeled ox carts, loaded with wooden salt barrels, away from a town and toward the viewer. A wooden signpost has fallen over beside the road. Grey day, viewpoint: on a sandy road at eye level, behind the carts a small medieval castle where two rivers meet, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 072 · `story/ort_delmenhorst.jpg` · 21:9
Verwendung: Erster Angriff auf Delmenhorst (Dorf, 16×16)

```
night, viewpoint: on a narrow wooden bridge over a swamp, looking toward a small castle. A single guard with a lantern stands at the far end; undead come across the bridge toward him, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 073 · `story/ort_itzehoe.jpg` · 21:9
Verwendung: Erster Angriff auf Itzehoe (Dorf, 16×16)

```
Three tall skeletons in ragged cloaks with herding staffs drive a herd of cows along a path. The hat of a herdsman lies in the grass in the foreground. Dusk, viewpoint: on flat green marshland with drainage ditches at eye level, a small medieval town with a convent church on the horizon, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 074 · `story/ort_neumuenster.jpg` · 21:9
Verwendung: Erster Angriff auf Neumünster (Dorf, 16×16)

```
A procession of skeletons in rotten monk habits walks out of open graves toward the door of a ruined church, bare skulls under the hoods, burning candles in their bony hands. Night, moonlight, viewpoint: in an overgrown monastery cemetery at eye level, seen from the side, grave slabs pushed aside, tall grass and brambles, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 075 · `story/ort_gadebusch.jpg` · 21:9
Verwendung: Erster Angriff auf Gadebusch (Dorf, 16×16)

```
A skeletal tax collector with a bare skull face and a dark hood sits behind a wooden table with a pair of scales and holds out an open bony hand; two skeletons with spears stand behind him. Before the table a queue of living farmers in linen smocks with sacks of grain, their faces pale with fear. Dusk, viewpoint: on a village square at eye level, behind them a squat medieval brick church, empty sky, bare unpaved ground, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 076 · `story/ort_peine.jpg` · 21:9
Verwendung: Erster Angriff auf Peine (Dorf, 16×16)

```
grey day, viewpoint: in front of a small fortified castle with an earthen rampart, at eye level. Soldiers with crossbows shoot from the rampart; the bolts stick in the skeletons in the foreground, which keep walking, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 077 · `story/ort_luebeck.jpg` · 21:9
Verwendung: Erster Angriff auf Lübeck (Stadt, 64×64)

```
dawn, viewpoint: on the bank of the Trave river opposite the town, at eye level, looking across the water at a Hanseatic town on its island hill: a skyline of tall green-roofed brick church spires, high gabled warehouses along the quay, cogs at anchor. In the foreground undead stand in the shallow water among the reeds, seen from behind, facing the town, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 078 · `story/ort_kloetze.jpg` · 21:9
Verwendung: Erster Angriff auf Klötze (Dorf, 16×16)

```
dusk, viewpoint: in a forest clearing at eye level, looking at a small castle. Guards play dice at the gate; undead step out of the forest behind them, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 079 · `story/ort_otterndorf.jpg` · 21:9
Verwendung: Erster Angriff auf Otterndorf (Dorf, 16×16)

```
Skeletons dig with their bare hands through a high grass-covered earth dike; seawater bursts through the gap in a strong torrent and floods the green land below. On the right behind the dike a thatched farmhouse and three living farmers with spades who run away. Storm, viewpoint: on the land side at the foot of the dike at eye level, high waves behind the dike, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 080 · `story/ort_schwerin.jpg` · 21:9
Verwendung: Erster Angriff auf Schwerin (Stadt, 64×64)

```
dusk, viewpoint: on the shore of a large lake, at eye level, looking across the water to a castle on an island and a town with a cathedral on the opposite shore. On the lake a boat with a ducal banner; undead stand on the shore in the foreground and watch it, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 081 · `story/ort_fallersleben.jpg` · 21:9
Verwendung: Erster Angriff auf Fallersleben (Dorf, 16×16)

```
A lich, a skeletal king with a bare skull face, an iron crown and a long dark robe, walks alone down the middle of an empty village street toward the viewer. On both sides thatched timber-framed houses with closed shutters; through the gaps of a few shutters frightened living faces look out. A dropped basket of apples lies on the ground. Evening, viewpoint: in the village street at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 082 · `story/ort_pestrup.jpg` · 21:9
Verwendung: Erster Angriff auf Pestruper Gräberfeld (mythischer Ort, 16×16)

```
dusk, viewpoint: on the top of a low burial mound at eye level, looking out over a heath covered with hundreds of round grave mounds to the horizon. Pale lights hover over the mounds; heath spirits in the shape of mist figures stand between them, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 083 · `story/ort_hildesheim.jpg` · 21:9
Verwendung: Erster Angriff auf Hildesheim (Kloster/Kirche, 32×32)

```
dusk, viewpoint: in a small cathedral cloister courtyard at eye level, looking at an old rose bush climbing up the apse wall of a Romanesque cathedral. The crowned lich stands beside it with his bony hand on the trunk; where he touches it, the roses wither, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

### Story-Bilder Orte Nr. 105–132 und UI-Entwürfe (eingebaut 13.12.2026)

Aus Kevins ComfyUI-Ordner `ComfyClaude` (`Qwen_image_2.1_00259` = Nr. 105 bis `00286` = Nr. 132), 2160 × 928, auf 2208 × 960 gebracht, JPG Qualität 84. Nr. 127 (Osterode): Dürer-Monogramm unten rechts wegretuschiert.

Dazu die frühen UI-Entwürfe vom 9.11. als JPG unter `assets/ui/<Ordner>/` (eingebaut am 13.12.): Symbole 320 × 320 (Ressourcen, Aktionen, Werte, Tageszeiten), Banner 864 × 368, Wappen, Pantheon-Siegel und Artefakte 560 × 560, Gebäude 640 × 480, Einheitenbilder 480 × 640. Die Symbole sind klein; wenn sie größer gebraucht werden, neu erzeugen. Retuschiert: Nr. 337 (Bogner, Jahreszahl), Nr. 351 (Knochendrache, Signatur „Albrecht Dürer“), Nr. 352 (Wasserleiche, „Anno Dni 1371“ und Monogramm). Nicht übernommen und weiter offen: Grundlagen (Papier, Rahmen, Ecke, Trenner, Titelbilder – falsches Verhältnis oder zu klein), Nr. 250 `act_los` und Nr. 257 `act_abziehen` (passen nicht als Symbol), Nr. 340 Schleuderer (nur quadratischer Entwurf), Nr. 356 Ratsherr (lateinischer Text im Bild).

#### Nr. 105 · `story/ort_parchim.jpg` · 21:9
Verwendung: Erster Angriff auf Parchim (Dorf, 16×16)

```
grey morning, viewpoint: on a bridge over a river, looking toward a town with two church towers. Townsmen from both ends of the town run together onto the bridge with pitchforks and spears; undead approach from the viewer's side, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 106 · `story/ort_cloppenburg.jpg` · 21:9
Verwendung: Erster Angriff auf Cloppenburg (Dorf, 16×16)

```
grey day, viewpoint: in front of a small castle with an earthen rampart, at eye level. A rider gallops away from the castle to fetch help; undead block his way in the foreground, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 107 · `story/ort_gandersheim.jpg` · 21:9
Verwendung: Erster Angriff auf Stift Gandersheim (Kloster/Kirche, 16×16)

```
A living young nun with a gentle face stands on a small wooden stage and reads aloud from an open book, her hand trembles. Before her on rows of benches sit skeletons in rags like an audience and listen, seen from behind. Candlelight, viewpoint: in a vaulted Romanesque convent hall behind the benches at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 108 · `story/ort_perleberg.jpg` · 21:9
Verwendung: Erster Angriff auf Perleberg (Dorf, 16×16)

```
grey day, viewpoint: on a market square at eye level, looking at a stone statue of a knight with a sword in front of a town hall. Undead stand in front of the statue; the townsfolk have fled into the houses and peer from the windows, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 109 · `story/ort_einbeck.jpg` · 21:9
Verwendung: Erster Angriff auf Einbeck (Stadt, 16×16)

```
viewpoint: in a vaulted brewery cellar at eye level, looking along rows of barrels. Undead smash barrels; beer runs over the floor; a brewer with a candle stands frozen at the stairs, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 110 · `story/ort_stendal.jpg` · 21:9
Verwendung: Erster Angriff auf Stendal (Stadt, 16×16)

```
dusk, viewpoint: on a road at eye level, looking at a tall ornate brick town gate. Merchants close the gate; undead press against it from outside in the foreground, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 111 · `story/ort_seesen.jpg` · 21:9
Verwendung: Erster Angriff auf Seesen (Dorf, 16×16)

```
Living merchants whip their packhorses into a gallop toward the viewer, bent low over the necks of the horses, looking back in panic, bales falling off and rolling on the road. Close behind them undead in rags run after them with stretched arms, one clings to the tail of the last horse. Evening, viewpoint: on the road at eye level, a small town with a castle on a hill behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 112 · `story/ort_haldensleben.jpg` · 21:9
Verwendung: Erster Angriff auf Haldensleben (Dorf, 16×16)

```
dusk, viewpoint: in front of a town wall with a brick gate tower, at eye level. Burghers with spears and shields stand bravely in front of the gate; facing them, in the foreground, a dense mass of undead seen from behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 113 · `story/ort_jever.jpg` · 21:9
Verwendung: Erster Angriff auf Jever (Dorf, 16×16)

```
Living Frisian peasants on the top of a dike thrust long spears down the slope at a wave of undead that climbs up to them out of the mudflats, their mouths open in a battle cry, one is wrestling with a skeleton. Grey stormy day, viewpoint: on the dike among the fighters at eye level, looking along the dike, a small castle in the marsh on the land side, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 114 · `story/ort_goslar.jpg` · 21:9
Verwendung: Erster Angriff auf Goslar (Stadt, 32×32)

```
dusk, viewpoint: on the slope of a mining mountain at eye level, looking down onto a town with many church towers and a long Romanesque imperial palace. Mine entrances and spoil heaps on the slope; undead come out of a mine adit right in front of the viewer, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 115 · `story/ort_tangermuende.jpg` · 21:9
Verwendung: Erster Angriff auf Tangermünde (Dorf, 16×16)

```
dusk, viewpoint: on the low opposite bank of a wide river, looking across to a high bank with a large brick castle and a town. Undead wade out into the river toward the castle; a boatman pushes off in panic, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 116 · `story/ort_hackelberg.jpg` · 21:9
Verwendung: Erster Angriff auf Hackelbergs Grab (mythischer Ort, 32×32)

```
stormy night, viewpoint: in a forest clearing at eye level, looking toward an old grave slab under an oak. Above the treetops the Wild Hunt rushes through the clouds: a rider with a hunting horn, hounds and horses drawn in fine light lines. Undead approach the grave in the foreground, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 117 · `story/ort_schleswig.jpg` · 21:9
Verwendung: Erster Angriff auf Schleswig (Kloster/Kirche, 32×32)

```
dusk, viewpoint: on the top of an old grass-covered semicircular earth rampart beside a long inlet, looking across the water toward a town with a large brick cathedral. Out of the rampart below the viewer, Viking skeletons with round shields and axes climb, turning toward the cathedral, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 118 · `story/ort_northeim.jpg` · 21:9
Verwendung: Erster Angriff auf Northeim (Dorf, 16×16)

```
night, viewpoint: in a monastery crypt at eye level, looking at stone tombs of counts. The tomb lids slide aside; skeletal counts in rotting robes sit up, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 119 · `story/ort_herford.jpg` · 21:9
Verwendung: Erster Angriff auf Herford (Kloster/Kirche, 16×16)

```
evening, viewpoint: in the courtyard of a convent at eye level, looking toward a Romanesque church. Canonesses in fine robes flee across the courtyard; undead enter through the gate, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 120 · `story/ort_lemgo.jpg` · 21:9
Verwendung: Erster Angriff auf Lemgo (Dorf, 16×16)

```
night, viewpoint: in a weaver's workshop at eye level, looking at looms and spinning wheels. A spinning wheel turns by itself; through the window undead pass in the street, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 121 · `story/ort_havelberg.jpg` · 21:9
Verwendung: Erster Angriff auf Havelberg (Kloster/Kirche, 16×16)

```
dusk, viewpoint: on the river below a hill, at eye level, looking up at a large cathedral on the hilltop. Its bells swing wildly in the tower; undead climb the slope toward the cathedral, seen from behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 122 · `story/ort_harzburg.jpg` · 21:9
Verwendung: Erster Angriff auf Harzburg (Dorf, 16×16)

```
dusk, viewpoint: on a forested mountain top among ruined castle walls, at eye level. Scattered bones lie among the stones of a broken burial vault; undead servants gather them carefully into baskets. A small village at the foot of the mountain far below, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 123 · `story/ort_iberg.jpg` · 21:9
Verwendung: Erster Angriff auf Zwergenlöcher am Iberg (mythischer Ort, 16×16)

```
viewpoint: at the mouth of a limestone cave in a forested mountain slope, looking into the cave. Deep inside, small lights and the silhouettes of dwarfs with hammers; undead with torches step into the cave from behind the viewer, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 124 · `story/ort_guestrow.jpg` · 21:9
Verwendung: Erster Angriff auf Güstrow (Stadt, 16×16)

```
night, viewpoint: inside the nave of a brick cathedral at eye level, looking toward the choir. The lid of a stone tomb with the effigy of a prince has shifted; a skeletal hand with a signet ring pushes it aside. Candles flicker, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 125 · `story/ort_osnabrueck.jpg` · 21:9
Verwendung: Erster Angriff auf Osnabrück (Kloster/Kirche, 32×32)

```
night, viewpoint: in a cathedral crypt at eye level, looking at a saint's shrine on an altar. Around the shrine, old graves open; skeletons rise and kneel mockingly before the shrine, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 126 · `story/ort_burg.jpg` · 21:9
Verwendung: Erster Angriff auf Burg (Dorf, 16×16)

```
windy day, viewpoint: in a field outside a town where long lengths of cloth hang on wooden drying frames, at eye level, looking along a row of frames. Between the billowing cloths undead walk toward the viewer; a cloth maker runs away, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 127 · `story/ort_osterode.jpg` · 21:9
Verwendung: Erster Angriff auf Osterode (Dorf, 16×16)

```
winter, viewpoint: on a snowy riverbank at eye level, looking toward a small town with a church. The mill wheel is frozen; undead walk across the frozen river toward the town, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 128 · `story/ort_corvey.jpg` · 21:9
Verwendung: Erster Angriff auf Kloster Corvey (Kloster/Kirche, 16×16)

```
Three living young monks with fleshy round faces, thick dark hair around a tonsure and long hooded habits run in panic down a river bank toward a boat, mouths open in a scream, heavy books clutched to their chests, books falling into the mud; a fourth living monk with a full brown beard stands in the boat and stretches out his hand to them. Far behind them, clearly apart, a row of skeletons with bare skulls comes down the bank. Evening, viewpoint: beside the boat at eye level, looking up the bank to a Carolingian abbey church with a massive westwork of two towers, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 129 · `story/ort_ilsenburg.jpg` · 21:9
Verwendung: Erster Angriff auf Ilsenburg (Dorf, 16×16)

```
morning, viewpoint: in a monastery garden at eye level, looking past a Romanesque church toward a high bare mountain on the horizon. Monks stand in the garden and look toward the mountain; on the path along the river in the foreground undead approach the monastery wall, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 130 · `story/ort_genthin.jpg` · 21:9
Verwendung: Erster Angriff auf Genthin (Dorf, 16×16)

```
morning, viewpoint: in a flat-bottomed boat in a reed marsh, looking ahead. A reed cutter with a sickle stands in a boat in front; the reeds part, and pale faces of undead rise from the water between the stalks, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 131 · `story/ort_oschersleben.jpg` · 21:9
Verwendung: Erster Angriff auf Oschersleben (Dorf, 16×16)

```
grey day, viewpoint: standing at the near end of a narrow earth causeway through a swamp, looking along it toward a small castle and town. Undead march single file along the causeway; reeds and black water on both sides, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 132 · `story/ort_husum.jpg` · 21:9
Verwendung: Erster Angriff auf Husum (Dorf, 16×16)

```
A long procession of drowned dead walks across wet mudflats toward the viewer, skeletons in rotten medieval robes, seaweed and shells hanging from their bones; the first one carries a small bronze church bell in its arms. Low tide at dusk, viewpoint: on a grass dike at eye level, looking out over the mudflats, on the horizon the broken walls of a sunken church, gulls, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 239 · `icons/res_leichen.jpg` · 1:1
Verwendung: Ressource Leichen (Leiste unten, Kosten)

```
a shrouded human corpse lying on a wooden plank, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 240 · `icons/res_knochen.jpg` · 1:1
Verwendung: Ressource Knochen (Leiste unten, Kosten)

```
a pile of bones with a skull on top, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 241 · `icons/res_seelen.jpg` · 1:1
Verwendung: Ressource Seelen (Leiste unten, Kosten)

```
a small wailing ghost-like soul flame rising from a clay urn, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 242 · `icons/res_wissen.jpg` · 1:1
Verwendung: Ressource Wissen (Leiste unten, Kosten)

```
an old open grimoire with a skull resting on it, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 243 · `icons/res_kommando.jpg` · 1:1
Verwendung: Ressource Kommando (Leiste unten, Kosten)

```
a tattered black war banner on a bone pole, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 244 · `icons/act_huegelgrab.jpg` · 1:1
Verwendung: Hügelgrab

```
a bronze-age burial mound with a stone entrance, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 245 · `icons/act_rekrutieren.jpg` · 1:1
Verwendung: Rekrutieren

```
a skeletal hand rising out of a grave, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 246 · `icons/act_bauen.jpg` · 1:1
Verwendung: Bauen

```
a hammer and chisel crossed over a stone block with a skull carving, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 247 · `icons/act_rasten.jpg` · 1:1
Verwendung: Rasten

```
a crescent moon above a smouldering campfire, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 248 · `icons/act_inventar.jpg` · 1:1
Verwendung: Inventar

```
an iron-bound wooden chest with a crown and a horn inside, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 249 · `icons/act_menue.jpg` · 1:1
Verwendung: Menü

```
a closed book with clasps and a ribbon, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 251 · `icons/act_chronik.jpg` · 1:1
Verwendung: Chronik

```
a rolled parchment scroll with a quill, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 252 · `icons/act_bedrohung.jpg` · 1:1
Verwendung: Bedrohung

```
a burning torch and a pitchfork crossed, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 253 · `icons/act_ley_sprung.jpg` · 1:1
Verwendung: Ley-Sprung

```
a standing stone with a spiral carving and a crackling beam of light, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 254 · `icons/act_portal.jpg` · 1:1
Verwendung: Portal errichten

```
a stone arch of two menhirs and a lintel with a swirling void inside, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 255 · `icons/act_zug_beenden.jpg` · 1:1
Verwendung: Zug beenden

```
an hourglass with the sand run out, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 256 · `icons/act_rueckzug.jpg` · 1:1
Verwendung: Rückzug

```
a lowered torn banner and footprints leading away, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 258 · `icons/act_kanten.jpg` · 1:1
Verwendung: Feldkanten

```
a small hexagonal tiling drawn as engraved lines, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 259 · `icons/act_token.jpg` · 1:1
Verwendung: Token-Modus

```
a round wax seal with a skull imprint, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 260 · `icons/act_hilfe.jpg` · 1:1
Verwendung: Hilfe

```
an open book with a pointing hand (manicule), single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 261 · `icons/stat_leben.jpg` · 1:1
Verwendung: Lebenspunkte

```
an anatomical human heart, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 262 · `icons/stat_schaden.jpg` · 1:1
Verwendung: Schaden

```
a notched broadsword, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 263 · `icons/stat_nahkampf.jpg` · 1:1
Verwendung: Nahkampf

```
a clenched armoured gauntlet, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 264 · `icons/stat_reichweite.jpg` · 1:1
Verwendung: Reichweite

```
a crossbow bolt and a longbow, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 265 · `icons/stat_bewegung.jpg` · 1:1
Verwendung: Bewegung

```
bare skeletal feet walking, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 266 · `icons/stat_initiative.jpg` · 1:1
Verwendung: Initiative

```
a lightning bolt striking a skull, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 267 · `icons/stat_ruestung.jpg` · 1:1
Verwendung: Rüstung

```
a dented heater shield, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 268 · `icons/stat_magieresistenz.jpg` · 1:1
Verwendung: Magieresistenz

```
a pentagram drawn in a circle, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 269 · `icons/stat_seelenschild.jpg` · 1:1
Verwendung: Seelenschild

```
a shield made of swirling ghostly faces, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 270 · `icons/stat_energie.jpg` · 1:1
Verwendung: Energie

```
a burning candle stub, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 271 · `icons/stat_auge.jpg` · 1:1
Verwendung: Sicht

```
a single wide-open human eye, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 272 · `icons/stat_ohr.jpg` · 1:1
Verwendung: Gehör

```
a human ear, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 273 · `icons/stat_nase.jpg` · 1:1
Verwendung: Geruch

```
a human nose sniffing, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 274 · `icons/stat_ahnungslos.jpg` · 1:1
Verwendung: Wache ahnungslos

```
a sleeping guard's closed eye with a small Z-like curl of breath, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 275 · `icons/stat_misstrauisch.jpg` · 1:1
Verwendung: Wache misstrauisch

```
a half-open suspicious eye under a raised eyebrow, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 276 · `icons/stat_alarmiert.jpg` · 1:1
Verwendung: Wache alarmiert

```
a ringing church bell, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 277 · `icons/stat_fuehrerlos.jpg` · 1:1
Verwendung: Führerlos

```
a broken commander's staff, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 278 · `icons/stat_ueberraschung.jpg` · 1:1
Verwendung: Überraschungstreffer

```
a dagger striking from a shadow, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 279 · `icons/zeit_nacht.jpg` · 1:1
Verwendung: Tageszeit Nacht

```
round medallion: a full moon with a skull face among stars, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 280 · `icons/zeit_morgen.jpg` · 1:1
Verwendung: Tageszeit Morgen

```
round medallion: a pale sun rising through mist over heather, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 281 · `icons/zeit_tag.jpg` · 1:1
Verwendung: Tageszeit Tag

```
round medallion: a blazing sun with a stern face and long rays, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 282 · `icons/zeit_abend.jpg` · 1:1
Verwendung: Tageszeit Abend

```
round medallion: a setting sun behind a gallows on a hill, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 283 · `banner/rekrutieren.jpg` · 21:9
Verwendung: Fenster Rekrutieren

```
necromancer raising skeletons and corpses from open graves in a churchyard, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 284 · `banner/bauen.jpg` · 21:9
Verwendung: Fenster Bauen

```
skeleton workers building a bone-and-stone hall inside a huge burial mound, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 285 · `banner/chronik.jpg` · 21:9
Verwendung: Fenster Chronik

```
an old monk-chronicler writing by candlelight, a skeleton dictating over his shoulder, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 286 · `banner/inventar.jpg` · 21:9
Verwendung: Fenster Inventar

```
a treasure vault with a crown, a sword, a horn and relics among bones, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 287 · `banner/rasten.jpg` · 21:9
Verwendung: Fenster Rasten

```
an undead army camped around fires under a crescent moon on a heath, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 288 · `banner/ley.jpg` · 21:9
Verwendung: Fenster Ley-Sprung

```
standing stones linked by glowing lines across a dark landscape, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 289 · `banner/spielstaende.jpg` · 21:9
Verwendung: Fenster Spielstände

```
a monk's desk with stacked books and an hourglass, a skull as bookend, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 290 · `banner/sieg.jpg` · 21:9
Verwendung: Fenster Kampf gewonnen

```
skeletons raising tattered banners over a burning village, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 291 · `banner/niederlage.jpg` · 21:9
Verwendung: Fenster Kampf verloren

```
a field of shattered skeletons, crows feeding, a priest blessing the ground, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 292 · `banner/rueckzug.jpg` · 21:9
Verwendung: Fenster Rückzug

```
an undead column retreating through a forest in the rain, stragglers falling behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 293 · `banner/belagerung.jpg` · 21:9
Verwendung: Fenster Ummauerte Stadt / Abziehen

```
a fortified Hanseatic town wall with towers and a gate under siege by giants and a bone ballista, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 294 · `portraits/chronist.jpg` · 1:1
Verwendung: Erzähler-Leiste (Chronist)

```
bust portrait of an old gaunt monk-chronicler with quill and spectacles, hollow eyes, cowl, in a round frame, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 295 · `portraits/hinweis.jpg` · 1:1
Verwendung: Hinweis-Symbol der Erzähler-Leiste

```
an oil lamp with a small flame, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 296 · `wappen/untote.jpg` · 1:1
Verwendung: Fraktion Untote (Bedrohung, Ortsinfo, Minimap)

```
heraldic shield, coat of arms: a crowned skull over two crossed femurs, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 297 · `wappen/hanse.jpg` · 1:1
Verwendung: Fraktion Hanse (Bedrohung, Ortsinfo, Minimap)

```
heraldic shield, coat of arms: a Hanseatic cog ship with a single sail, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 298 · `wappen/welfen.jpg` · 1:1
Verwendung: Fraktion Welfen (Bedrohung, Ortsinfo, Minimap)

```
heraldic shield, coat of arms: a leaping lion, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 299 · `wappen/askanier.jpg` · 1:1
Verwendung: Fraktion Askanier (Bedrohung, Ortsinfo, Minimap)

```
heraldic shield, coat of arms: a bear on a crenellated wall, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 300 · `wappen/klerus.jpg` · 1:1
Verwendung: Fraktion Klerus (Bedrohung, Ortsinfo, Minimap)

```
heraldic shield, coat of arms: a crozier and a crucifix crossed, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 301 · `wappen/hexen.jpg` · 1:1
Verwendung: Fraktion Hexen und Haine (Bedrohung, Ortsinfo, Minimap)

```
heraldic shield, coat of arms: a broom, a black cat and a sickle moon, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 302 · `wappen/grafen.jpg` · 1:1
Verwendung: Fraktion Grafen (Bedrohung, Ortsinfo, Minimap)

```
heraldic shield, coat of arms: a castle tower with a count's coronet, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 303 · `wappen/mecklenburg.jpg` · 1:1
Verwendung: Fraktion Mecklenburg (Bedrohung, Ortsinfo, Minimap)

```
heraldic shield, coat of arms: a crowned bull's head, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 304 · `wappen/wettiner.jpg` · 1:1
Verwendung: Fraktion Wettiner (Bedrohung, Ortsinfo, Minimap)

```
heraldic shield, coat of arms: a lion standing on a striped field, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 305 · `wappen/wodan.jpg` · 1:1
Verwendung: Fraktion Wodan-Kult (Bedrohung, Ortsinfo, Minimap)

```
heraldic shield, coat of arms: two ravens and an eight-legged horse, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 306 · `wappen/spreewald.jpg` · 1:1
Verwendung: Fraktion Spreewald (Bedrohung, Ortsinfo, Minimap)

```
heraldic shield, coat of arms: a serpent with a small crown among reeds, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 307 · `wappen/wattenmeer.jpg` · 1:1
Verwendung: Fraktion Wattenmeer (Bedrohung, Ortsinfo, Minimap)

```
heraldic shield, coat of arms: a sunken church bell among waves, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 308 · `wappen/heidegeister.jpg` · 1:1
Verwendung: Fraktion Heidegeister (Bedrohung, Ortsinfo, Minimap)

```
heraldic shield, coat of arms: a will-o'-the-wisp above heather and a juniper bush, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 309 · `pantheon/heide.jpg` · 1:1
Verwendung: Pantheon Heide-Pantheon

```
round wax seal medallion showing a megalithic dolmen under a heath moon, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 310 · `pantheon/wodan.jpg` · 1:1
Verwendung: Pantheon Wilde Jagd

```
round wax seal medallion showing a horned huntsman leading hounds across the sky, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 311 · `pantheon/spreewald.jpg` · 1:1
Verwendung: Pantheon Wendische Geister

```
round wax seal medallion showing a noon-witch with a sickle in a wheat field, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 312 · `pantheon/wattenmeer.jpg` · 1:1
Verwendung: Pantheon Versunkene Städte

```
round wax seal medallion showing the drowned town of Rungholt under the waves, a church spire, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 313 · `pantheon/harz.jpg` · 1:1
Verwendung: Pantheon Walpurgis-Zirkel

```
round wax seal medallion showing witches dancing around a fire on a mountain top, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 314 · `gebaeude/phylactery.jpg` · 4:3
Verwendung: Gebäude Phylakterium

```
a glowing reliquary jar on an altar of skulls in a burial chamber, underground inside a burial mound, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 315 · `gebaeude/boneWorkshop.jpg` · 4:3
Verwendung: Gebäude Knochenwerkstatt

```
skeletons sawing and assembling bones at workbenches, underground inside a burial mound, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 316 · `gebaeude/corpsePit.jpg` · 4:3
Verwendung: Gebäude Leichengrube

```
a deep pit full of corpses, ghouls climbing out, underground inside a burial mound, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 317 · `gebaeude/soulKennel.jpg` · 4:3
Verwendung: Gebäude Seelenzwinger

```
iron cages holding wailing ghosts, underground inside a burial mound, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 318 · `gebaeude/deadHall.jpg` · 4:3
Verwendung: Gebäude Totenhalle

```
a long vaulted crypt hall lined with standing skeleton warriors, underground inside a burial mound, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 319 · `gebaeude/knowledgeAltar.jpg` · 4:3
Verwendung: Gebäude Wissensaltar

```
a stone altar piled with stolen books, candles and an open skull, underground inside a burial mound, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 320 · `gebaeude/boneForge.jpg` · 4:3
Verwendung: Gebäude Knochenschmiede

```
a forge where bones are hammered into weapons, sparks and smoke, underground inside a burial mound, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 321 · `gebaeude/heathAltar.jpg` · 4:3
Verwendung: Gebäude Heidealtar

```
a heather-covered megalith altar with offerings and a spirit rising, underground inside a burial mound, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 322 · `artefakte/reichsschwert.jpg` · 1:1
Verwendung: Artefakt Reichsschwert Barbarossas

```
an imperial longsword with a cross guard and an eagle pommel, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 323 · `artefakte/glocken_rungholt.jpg` · 1:1
Verwendung: Artefakt Glocke von Rungholt

```
a barnacle-covered bronze church bell, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 324 · `artefakte/svantevit_horn.jpg` · 1:1
Verwendung: Artefakt Trinkhorn des Svantevit

```
an ornate drinking horn with silver bands, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 325 · `artefakte/schlangenkrone.jpg` · 1:1
Verwendung: Artefakt Krone des Schlangenkönigs

```
a tiny golden crown with a serpent coiled through it, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 326 · `artefakte/lehniner_weissagung.jpg` · 1:1
Verwendung: Artefakt Lehniner Weissagung

```
a sealed prophecy scroll with a broken wax seal, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 327 · `artefakte/merseburger_sprueche.jpg` · 1:1
Verwendung: Artefakt Merseburger Zaubersprüche

```
an old manuscript leaf with runes and knotwork, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 328 · `artefakte/reliquienkasten.jpg` · 1:1
Verwendung: Artefakt Reliquienkasten der Ottonen

```
a small house-shaped reliquary shrine with gems, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 329 · `artefakte/zwergenhammer.jpg` · 1:1
Verwendung: Artefakt Zwergenhammer

```
a heavy short hammer with runes on the head, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 330 · `artefakte/jagdhorn.jpg` · 1:1
Verwendung: Artefakt Horn der Wilden Jagd

```
a large hunting horn with a strap, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 331 · `artefakte/codex_corvey.jpg` · 1:1
Verwendung: Artefakt Codex von Corvey

```
a heavy bound codex with metal corners, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 332 · `artefakte/huenenknochen.jpg` · 1:1
Verwendung: Artefakt Hünenknochen

```
a gigantic thigh bone, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 333 · `artefakte/herz_der_heide.jpg` · 1:1
Verwendung: Artefakt Herz der Heide

```
a heart-shaped stone with heather growing from it, single isolated motif centered with a wide empty margin, plain off-white paper background, no frame, no text, no letters, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 334 · `einheiten/lich.jpg` · 3:4
Verwendung: Lich

```
half-length portrait of a crowned lich in a tattered purple robe with a staff topped by a glowing green stone, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 335 · `einheiten/ghul.jpg` · 3:4
Verwendung: Ghul

```
half-length portrait of a hunched emaciated ghoul with long claws, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 336 · `einheiten/skelett.jpg` · 3:4
Verwendung: Skelett

```
half-length portrait of a skeleton warrior with a rusty sword and round shield, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 337 · `einheiten/bogner.jpg` · 3:4
Verwendung: Skelett-Bogenschütze

```
half-length portrait of a skeleton archer drawing a longbow, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 338 · `einheiten/leichenhund.jpg` · 3:4
Verwendung: Leichenhund

```
half-length portrait of a rotting dead hound with exposed ribs, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 339 · `einheiten/zombie.jpg` · 3:4
Verwendung: Zombie

```
half-length portrait of a shambling rotting peasant corpse, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 341 · `einheiten/geist.jpg` · 3:4
Verwendung: Geist

```
half-length portrait of a translucent wailing ghost in a burial shroud, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 342 · `einheiten/knochenschuetze.jpg` · 3:4
Verwendung: Knochenschütze

```
half-length portrait of a skeleton crossbowman with a bone crossbow, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 343 · `einheiten/moorleiche.jpg` · 3:4
Verwendung: Moorleiche

```
half-length portrait of a leathery bog body with a rope around its neck, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 344 · `einheiten/todesritter.jpg` · 3:4
Verwendung: Todesritter

```
half-length portrait of a skeletal knight in black plate armour on a skeletal horse, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 345 · `einheiten/totenlicht.jpg` · 3:4
Verwendung: Totenlicht

```
half-length portrait of a floating skull with a candle flame inside, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 346 · `einheiten/gefallene_schwester.jpg` · 3:4
Verwendung: Gefallene Schwester

```
half-length portrait of a dead nun with a torn veil and a rosary of finger bones, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 347 · `einheiten/grabdruidin.jpg` · 3:4
Verwendung: Grabdruidin

```
half-length portrait of an undead druid woman with a sickle and mistletoe, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 348 · `einheiten/nekromant.jpg` · 3:4
Verwendung: Nekromant

```
half-length portrait of a gaunt necromancer in a hooded robe with a skull lantern, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 349 · `einheiten/knochenballiste.jpg` · 3:4
Verwendung: Balliste

```
half-length portrait of a siege ballista built from bones and sinew, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 350 · `einheiten/fleischriese.jpg` · 3:4
Verwendung: Fleischriese

```
half-length portrait of a huge stitched giant of many corpses, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 351 · `einheiten/knochendrache.jpg` · 3:4
Verwendung: Knochendrache

```
half-length portrait of a dragon skeleton with tattered wings, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 352 · `einheiten/wasserleiche.jpg` · 3:4
Verwendung: Wasserleiche

```
half-length portrait of a bloated drowned corpse dripping water, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 353 · `einheiten/reiterfuerst.jpg` · 3:4
Verwendung: Bronzezeitlicher Reiterfürst

```
half-length portrait of a skeletal bronze-age chieftain on horseback with a bronze sword, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 354 · `einheiten/huenenkoenig.jpg` · 3:4
Verwendung: Hünenkönig

```
half-length portrait of a giant skeletal king of the megalith builders with a stone club, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 355 · `einheiten/widukind.jpg` · 3:4
Verwendung: Widukinds Schatten

```
half-length portrait of the ghost of a Saxon duke with a winged helmet and a seax, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 357 · `einheiten/totenjaeger.jpg` · 3:4
Verwendung: Totenjäger

```
half-length portrait of an undead huntsman with a spear and a hound, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 358 · `einheiten/bauer.jpg` · 3:4
Verwendung: Bauer

```
half-length portrait of a medieval peasant with a pitchfork, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 359 · `einheiten/stadtwache.jpg` · 3:4
Verwendung: Stadtwache

```
half-length portrait of a town guard with a halberd and a kettle hat, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 360 · `einheiten/armbrust.jpg` · 3:4
Verwendung: Lüneburger Armbrustschütze

```
half-length portrait of a town crossbowman with a pavise shield, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 361 · `einheiten/ritter.jpg` · 3:4
Verwendung: Ritter

```
half-length portrait of a mounted knight in plate armour with a lance, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 362 · `einheiten/balliste.jpg` · 3:4
Verwendung: Stadtballiste

```
half-length portrait of a town siege ballista on a wall, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 363 · `einheiten/moench.jpg` · 3:4
Verwendung: Mönch

```
half-length portrait of a tonsured monk with a lantern, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 364 · `einheiten/priester.jpg` · 3:4
Verwendung: Priester

```
half-length portrait of a priest raising a crucifix, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 365 · `einheiten/kleriker.jpg` · 3:4
Verwendung: Kleriker

```
half-length portrait of a cleric with a censer and holy water, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 366 · `einheiten/heideschwester.jpg` · 3:4
Verwendung: Heideschwester

```
half-length portrait of a nun herb-healer of the heath, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 367 · `einheiten/hexe.jpg` · 3:4
Verwendung: Hexe

```
half-length portrait of a witch with a staff and herbs, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 368 · `einheiten/brockenhexe.jpg` · 3:4
Verwendung: Hexenkönigin vom Brocken

```
half-length portrait of a witch queen on the Brocken with a crown of antlers, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 369 · `einheiten/irrlicht.jpg` · 3:4
Verwendung: Irrlicht

```
half-length portrait of a will-o'-the-wisp over a bog, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 370 · `einheiten/moorgeist.jpg` · 3:4
Verwendung: Moorgeist

```
half-length portrait of a bog spirit rising from black water, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 371 · `einheiten/rattenfaenger.jpg` · 3:4
Verwendung: Rattenfänger

```
half-length portrait of the pied piper with a flute and rats, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 372 · `einheiten/druide.jpg` · 3:4
Verwendung: Druide

```
half-length portrait of an old druid with a staff and oak leaves, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 373 · `einheiten/druidin.jpg` · 3:4
Verwendung: Hügelgrab-Druidin

```
half-length portrait of a druidess guarding a burial mound, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 374 · `einheiten/schwarzer_hund.jpg` · 3:4
Verwendung: Schwarzer Hund

```
half-length portrait of a huge black hound with burning eyes, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 375 · `einheiten/wode.jpg` · 3:4
Verwendung: Der Wode

```
half-length portrait of the one-eyed god Wode with a wide hat and a spear, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 376 · `einheiten/zwergenkoenig.jpg` · 3:4
Verwendung: Hügelgrab-Zwergenkönig

```
half-length portrait of a dwarf king with a hammer under a burial mound, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 377 · `einheiten/heidekoenigin.jpg` · 3:4
Verwendung: Die Heidekönigin

```
half-length portrait of a pale queen of the heath crowned with heather, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 378 · `einheiten/sachsenkrieger.jpg` · 3:4
Verwendung: Sachsenkrieger

```
half-length portrait of an old Saxon warrior with a round shield and seax, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 379 · `einheiten/wodansrabe.jpg` · 3:4
Verwendung: Wodansrabe

```
half-length portrait of a huge raven with spread wings, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 380 · `einheiten/wilder_jaeger.jpg` · 3:4
Verwendung: Wilder Jäger

```
half-length portrait of a spectral huntsman on a horse in the storm, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 381 · `einheiten/hackelberg.jpg` · 3:4
Verwendung: Hackelberg

```
half-length portrait of the cursed huntsman Hackelberg with hounds, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 382 · `einheiten/lutki.jpg` · 3:4
Verwendung: Lutki

```
half-length portrait of tiny Wendish house spirits, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 383 · `einheiten/wassermann.jpg` · 3:4
Verwendung: Wassermann

```
half-length portrait of a water man with green skin and a net, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 384 · `einheiten/rusalka.jpg` · 3:4
Verwendung: Rusalka

```
half-length portrait of a pale water maiden with long wet hair, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 385 · `einheiten/mittagsfrau.jpg` · 3:4
Verwendung: Mittagsfrau

```
half-length portrait of the noon witch with a sickle in a white dress, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 386 · `einheiten/schlangenkoenig.jpg` · 3:4
Verwendung: Schlangenkönig

```
half-length portrait of a giant crowned serpent, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 387 · `einheiten/ertrunkener.jpg` · 3:4
Verwendung: Ertrunkener

```
half-length portrait of a drowned sailor, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 388 · `einheiten/wattjungfrau.jpg` · 3:4
Verwendung: Wattjungfrau

```
half-length portrait of a ghostly maiden of the mudflats, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 389 · `einheiten/klabautermann.jpg` · 3:4
Verwendung: Klabautermann

```
half-length portrait of a small ship goblin with a mallet and pipe, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 390 · `einheiten/blanker_hans.jpg` · 3:4
Verwendung: Blanker Hans

```
half-length portrait of the storm flood as a giant figure of waves with a white mane, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 391 · `einheiten/ophan.jpg` · 3:4
Verwendung: Ophan

```
half-length portrait of a wheel within a wheel covered with eyes, wreathed in fire, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 392 · `einheiten/cherub.jpg` · 3:4
Verwendung: Cherub

```
half-length portrait of a four-faced winged cherub with a flaming sword, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```

#### Nr. 393 · `einheiten/seraph.jpg` · 3:4
Verwendung: Seraph

```
half-length portrait of a six-winged seraph covered in flames, dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern German heathland around 1371
```


### Story-Bilder für Kommandeure, Artefakte und die ersten Orte (eingebaut 19.11.2026, Nr. 001–052)

Aus Kevins Ordner `Desktop/Story` (`Qwen_image_2.1_00207` = Nr. 001 bis `00258` = Nr. 052), 2160 × 928, als JPG Qualität 84 abgelegt. Nr. 040 (Bergedorf): Pseudoschrift oben rechts und ein Logo-Zeichen unten rechts von Claude wegretuschiert.

#### Nr. 001 · `story/kommandeur_reiterfuerst.jpg` · 21:9
Verwendung: Bronzezeitlicher Reiterfürst – Ahne erhebt sich nach dem Sieg in Pestruper Gräberfeld

```
night, viewpoint: standing among low heather-covered burial mounds at eye level, looking toward the largest mound, whose side has broken open. Out of the opening rides a skeletal bronze-age chieftain on a skeletal horse, a bronze sword raised, a gold arm ring on the bony wrist, horse bones still wrapped in rotten leather harness. Behind him, across the sky, faint riders and hounds of the Wild Hunt race through the clouds. In the foreground the crowned lich stands with his back to the viewer, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 002 · `story/kommandeur_huenenkoenig.jpg` · 21:9
Verwendung: Hünenkönig – Ahne erhebt sich nach dem Sieg in Sieben Steinhäuser

```
A very tall crowned skeleton stands upright in full figure, from skull to feet, in the open entrance of a megalithic stone tomb, one bony hand holding up the edge of the tilted capstone above him. He wears a crude stone crown and a ragged fur cloak. Four ordinary human skeletons stand upright right beside him at the same distance from the viewer: the tops of their skulls reach only to his hip bones, he is exactly twice as tall as they are. Dusk, viewpoint: standing in a pine forest clearing at eye level, about twenty paces away, looking straight at the tomb of rough granite boulders with moss and roots; pine trunks frame the scene and tower far above everyone. In the left foreground the crowned lich in a long robe stands with his back to the viewer, one arm raised, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 003 · `story/kommandeur_widukind.jpg` · 21:9
Verwendung: Widukinds Schatten – Ahne erhebt sich nach dem Sieg in Externsteine

```
The ghost of an old Saxon warrior duke steps out of a cracked rock face, half transparent, drawn in fine light lines: a grim bearded man in chain mail with a plain iron helmet, a fur cloak and a short sword in his hand. Beside him in the rock an old weathered relief of the Descent from the Cross with a deep crack. In the foreground a lich with an iron crown and a dark robe waits, seen from behind. Night, viewpoint: on the forest floor at the foot of tall sandstone pillars, looking slightly up, mist, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 004 · `story/kommandeur_ratsherr.jpg` · 21:9
Verwendung: Ratsherr von Rungholt – Ahne erhebt sich nach dem Sieg in Rungholt

```
low tide at dusk, viewpoint: at eye level on the wet mudflats, looking toward the broken walls of a sunken church. In the middle ground a drowned town councillor rises out of a tidal creek: a rich fur-trimmed robe heavy with seaweed and mud, a heavy chain of office around his neck, a pewter beer tankard in one bony hand, his face half skull. Water runs off his sleeves. Gulls overhead, a low stormy sky; the crowned lich stands in the foreground with his back to the viewer, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 005 · `story/kommandeur_nachtvogt.jpg` · 21:9
Verwendung: Nachtvogt – Kommandeur zum ersten Mal rekrutiert

```
night, viewpoint: standing at the foot of a gallows hill at eye level, looking up the slope. At the top an old wooden gallows with an empty noose; in front of it a tall executioner in a black hood and mask climbs out of a shallow grave, the long two-handed executioner's sword in his hands. A lantern lying in the grass goes out, its smoke curling. Thin moon behind clouds, crows on the gallows beam, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 006 · `story/kommandeur_seuchenvogt.jpg` · 21:9
Verwendung: Seuchenvogt – Kommandeur zum ersten Mal rekrutiert

```
grey morning, viewpoint: at the edge of a large plague pit outside a town wall, looking down into it at a slight angle. A gravedigger in a wide-brimmed hat and a beaked plague mask stands in the pit, a spade over his shoulder and a lantern in his hand; around him shrouded corpses begin to rise and turn their heads toward him. A death cart with a wheel and a bell stands at the rim. In the background a church tower and the town wall, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 007 · `story/kommandeur_gruftfuerst.jpg` · 21:9
Verwendung: Gruftfürst – Kommandeur zum ersten Mal rekrutiert

```
viewpoint: inside a low megalithic burial chamber of stone slabs, standing at the entrance and looking in. A crowned skeleton prince in heavy, rusted plate armour rises from a stone bier; he holds a great shield made from a coffin lid with an iron cross and a war hammer. Bronze vessels and urns along the walls; dust and small stones fall from the ceiling. A faint glow from behind the viewer lights his armour, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 008 · `story/artefakt_reichsschwert.jpg` · 21:9
Verwendung: Reichsschwert Barbarossas – gefunden in Kyffhäuser

```
viewpoint: inside a hall in a mountain cave, standing next to a stone table where an old emperor sleeps with his head on his arms, his long beard grown through the table. In the foreground a skeletal hand with bronze rings lifts a long imperial sword with a cross guard and an eagle pommel from its scabbard at the emperor's side. A single torch on the wall, ravens visible through a cleft in the rock behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 009 · `story/artefakt_glocken_rungholt.jpg` · 21:9
Verwendung: Glocke von Rungholt – gefunden in Rungholt

```
low tide, viewpoint: at eye level on the mudflats, a few steps from a group of drowned undead who haul a large bronze church bell out of the silt on ropes. The bell is crusted with barnacles and seaweed, mud runs from it; faint ghostly faces swirl around its mouth like smoke. Broken church walls in the background, a low stormy sky, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 010 · `story/artefakt_svantevit_horn.jpg` · 21:9
Verwendung: Trinkhorn des Svantevit – gefunden in Kap Arkona

```
viewpoint: on the edge of a white chalk cliff high above the sea, looking along the cliff toward the ruins of a wooden temple wall. In the foreground a skeletal hand holds up an ornate drinking horn with silver bands, freshly dug out of the chalk. Behind, among the ruins, a toppled wooden statue of a four-headed god lies in the grass. Sea and sky to the right, gulls, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 011 · `story/artefakt_schlangenkrone.jpg` · 21:9
Verwendung: Krone des Schlangenkönigs – gefunden in Spreewald

```
viewpoint: very close, at water level on the bank of a narrow channel in an alder swamp. A skeletal hand holds a tiny golden crown, no bigger than a finger ring, up into a thin ray of light. Below in the black water, dead serpents drift; on a root in the background a giant serpent without a crown rears its head. Reeds and mist, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 012 · `story/artefakt_lehniner_weissagung.jpg` · 21:9
Verwendung: Lehniner Weissagung – gefunden in Kloster Lehnin

```
candlelight, viewpoint: in a monastery scriptorium at a writing desk, looking over the shoulder of the crowned lich. He unrolls a long prophecy scroll with a broken wax seal; behind it a hole in the brick wall where the scroll was hidden, loose bricks on the floor. Dead monks slumped over their desks in the background, a gothic window with moonlight, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 013 · `story/artefakt_merseburger_sprueche.jpg` · 21:9
Verwendung: Merseburger Zaubersprüche – gefunden in Merseburg

```
A broken skeleton arm lies on a wooden table and its bones grow together again, joined by thin glowing threads. Beside it an old open parchment book; its pages show only a few short lines of faded handwriting, too small to read, with wide empty margins. Candlelight, viewpoint: close, looking down at the table at a slight angle, shelves with chained books in the dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 014 · `story/artefakt_reliquienkasten.jpg` · 21:9
Verwendung: Reliquienkasten der Ottonen – gefunden in Quedlinburg

```
A skeletal hand in a ragged sleeve lifts one small yellowed finger bone out of an open golden casket shaped like a little house, set with gems. The casket stands on a stone ledge, its lid is folded back, silk cloth inside. Viewpoint: close, at eye level in a dim cathedral treasury, a crozier and a jewelled cross on shelves in the dark background, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 015 · `story/artefakt_zwergenhammer.jpg` · 21:9
Verwendung: Zwergenhammer – gefunden in Zwergenlöcher am Iberg

```
viewpoint: deep inside a limestone cave with dripstones, standing at the entrance of a small rock chamber. In the chamber an ancient cold forge with a stone anvil; on the anvil lies a heavy short hammer with runes on its head. Skeleton miners with lamps hold back in awe; the crowned lich reaches for the hammer from the right. Stalactites hang from the ceiling, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 016 · `story/artefakt_jagdhorn.jpg` · 21:9
Verwendung: Horn der Wilden Jagd – gefunden in Hackelbergs Grab

```
stormy night, viewpoint: in a dark beech forest at eye level, looking toward a moss-covered grave slab under an old oak. The crowned lich stands beside the grave and raises a large hunting horn to his skull. Above the treetops spectral riders, horses and hounds of the Wild Hunt race through the clouds toward him, drawn in fine light lines, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 017 · `story/artefakt_codex_corvey.jpg` · 21:9
Verwendung: Codex von Corvey – gefunden in Kloster Corvey

```
viewpoint: in a vaulted monastery library, standing between tall book presses with chained books. In the centre a heavy codex with metal corners lies open on a lectern; its pages show only diagrams of army formations drawn as fine lines, no letters. The crowned lich reads it; skeleton commanders stand in a row behind him like pupils. Light falls through a round-arched window, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 018 · `story/artefakt_huenenknochen.jpg` · 21:9
Verwendung: Hünenknochen – gefunden in Sieben Steinhäuser

```
viewpoint: next to a megalithic tomb in a pine forest, at eye level. Two skeletons carry a gigantic thigh bone, as long as a man is tall, out from under the lifted capstone; a third grinds splinters of it into powder in a stone mortar in the foreground. Pine trunks and granite boulders around them, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 019 · `story/artefakt_herz_der_heide.jpg` · 21:9
Verwendung: Herz der Heide – gefunden in Oldendorfer Totenstatt

```
dusk, viewpoint: kneeling in purple-flowering heather between long megalithic barrows, looking at the crowned lich who holds a heart-shaped stone in his bony hands. Small sprigs of heather grow out of the stone and spread over his fingers. In the background on a barrow the pale figure of a queen with a crown of heather fades into mist, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 020 · `story/ort_undeloh.jpg` · 21:9
Verwendung: Erster Angriff auf Undeloh (Dorf, 16×16)

```
A living shepherd runs for his life toward the viewer, his mouth open in a scream, his crook dropped, his dog racing ahead of him with its tail between its legs. Behind him undead with bare skulls rise out of the heather and reach for him. Dusk, viewpoint: on a sandy track in the heather at eye level, behind them a tiny heath village with a small fieldstone church, a separate wooden bell tower and a few thatched farmhouses, far behind it the dark shape of a burial mound on a hill, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 021 · `story/ort_egestorf.jpg` · 21:9
Verwendung: Erster Angriff auf Egestorf (Dorf, 16×16)

```
evening, viewpoint: on a field at the edge of a heath village, at eye level, looking toward a timber-framed wooden bell tower beside a small church; a farmer pulls on the bell rope. Women with rakes run from the field toward the village; in the foreground, at the field's edge, the first undead step out of a birch thicket, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 022 · `story/ort_schneverdingen.jpg` · 21:9
Verwendung: Erster Angriff auf Schneverdingen (Dorf, 16×16)

```
A straight trail of dead, withered, black heather, as wide as a man, runs through a wide field of blooming heather from the foreground to the horizon, with footprints of bare bones in it. A swarm of bees swerves away from the trail. On the right one living beekeeper in a hood with a woven face mask stands beside a row of dome-shaped straw beehives and stares at the trail. Late summer, viewpoint: standing in the heath at eye level, a few thatched farmhouses in the distance, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 023 · `story/ort_bispingen.jpg` · 21:9
Verwendung: Erster Angriff auf Bispingen (Dorf, 16×16)

```
grey day, viewpoint: in a field strewn with boulders at eye level, looking at a squat church built of rough fieldstones with a low tower. Peasants gather stones from the field into a cart. Between the stones in the foreground a skeletal hand pushes up from the earth, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 024 · `story/ort_hanstedt.jpg` · 21:9
Verwendung: Erster Angriff auf Hanstedt (Dorf, 16×16)

```
Two living woodcutters fight for their lives in a forest clearing: one swings his axe at a skeleton that grabs his arm, the other has turned and flees between the trees, looking back in terror. More skeletons break out of the dark trunks around an overturned woodpile. Dusk, viewpoint: in a forest at the edge of the clearing at eye level, a village with a church tower beyond the trees, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 025 · `story/ort_salzhausen.jpg` · 21:9
Verwendung: Erster Angriff auf Salzhausen (Dorf, 16×16)

```
early evening, viewpoint: on a hillside above a small river valley, looking down onto a quiet village with a church and a few thatched farmsteads among oaks. A woman draws water at a well, unaware; on the slope in the foreground, below the viewer, undead descend through the heather toward the village, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 026 · `story/ort_tostedt.jpg` · 21:9
Verwendung: Erster Angriff auf Tostedt (Dorf, 16×16)

```
Living travellers and pilgrims sit at a table in front of a roadside inn, drinking and laughing, all their faces turned to each other; the innkeeper with a jug faces the table and laughs too. None of them looks at the road. Far behind their backs, unnoticed, a column of skeletons with a crowned lich comes up the road out of the setting sun. Evening, viewpoint: beside the table in front of the timber-framed inn at eye level, looking past the merry company down the road, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 027 · `story/ort_amelinghausen.jpg` · 21:9
Verwendung: Erster Angriff auf Amelinghausen (Dorf, 16×16)

```
A living farmer has let go of his plough and falls backwards onto the furrows, one arm raised to shield his face, his two oxen bolt sideways in panic with rolling eyes. Right in front of him an ancient burial mound in the field has burst open and skeletons climb out of it toward him. Dusk, viewpoint: in the ploughed field at eye level from the side, a small heath village by a stream behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 028 · `story/ort_soltau.jpg` · 21:9
Verwendung: Erster Angriff auf Soltau (Stadt, 16×16)

```
A living shepherd runs along a heath track with a lamb clutched in his arms, his face twisted in fear as he looks back over his shoulder; around him his flock of horned heath sheep stampedes toward the viewer in panic. Close behind them skeletons and ghouls come running through the juniper bushes. Dusk, viewpoint: on the sandy track at eye level, a watermill on a small river and a church tower behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 029 · `story/ort_munster.jpg` · 21:9
Verwendung: Erster Angriff auf Munster (Dorf, 16×16)

```
windy day, viewpoint: on a low dune of sand in an open heathland, at eye level, looking toward a small church village by a river in the distance. Sand blows across the track. In the foreground a column of undead walks through the sand toward the village, their tattered cloaks blowing in the wind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 030 · `story/ort_oldendorf.jpg` · 21:9
Verwendung: Erster Angriff auf Oldendorfer Totenstatt (mythischer Ort, 64×64)

```
dusk, viewpoint: in a valley among long stone barrows, at eye level, looking at a pale queen with a crown of heather sitting on a stone, surrounded by heath spirits. She looks toward the crowned lich, who enters from the foreground, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 031 · `story/ort_visselhoevede.jpg` · 21:9
Verwendung: Erster Angriff auf Visselhövede (Dorf, 16×16)

```
grey day, viewpoint: standing in a peat cutting at eye level, looking along the cut toward a village church in the distance. Two peat cutters with spades step back from the peat wall, where a leathery dark hand and arm stick out of the cut and grasp at the air, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 032 · `story/ort_sieben_steinhaeuser.jpg` · 21:9
Verwendung: Erster Angriff auf Sieben Steinhäuser (mythischer Ort, 16×16)

```
dusk, viewpoint: in a pine forest at eye level, looking at several megalithic tombs made of huge granite boulders. Druids in white robes stand guard; the ground between the tombs trembles and cracks, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 033 · `story/ort_ebstorf.jpg` · 21:9
Verwendung: Erster Angriff auf Kloster Ebstorf (Kloster/Kirche, 16×16)

```
Three living nuns shrink back into a corner on the right in terror, one covers her face, one holds a crucifix out with a stretched arm, one has dropped her candle. On the left, paying them no attention, a lich, a skeletal king with a bare skull face, an iron crown and a long dark robe, touches a small spot on a huge round medieval world map on the wall with a bony finger. The map is a medieval circle map: Jerusalem in the centre, tiny towers and beasts, the head of Christ at the top edge, his hands at the left and right edge, his feet at the bottom. Night, viewpoint: in a vaulted convent hall at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 034 · `story/ort_bergen.jpg` · 21:9
Verwendung: Erster Angriff auf Bergen (Dorf, 16×16)

```
night, viewpoint: standing at the low wall of a village churchyard, looking across the graves toward a small church and a windmill behind. Grave mounds have broken open; dead villagers in shrouds sit up and climb out. The crowned lich stands among them in the middle ground, seen from behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 035 · `story/ort_fallingbostel.jpg` · 21:9
Verwendung: Erster Angriff auf Fallingbostel (Dorf, 16×16)

```
A living miller throws his whole weight against the door of his watermill to push it shut, his face full of dread, while skeletal arms already reach through the gap. More undead climb dripping out of the river over the stones of a small weir toward the mill. His wife flees up the slope behind the mill with a child on her arm. Morning, viewpoint: on the river bank close to the mill door at eye level, the turning mill wheel beside it, a village church behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 036 · `story/ort_bienenbuettel.jpg` · 21:9
Verwendung: Erster Angriff auf Bienenbüttel (Dorf, 16×16)

```
grey day, viewpoint: on a road leading to a bridge over a small river, at eye level. A salt wagon pulled by two horses has stopped on the bridge; the driver jumps off. In front of the wagon undead block the road; behind the bridge a small village with a church, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 037 · `story/ort_hermannsburg.jpg` · 21:9
Verwendung: Erster Angriff auf Hermannsburg (Dorf, 16×16)

```
morning, viewpoint: on the bank of a clear, fast heath stream at eye level, looking across a ford toward a village with a church and farmhouses. Undead wade through the ford toward the village; a boy with a fishing rod drops it and runs. Alder trees on the banks, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 038 · `story/ort_buxtehude.jpg` · 21:9
Verwendung: Erster Angriff auf Buxtehude (Dorf, 16×16)

```
rising tide at dusk, viewpoint: on a wooden quay of a small river harbour, looking along the water toward a town gate and a brick church tower. Flat-bottomed river barges lie at the quay. Undead climb up the quay wall out of the rising water right in the foreground, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 039 · `story/ort_medingen.jpg` · 21:9
Verwendung: Erster Angriff auf Kloster Medingen (Kloster/Kirche, 16×16)

```
night, viewpoint: outside the wall of a brick nunnery at eye level, standing in tall grass among birches. Over the wall rise the steep roof and the small ridge turret of the convent church, warm candlelight in its tall pointed windows. Along the foot of the wall, in the foreground, skeletons crouch and press their skulls against the bricks as if listening. Nothing behind the wall is visible except roofs and windows, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 040 · `story/ort_bergedorf.jpg` · 21:9
Verwendung: Erster Angriff auf Bergedorf (Dorf, 16×16)

```
morning, viewpoint: in flat marshland with drainage ditches, at eye level, looking toward a small moated brick castle. Undead walk in a long line along the ditches toward the castle; a heron takes flight in the foreground, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 041 · `story/ort_walsrode.jpg` · 21:9
Verwendung: Erster Angriff auf Kloster Walsrode (Kloster/Kirche, 16×16)

```
evening, viewpoint: on a wooden bridge over a small heath river, looking toward the gate of an old convent with a Romanesque church tower. A nun hurries across the yard toward the tower to ring the bell. On the bridge in the foreground, seen from behind, undead advance toward the gate; water and reeds below them, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 042 · `story/ort_lauenburg.jpg` · 21:9
Verwendung: Erster Angriff auf Lauenburg (Dorf, 16×16)

```
dusk, viewpoint: on the river bank below a steep slope, at eye level, looking up past the half-timbered houses of boatmen to a castle on the top of the slope. Boats lie on the shore. Undead climb from the water up the steep lanes toward the castle, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 043 · `story/ort_uelzen.jpg` · 21:9
Verwendung: Erster Angriff auf Uelzen (Stadt, 16×16)

```
grey morning, viewpoint: outside a small brick town on a meadow by a moat, at eye level, looking at a town gate in an earthen rampart with a palisade and the tall brick tower of a Gothic church behind. Merchants' carts on the road to the gate stop; a horse rears. From the heath on the left undead approach along the moat, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 044 · `story/ort_suderburg.jpg` · 21:9
Verwendung: Erster Angriff auf Suderburg (Dorf, 16×16)

```
early morning, viewpoint: on a footbridge over a narrow brook, looking toward a small fieldstone church on a rise among old oaks. Mist lies over the brook. Two undead stand in the water right below the footbridge, looking up at the church, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 045 · `story/ort_unterluess.jpg` · 21:9
Verwendung: Erster Angriff auf Unterlüß (Dorf, 16×16)

```
Skeletons step out from between the trunks of a dense dark forest, half hidden, their bones as pale and knotted as the bark, as if they had grown out of the wood. In the clearing in front a tall dome-shaped charcoal kiln covered with earth, thick smoke rises from its top. Beside it one living bearded charcoal burner with a long pole, seen from behind. Night, viewpoint: in the clearing at eye level, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 046 · `story/ort_zeven.jpg` · 21:9
Verwendung: Erster Angriff auf Zeven (Dorf, 16×16)

```
dusk, viewpoint: on a path across a moor toward a small convent with a church on higher ground, at eye level. A knight on horseback gallops along the causeway toward the convent; in the moor on both sides undead rise from the black water, closer to the convent than he is, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 047 · `story/ort_verden.jpg` · 21:9
Verwendung: Erster Angriff auf Verden (Kloster/Kirche, 16×16)

```
dawn, viewpoint: on the flat meadows by a river below a cathedral town, at eye level, looking toward the large Gothic cathedral on a low rise. Mist lies on the meadows; out of the ground in the foreground rise many old skeletons of Saxon warriors with round shields and rusted seaxes, turning toward the cathedral, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 048 · `story/ort_boizenburg.jpg` · 21:9
Verwendung: Erster Angriff auf Boizenburg (Dorf, 16×16)

```
evening, viewpoint: on a riverbank landing with a toll post, at eye level, looking upstream. A river barge drifts toward the landing without a helmsman; its deck is full of undead. Toll men on the bank step back, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 049 · `story/ort_bleckede.jpg` · 21:9
Verwendung: Erster Angriff auf Bleckede (Dorf, 16×16)

```
A living toll keeper has dropped his money box, coins roll over the ground, and he scrambles away backwards on hands and heels with his mouth open in horror. Skeletons walk straight through the broken barrier pole of his toll post, one steps over the coins without looking at them. Grey morning, viewpoint: on the bank of a wide river beside the toll post at eye level, a small castle on the bank behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 050 · `story/ort_stade.jpg` · 21:9
Verwendung: Erster Angriff auf Stade (Stadt, 16×16)

```
Living toll collectors in hats and cloaks flee along a river quay toward the viewer, stumbling over ropes and barrels, one has fallen and is dragged toward the water by the ankle. Behind them skeletons and drowned dead climb out of the water onto the planks. Dusk, viewpoint: on the wooden quay at eye level, medieval warehouses, a town hall and a church behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 051 · `story/ort_schwarmstedt.jpg` · 21:9
Verwendung: Erster Angriff auf Schwarmstedt (Dorf, 16×16)

```
spring flood, viewpoint: at water level on a flooded meadow, looking toward a church on a small sandy rise that is an island in the flood. Villagers in boats row toward the church. Undead wade through the waist-deep water toward the rise, seen from behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 052 · `story/ort_celle.jpg` · 21:9
Verwendung: Erster Angriff auf Celle (Stadt, 32×32)

```
grey day, viewpoint: on the bank of a river opposite a moated castle, at eye level. A square stone castle with corner towers stands behind a broad water ditch, a drawbridge raised; soldiers with crossbows on the battlements. Along the river bank in the foreground undead gather among willows, seen from behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

### Story-Bilder (eingebaut 18.11.2026, 19 von 19)

Ablage: `assets/story/<Dateiname>` (JPG, **21:9 Kinoformat** (Kevin, 18.11.2026), gern 2520 × 1080 oder größer). Das Spiel zeigt die Bilder wie im Kino mit schwarzen Balken oben und unten; der Text liegt unten über dem Bildrand und dem Balken – das untere Drittel soll ruhig und dunkel sein. Fehlt ein Bild, zeigt das Spiel einen gezeichneten Platzhalter mit dem Titel. Texte und Auslöser: `story` in `data/world_data.js`. Jede Szene nennt Standpunkt und Blickwinkel; zu sehen ist nur, was von dort aus sichtbar wäre.

#### Nr. 394 · `story/intro_kalkberg.jpg` · 21:9
Verwendung: Spielstart, Bild 1: Die Lüneburger reißen 1371 die Burg auf dem Kalkberg ab  
Bildaufbau: Standpunkt: auf einem Feld vor der Stadt, Augenhöhe, Blick zum Kalkberg

```
viewpoint: standing in a field outside the town at eye level, looking toward a low white chalk hill. On top of the hill, in the middle ground, townsfolk with picks, crowbars and ropes tear down the walls and the round keep of a castle; one tower collapses in a cloud of dust. Behind the hill the roofs and brick church towers of a medieval salt town. In the shadowed foreground a deep crack runs through the white chalk ground toward the viewer, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 395 · `story/intro_huegelgrab.jpg` · 21:9
Verwendung: Spielstart, Bild 2: Das Hügelgrab am Wilseder Berg bricht auf  
Bildaufbau: Standpunkt: in der Heide, Bodenhöhe, Blick über die Heide zum Grabhügel

```
night, viewpoint: crouching in the heather at ground level, looking across an open heath. In the middle distance a round bronze-age burial mound overgrown with heather, ringed by standing stones; the large capstone on top has split, and light seeps from the crack as fine radiating engraved lines. A full moon low behind the mound, wind-bent birches, a single crow on a stone. Foreground: dark heather in shadow, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 396 · `story/intro_erwachen.jpg` · 21:9
Verwendung: Spielstart, Bild 3: Der Lich steigt aus dem Grab  
Bildaufbau: Standpunkt: sehr tief, am Rand des Grablochs, Blick schräg nach oben

```
night, viewpoint: very low at the edge of a broken grave chamber, looking slightly upward. A skeletal hand with bronze rings and a corroded bronze arm ring pushes up through earth and split stone slabs; behind it rises the skull of a crowned lich, its empty eye sockets radiating faint engraved light. Soil, roots and stones fall away. Moon and night sky above the opening, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 397 · `story/erste_ernte.jpg` · 21:9
Verwendung: Nach der ersten Eroberung  
Bildaufbau: Standpunkt: auf einer leichten Anhöhe am Dorfrand, Blick auf den Weg und die Höfe

```
dawn, viewpoint: on a slight rise at the edge of a heath village, looking down a sandy track toward thatched farmhouses. Skeletons and ghouls drag lifeless villagers by the feet along the track, out of the village and past the viewer to the left. Thin smoke rises from two roofs in the background. Withered dry heather and a dead birch in the foreground, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 398 · `story/heiliges_licht.jpg` · 21:9
Verwendung: Erster Angriff auf ein Kloster oder eine Kirche  
Bildaufbau: Standpunkt: im Kreuzganghof, Augenhöhe, Blick zur Kirchenfassade

```
viewpoint: inside a monastery courtyard (cloister garth) at eye level, looking toward the church facade. A six-winged seraph hovers above the church portal; from its raised hands a beam of holy light, drawn as dense radiating engraved rays, strikes a staggering zombie in the middle of the courtyard, whose flesh crumbles into dust. Other undead recoil and shield their eyes; monks pray under the arcade on the right, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 399 · `story/sturmleitern.jpg` · 21:9
Verwendung: Erster Angriff auf eine Stadt mit Mauern  
Bildaufbau: Standpunkt: außerhalb der Stadt, hinter den Angreifern am Boden, Blick die Mauer hinauf – vom Stadtinneren ist nur sichtbar, was über die Mauer ragt

```
Skeletons climb crude ladders made of bones up a tall stone town wall; one ladder topples backward. On top of the wall between the battlements stand a few living guards with bearded faces, kettle hats and padded coats, who aim crossbows down. In the left foreground two skeletons crank a large ballista made of bones. Viewpoint: outside the town on the ground, behind the attackers, looking up at the wall and a gate tower, only roofs and a church spire rise above it, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 400 · `story/hamburg_hafen.jpg` · 21:9
Verwendung: Angriff auf Hamburg  
Bildaufbau: Standpunkt: vom Wasser aus, wie aus einem kleinen Boot auf der Elbe, Blick auf Kais und Stadt

```
foggy dawn, viewpoint: at water level, as if from a small boat on the river Elbe, looking toward the quays of the medieval Hanseatic town of Hamburg. Moored cogs with high sterns along wooden quays, a wooden treadwheel harbour crane, gabled brick warehouses, and behind them the tall spires of two Gothic brick churches. Undead dripping with river weed climb out of the water onto the quays and up the hulls of the cogs; a watchman with a lantern on the quay raises the alarm, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 401 · `story/lueneburg_saline.jpg` · 21:9
Verwendung: Angriff auf Lüneburg  
Bildaufbau: Standpunkt: auf dem Kalkberg zwischen den Burgruinen, Blick hinunter auf Saline und Stadt

```
dusk, viewpoint: on top of a white chalk hill among the ruined, half-demolished walls of a castle, looking down onto a medieval town. Below lie the salt works: boiling houses with steam and smoke rising from many chimneys, brick gables and a tall Gothic church tower behind. In the foreground a column of undead winds through the ruins and down the path toward the town, seen from behind, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 402 · `story/magdeburg_dom.jpg` · 21:9
Verwendung: Angriff auf Magdeburg  
Bildaufbau: Standpunkt: auf dem Domplatz, Bodenhöhe, Blick nach oben zur Westfassade

```
viewpoint: on the cathedral square at ground level, looking up at the west front of a Gothic cathedral whose two towers are unfinished and surrounded by wooden scaffolding. Above the towers the sky opens in a ring of engraved rays and a six-winged seraph of fire descends. On the square a crowd of undead halts; the front ranks crumble. Clerics with raised crosses stand on the cathedral steps, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 403 · `story/rungholt_ebbe.jpg` · 21:9
Verwendung: Angriff auf Rungholt  
Bildaufbau: Standpunkt: am Rand des Watts, Augenhöhe, flacher Horizont

```
low tide, viewpoint: at the edge of wide mudflats at eye level, with a very low horizon. In the middle distance the broken walls and arched windows of a sunken church rise from the mud, with rows of old wooden piles and a fallen bell half buried in the silt. Tidal creeks wind toward the viewer; drowned dead in rags rise out of the creeks. Low stormy sky, gulls, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 404 · `story/kyffhaeuser.jpg` · 21:9
Verwendung: Angriff auf den Kyffhäuser  
Bildaufbau: Bildaufbau: Schnitt durch den Berg wie in alten Stichen – oben außen, unten innen

```
An old emperor with a crown sits asleep on a chair at a round stone table in a hall inside a mountain, his head on his arms, his very long beard has grown through the table top down to the floor. On the right at the cave entrance stands one single lich, a skeletal king in a dark robe, and looks at him. The picture is a cut through the mountain like in an old engraving: below the hall lit by one torch, above it the forested summit with a castle ruin and ravens that circle around it. Viewpoint: seen from the side, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```

#### Nr. 405 · `story/spreewald.jpg` · 21:9
Verwendung: Angriff auf den Spreewald  
Bildaufbau: Standpunkt: in einem flachen Kahn auf einem schmalen Fließ, Blick nach vorn

```
viewpoint: sitting in a flat-bottomed punt on a narrow channel in a swampy alder forest, looking ahead along the water. Alder trees and reeds on both banks, mist on the water. Ahead, on a tree root, a giant serpent with a small golden crown raises its head; to the left a water man with green skin rises from the water to the waist; pale water maidens half hidden in the reeds, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 406 · `story/brocken_sabbat.jpg` · 21:9
Verwendung: Angriff auf den Brocken  
Bildaufbau: Standpunkt: am Hang unter dem Gipfel, Blick hinauf; die Untoten im Vordergrund von hinten

```
night, viewpoint: on the slope just below a bare granite summit, looking up. On the summit witches dance around a great fire among granite boulders; others ride brooms and goats across the sky; sparks and smoke. In the foreground, climbing between the rocks toward the summit with their backs to the viewer, a column of undead led by the crowned lich, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 407 · `story/phylakterium.jpg` · 21:9
Verwendung: Der Lich fällt zum ersten Mal  
Bildaufbau: Standpunkt: im Eingang der Grabkammer, Blick in die Kammer

```
viewpoint: standing in the low entrance of a burial chamber built of stone slabs, looking inside. On a stone altar in the centre a small reliquary-like phylactery radiates engraved rays; above it dust and bones swirl together and form the half-finished figure of the lich. Bronze vessels, urns and grave goods along the walls, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 408 · `story/fackeln.jpg` · 21:9
Verwendung: Der erste Trupp der Lebenden zieht aus  
Bildaufbau: Standpunkt: auf dem Dorfanger, Augenhöhe

```
evening, viewpoint: on a village green at eye level. Peasants with torches, pitchforks and flails and a knight on horseback drive undead out of the village; in the middle a pyre burns skeletons. In the background a church tower where men haul a new bell up on a rope. Strong contrast of torchlight against the dark, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 409 · `story/buendnis.jpg` · 21:9
Verwendung: Die Lebenden schließen ein Bündnis  
Bildaufbau: Standpunkt: im Kirchenschiff, Augenhöhe, Blick zum Altar

```
viewpoint: in the nave of a Gothic church at eye level, looking toward the choir. Before the altar a bishop holds up a reliquary; in front of him a duke in armour with a lion banner and a Hanseatic merchant-mayor in a fur-trimmed robe swear an oath with raised fingers. Knights and councillors stand around them; bell ropes hang in the tower arch, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 410 · `story/ley_knoten.jpg` · 21:9
Verwendung: Das erste Pantheon fällt  
Bildaufbau: Standpunkt: hinter dem Lich auf einem Hügel, Blick über das Land

```
night, viewpoint: on a hill behind the lich, who stands in a stone circle with arms raised, seen from behind. Below, a wide landscape; from the stone circle bright lines, drawn as engraved light, run like veins across the land to distant hills, other stone circles and far church towers, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 411 · `story/finale_brocken.jpg` · 21:9
Verwendung: Ende, Bild 1: Der Lich auf dem Brocken  
Bildaufbau: Standpunkt: hinter dem Lich auf dem Gipfel, Blick über das Tiefland

```
dawn, viewpoint: on the bare granite summit just behind the lich, who is seen from behind: crown, cloak and staff. Around him extinguished fires and scattered brooms among the rocks. Below, the endless lowland spreads to a far horizon with rivers, towns and forests under a low sky, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail (room for subtitle text), no text
```

#### Nr. 412 · `story/finale_schatten.jpg` · 21:9
Verwendung: Ende, Bild 2: Der lange Schatten  
Bildaufbau: Standpunkt: Vogelschau über das Tiefland

```
A lich, a tall skeletal king with an iron crown and a long robe, stands small on a bare mountain top on the left, seen from behind, with the low sun behind the viewer. His enormously long dark shadow with the crown falls from the mountain across the whole plain below, over fields, a river and small towns with church towers, up to the horizon. Evening, viewpoint: on the mountain top behind the lich, looking down over the wide northern German plain, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and parallel-line shading, black ink on aged yellowed laid paper, monochrome, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany around 1371, cinematic composition, the lower third of the picture darker and calm with little detail, no text, no lettering
```
