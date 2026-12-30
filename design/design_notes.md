# MythosTactics – Design Notizen

*Arbeitsdokument. Ideen, Entscheidungen, offene Fragen. Wird im Laufe des Projekts erweitert.*

---

## Inhaltsverzeichnis

1. [Erweiterungsplan (Stand 31.10.2026)](#erweiterungsplan-stand-31102026)
2. [Kern-Konzept](#kern-konzept)
3. [Gameplay-Schichten](#gameplay-schichten)
4. [Lich-Mechanik & Permadeath](#lich-mechanik--permadeath)
5. [Zeitliches Setting](#zeitliches-setting)
6. [Machtknoten-Typologie](#machtknoten-typologie)
7. [Fraktionsdynamik: Patchwork vs. Zentralmacht](#fraktionsdynamik-patchwork-vs-zentralmacht)
8. [Bedrohungs-Mechanik](#bedrohungs-mechanik)
9. [Pantheon-System](#pantheon-system)
10. [Knotentypen mit klarem Profil](#knotentypen-mit-klarem-profil)
11. [Gebietseffekte als eigenes System](#gebietseffekte-als-eigenes-system)
12. [Tageszeit-System](#tageszeit-system)
13. [Variable Schlachtfeldgrößen](#variable-schlachtfeldgrößen)
14. [Schlachtfeld-Bausteine](#schlachtfeld-bausteine)
15. [Blender Asset-Liste](#blender-asset-liste)
16. [Hintergrund / Lore](#hintergrund--lore)
17. [Einheiten-Rang-System](#einheiten-rang-system)
18. [Einheiten-Datenstruktur](#einheiten-datenstruktur)
19. [Einheiten-Visualisierung](#einheiten-visualisierung)
20. [Weltkarte (Landschaft)](#weltkarte-landschaft)
21. [Tile-System (Schlachtfelder)](#tile-system-schlachtfelder)
22. [Schlachtfeld-Ankunft & Stealth-Phase](#schlachtfeld-ankunft--stealth-phase)
23. [Mythologie-Wissen als Belohnung](#mythologie-wissen-als-belohnung)
24. [Ressourcen – "Verbrannte Erde"-Prinzip](#ressourcen--verbrannte-erde-prinzip)
25. [Gräber als Rekrutierung von Kommandeuren](#gräber-als-rekrutierung-von-kommandeuren)
26. [Leichen-Ressourcen & Schadenstypen](#leichen-ressourcen--schadenstypen)
27. [Armee-Limit](#armee-limit)
28. [Kampagnen-Struktur (Idee)](#kampagnen-struktur-idee)
29. [Heide-Kampagne: Basis, Wissen, Begegnungen](#heide-kampagne-basis-wissen-begegnungen)
30. [Startort der ersten Kampagne](#startort-der-ersten-kampagne)
31. [New Game+ (1471, 1571 und 1671 eingebaut, spätere Epochen Entwurf)](#new-game-1471-1571-und-1671-eingebaut-spätere-epochen-entwurf)
32. [Offene Fragen / Später entscheiden](#offene-fragen--später-entscheiden)
33. [TODO (Implementierung)](#todo-implementierung)
34. [Sicht- und Sinne-System](#sicht--und-sinne-system)
35. [Technik (Browser)](#technik-browser)
36. [Story- und UI-Konzept](#story--und-ui-konzept)
37. [Schnittstellen zwischen Systemen](#schnittstellen-zwischen-systemen)
38. [Entwicklungs-Roadmap](#entwicklungs-roadmap)

---

## Erweiterungsplan (Stand 31.10.2026)

Ziel dieser Überarbeitung: Lücken und Widersprüche im Dokument schließen und die **Einheiten so gestalten, dass sie auf dem Hex-Feld auf einen Blick lesbar sind** (Fraktion, Rolle, Zustand, Bedrohung).

### A) Konsistenz-Fixes (umgesetzt)

| Problem | Lösung |
|-|-|
| Ghul nutzt `PowerType = Physical`, den es im Enum nicht gibt | Neuer PowerType **`Rend`** (Zerfleischen: Biss, Klaue). Ghul → `Rend` |
| Leichen-Tabelle ("Zerfleischend", "Sauber") nicht an PowerType gekoppelt | Leichen-Tabelle hat jetzt eine PowerType-Spalte – eine Quelle der Wahrheit |
| `MaxEnergy` wird zur Laufzeit gelesen, fehlt aber in `S_UnitData` | Feld ergänzt |
| Stealth nennt "Lautstärke" und "Geruchsbildung", Datenstruktur hat nur Wahrnehmungs-Radien | Neue Felder `NoiseLevel` / `ScentLevel` (was die Einheit *abgibt*) getrennt von `HearRadius` / `SmellRadius` (was sie *wahrnimmt*) |
| `Rang – E_UnitRang` vs. Enum `UnitRank` | Einheitlich `Rank – E_UnitRank` |
| Rang-System kennt "Kommandeur", Enum nicht | `UnitRank` um `Commander` ergänzt |
| Inhaltsverzeichnis: Eintrag "Zeit-System" ohne Kapitel, TODO fehlte, Reihenfolge falsch | Inhaltsverzeichnis neu, folgt der Dokument-Reihenfolge |

### B) Einheiten-Visualisierung (umgesetzt, neues Kapitel)

Siehe [Einheiten-Visualisierung](#einheiten-visualisierung). Kernpunkte:

1. **Drei-Ebenen-Lesbarkeit:** Silhouette = Rolle, Farbe = Fraktion, Sockel/Overhead = Zustand
2. **Rollen-Enum** `UnitRole` als neues Datenfeld, steuert Silhouette und Icon
3. **Größen-Skalierung** aus `Size` (1–4) mit festen Höhen
4. **Fraktions-Paletten** mit Primär-, Akzent- und Leuchtfarbe
5. **Hex-Sockel** unter jeder Einheit: Freund/Feind farbenblind-sicher über Form
6. **Rang-Abzeichen**, **Overhead-UI** (HP-Segmente, Schild, Status) und **Schadensvorschau** aus der Power-Defense-Matrix
7. **VFX-Farbcode pro PowerType** – Spieler lernt Schadenstypen über Farbe
8. **Zustands-Darstellung** (Stealth, Spektral, Fliegend, führerlos, angeschlagen)
9. **Leichen zeigen ihre Qualität** – verbindet Kampf-Optik mit Ökonomie
10. **Token-Modus** beim Herauszoomen (Zinnfiguren-Look)
11. **Datenmodell `S_UnitVisual`** getrennt von Spielwerten
12. **Lesbare Platzhalter** schon in Phase 1 (Kapsel + Rollen-Icon + Fraktionsfarbe)
13. **Einheiten-Steckbriefe** für die 10 ersten Modelle

### C) Roadmap-Einordnung (umgesetzt)

Visualisierung wird nicht ans Ende (Phase 8) geschoben, sondern **wächst mit**:

| Phase | Visualisierungs-Schritt |
|-|-|
| 1 | Lesbare Platzhalter, Hex-Sockel, HP-Segmente, aktive Einheit hervorgehoben |
| 2 | Fraktionsfarben, Rollen-Icons, Initiative-Leiste mit Platzhalter-Portraits |
| 3 | Schadensvorschau, VFX-Farbcode, Status-Icons, Stealth-Darstellung, Sichtkegel |
| 5 | Leichen-Qualität sichtbar, Anführer-Aura |
| 6 | Echte Modelle der Heide-Einheiten nach Steckbrief |
| 8 | Token-Modus, Animations-Polish, Portraits final |

### D) Spätere Erweiterungen (nur geplant)

- ~~Steckbriefe für alle Heide-Gegner~~ → umgesetzt 01.11.2026 (Moorgeist, Irrlicht, Heideschwester, Hügelgrab-Druidin, Armbrustschütze inkl. Werte, Fähigkeiten, untote Versionen). Dafür neue Fraktion `HeathSpirits`.
- ~~Steckbriefe für Pantheon der Heide und Lich-Armee-Erweiterung~~ → umgesetzt (siehe E)
- Lesbarkeits-Test als festes Ritual pro neuer Einheit (siehe Checkliste im Visualisierungs-Kapitel)
- ~~Visuelle Variation untoter Freischaltungen~~ → für Heide-Gegner umgesetzt

### E) Arbeitspaket 01.11.2026 abends (umgesetzt)

| Paket | Wo im Dokument |
|-|-|
| Heide-Pantheon: Wode, Hügelgrab-Zwergenkönig, Heidekönigin inkl. Ley-Bund-Synergie, Kampfplätzen, Belohnungen | Pantheon-System → Heide-Pantheon |
| Werte für alle 22 Einheiten, neue Lich-Einheiten (Zombie, Nekromant, Fleischriese), Schwarzer Hund | Einheiten-Datenstruktur → Gesamtübersicht |
| Fähigkeiten als Daten (`S_AbilityData`, 31 Fähigkeiten), Enums ergänzt (`StatusEffect.None/Confused`, `EffectType.ModifyTerrain`) | Einheiten-Datenstruktur → Fähigkeiten |
| Status-Effekte mit Symbol, Farbe, Standardwirkung | Einheiten-Visualisierung |
| Vorschläge für 5 offene Fragen | Offene Fragen |
| Import-fertige CSVs `DT_Units`, `DT_Abilities`, `DT_FactionPalettes` | Ordner `design/data/`, Technik → Spielwerte |
| Visual-Verknüpfung vereinfacht: gleiche Row-Names statt `VisualRow`-Feld | Einheiten-Datenstruktur |

### F) Arbeitspaket 01.11.2026 nachts (umgesetzt)

| Paket | Wo im Dokument |
|-|-|
| Balancing-Simulation (`sim.py`): Treffer-bis-Tod-Tabellen, Kosten-Nutzen pro KP | Einheiten-Datenstruktur → Balancing-Check |
| Regeln präzisiert: MagicResist prozentual, SoulShield als Schild-Pool, neue lineare Initiative-Formel | Einheiten-Datenstruktur |
| Korrekturen: Fleischriese 15 → 8 KP (seit 28.12.2026: 6), Zombie Initiative 3 | Gesamtübersicht, Armee-Limit |
| 6 untote Freischaltungen als Daten (Moorleiche, Totenlicht, Gefallene Schwester, Grabdruidin, Knochenschütze, Totenjäger) | Gesamtübersicht, Steckbriefe |
| Basis-Gebäude (17 Stufen), Wissens-Freischaltungen, 6 Begegnungen der Heide, Ressourcen-Kreislauf | Heide-Kampagne |
| Schlacht-Simulation: Siegchance, Dauer, Verluste, Netto-Beute pro Begegnung und Armee-Stufe | Heide-Kampagne → Simulierte Schwierigkeitskurve |
| Einheitenbuch: interaktive Galerie aller Einheiten mit Lesbarkeits-Schaltern (Artifact „MythosTactics Einheitenbuch“, Quelle `prototypes/einheitenbuch/`) | Einheiten-Visualisierung |
| Befund aus dem Einheitenbuch: Hexen-Palette zu dunkel → korrigiert, Mindest-Helligkeit als Regel | Fraktions-Paletten |
| Inhaltsverzeichnis wird automatisch erzeugt | – |

### G) Weltkarte als Landschaft (02.11.2026, umgesetzt)

| Paket | Wo im Dokument |
|-|-|
| Entscheidung: Phylakterium im Hügelgrab, Kalkberg nur Erzählmotiv | Startort, Offene Fragen |
| Kampagnenkarte als Landschaft statt Hex-Welt; Hex nur noch in Schlachtfeldern | Weltkarte, Tile-System |
| Projektion UTM 32N behebt die 1,65-fache Breitenverzerrung der alten Pixelkarte | Weltkarte |
| `geo.py` (Projektion ohne Zusatzpakete), `worldmap.py` (Kennwerte, GDAL-Befehle) | Weltkarte |
| Orte und Begegnungen auf Breite/Länge umgestellt, Kartenpositionen berechnet; `DT_Encounters` mit `Lat`, `Lon`, `MapX`, `MapY` | Kartenkoordinaten der Orte, Heide-Kampagne |
| Plattform Browser, ohne Engine; Hinweise auf andere Engines entfernt, neues Kapitel „Technik (Browser)“ | Kern-Konzept, Technik |
| Browser-Weltkarte: ein Vertex pro Höhenpunkt, Gitter nur im Sichtbereich + Rand, Zoom-abhängige Auflösung, Bodentextur je Höhenpunkt mit radialer Überblendung (Texturen aus der bestehenden Textur-Sammlung) | Weltkarte |
| `build_webmap.py` – Browser-Daten aus Höhenmodell (oder Übergangsweise aus der alten 8-Bit-Karte) | Weltkarte → Daten-Pipeline |

---

## Kern-Konzept

Rundenbasiertes Taktikspiel im Stil von Heroes of Might & Magic, kombiniert mit Deckbuilder-Elementen à la Wildfrost. Der Spieler ist ein **untoter Lich-Overlord**, der regional begrenzte Kreuzzüge führt und dabei auf verschiedene lokale Mythologien trifft.

**Setting-Fokus:** Deutsche Mythologie und Sagen. Erste Kampagne: Norddeutschland – von der Nordseeküste bis zum Harz. Brocken als thematisches Herz/Finale (Walpurgisnacht, Hexen).

**USP:** Deutsche Mythologie ist in Games kaum repräsentiert – hohe Eigenständigkeit.

**Plattform:** Browser, ohne Engine. Repo `Frozenenenen/Harmbringer_online`, spielbar über GitHub Pages (siehe Technik).

---

## Gameplay-Schichten

### 1. Taktisches Kampfsystem (Priorität 1 – wird zuerst gebaut)
- **Hex-Felder** (nicht quadratisch)
- Hindernisse, Deckung, Höhenunterschiede auf dem Feld
- **Deckung als Kanten-Eigenschaft:** Jede Hex-Kante kann Eigenschaften haben (z.B. "Wand")
  - Wand auf einer Seite = Deckung, man kann raus schießen
  - Wände auf beiden aneinandergrenzenden Feldern = echtes Hindernis
- Einheiten werden produziert und in Armee aufgenommen (Deckbuilder-Mechanik erstmal verworfen)
- Rundenbasiert (mit vorgeschalteter Stealth-Phase, siehe unten)
- 3D-Szene mit drehbarer Kamera
- **Kampfdauer-Ziel:** 15–20 Minuten pro Schlacht, damit Kampagnen-Sessions tragfähig bleiben

### 2. Kampagne / Kreuzzug (Priorität 2)
- **"Alle Wege führen nach Rom"-Karte:** Grabhügel im Zentrum, Wege in alle Richtungen
- **Landschaftskarte statt Hex-Welt:** Die Kampagne spielt auf einer durchgehenden 3D-Landschaft aus echten Höhendaten; Kämpfe laden instanzierte Hex-Schlachtfelder (siehe Weltkarte)
- Spieler wählt eine Richtung, weiß nicht was ihn erwartet (Fog of War)
- Natürliche Barrieren (Flüsse, Gebirge, Sümpfe) können Wege blockieren
- Umgehung oder Überwindung durch Spezial-Einheiten (z.B. "Untote, die über Wasser gehen")
- Besiegte Knoten werden "freigeschaltet" mit Infos (Name, Gegner-Typ, Thumbnail)

### Einfluss auf Regionen

- Eroberte Gebiete sind nur so lange sicher, bis das **komplette Pantheon** (Gruppe von Wesen) einer Region besiegt ist
- Halb-erobert = regeneriert bei Abwesenheit (übrige Pantheon-Mitglieder erstarken)
- Komplett-erobert = permanent assimiliert
- **Strategische Konsequenz:** Spieler muss wählen zwischen "eine Richtung komplett durchziehen" (sicher, aber einseitig) oder "viele Richtungen antasten" (flexibel, aber instabil)
- Hält Spielfluss dynamisch, bestraft stures Vorrücken
- Alternative/Ergänzung (später): Garnisonen – Einheiten zurücklassen als Halte-Mechanik, mit Opportunitätskosten

### Warum nicht direkt zur Hauptstadt?

Die Antwort liegt im **Fog of War** – keine komplexe Regel-Mechanik nötig.

- Spieler kennt die Region anfangs nicht
- Späher klären nur die nähere Umgebung auf
- Hauptstadt wird erst spät entdeckt, oft tief in der Region
- Unterwegs liegende Ortschaften sind nötig für Ressourcen-Nachschub
- Hauptstadt ist schlicht *stärker* als jede andere Ortschaft (höhere Gegnerwerte) – frontal ohne Vorbereitung = Tod

**Lokale Regeneration durch Pantheon-Mitglieder:** Wenn ein Dorf getilgt wird und ein Pantheon-Gott noch lebt, kann dieser es wieder aufbauen. Das ist ein lokales, sichtbares Event (im Fog of War sogar: "beim nächsten Besuch steht das Dorf wieder"), keine globale Rechnerei.

**Pantheon komplett besiegt → Region dauerhaft assimiliert.** Keine weitere Regeneration möglich.

### Ley-Linien-Teleportation

Bei wachsender Karte entsteht ein Reiseproblem (Late-Game-Logistik). Lösung: **Assimilierte Regionen werden Teil eines Teleportnetzes.**

**Ley-Knoten = Pantheon-Hauptsitz.** Das ist kein Zufall:
- Menschen und mythologische Wesen siedeln dort, wo die Erde magisch stark ist
- Kultstätten entstehen an Ley-Knoten, Dörfer um Kultstätten, Pantheon-Zentren aus Siedlungen
- **→ Jede Region hat einen klaren Hauptsitz am Ley-Knoten, wo das Pantheon residiert**

**Mechanik:**
- Ley-Knoten sind mystische Orte (Hünengräber, Steinkreise, heilige Berge)
- Sobald das Pantheon einer Region geschlagen und der Knoten erobert ist, wird er für den Lich aktiv
- Reise zwischen aktiven Knoten: direkt, ohne Weg über das Wegenetz der Karte
- **Optional:** Kosten (nekrotische Energie) zur Dosierung
- Wenn ein Pantheon regeneriert, könnte der Knoten wieder blockiert werden → macht Regeneration logistisch spürbar

**Konsequenz für Kampagnen-Struktur:**
- Jede Region hat einen **dramatischen Ziel-Kampf am Ley-Knoten** – der Boss-Fight der Region
- Kleinere Pantheon-Mitglieder sitzen vorgelagert (Außenposten, Haine, Außensiedlungen)
- Das Zentrum ist Belohnungs-Gipfel: Pantheon besiegt + Knoten erobert + Artefakte + Ahnen-Gräber + Einheiten-Freischaltung auf einmal
- Spieler hat immer ein klares strategisches Ziel pro Region

**Beispiele:**
- Lüneburger Heide → Ley-Knoten auf altem Kultplatz (Wilseder Berg?), Urmutter-Kult-Priesterin / heidnische Ratsversammlung
- Nordseeküste → Ley-Knoten in alter Küstenzitadelle (Rungholt-Ruinen, heidnische Opferinsel), Blanker Hans / Meerkönig
- **Harz (Finale):** Brocken selbst – der **mächtigste Ley-Knoten Norddeutschlands**, Sitz des Hexenrats / der Walpurgisnacht

**Späterer Ausbau / offene Ideen:**
- Pantheon ist am Ley-Knoten gebufft (Heimvorteil) – Finale wird härter
- Knoten fällt → Pantheon bricht zusammen (andere Mitglieder geschwächt) – Boss-Mechanik-Pattern
- Randmitglieder halten Verteidigung aufrecht → man muss sie trotzdem schlagen, um zum Zentrum zu kommen
- Schlachten auf Ley-Knoten haben besondere Kampf-Effekte (Magie verstärkt, Schutzrituale)

### Gothic-Prinzip: Freiheit mit Gefahr

- Spieler kann in jede Richtung expandieren, aber manche Regionen sind tödlich für frühe Armeen
- **Späher-Einheiten** (gestaffelt nach Qualität) können Regionen vorab erkunden:
  - **Rabenspäher (billig):** zeigt Silhouetten/grobe Menge, leicht zu täuschen
  - **Schattenhund (mittel):** riecht Lebenskraft, erkennt Stärke-Differenzen, mittelschwer zu täuschen
  - **Geisterspäher (teuer):** sieht durch Illusionen, zeigt echte Bedrohungslage
- Späher-Ergebnisse liefern **Gefahrenindikatoren:** geschätzte Gegner-Menge, Pantheon-Typ, grobe Stärke
- Späher können sterben, nicht alles sehen → Rest-Unsicherheit bleibt
- **Visuelle Gefahrenskala auf der Karte:** grau (unbekannt) → grün (machbar) → gelb (riskant) → rot (tödlich)
- Spieler darf rot betreten – auf eigene Gefahr. Hohes Risiko, hohe Belohnung.

### Kloster-Mechanik: Verhüllte Gefahr

- **Klöster stören Späher-Magie** – umliegende Regionen werden "verhüllt"
- In verhüllten Gebieten sind Späher-Informationen **gezielt verfälscht** (zu stark/zu schwach dargestellt, falsche Gegner-Typen)
- Bessere Späher durchdringen die Verhüllung teilweise
- Komplette Wahrheit erst nach Entweihung des Klosters
- **Klöster werden zu strategischen Zielen:** nicht wegen ihrer Ressourcen, sondern wegen der **Informationsüberlegenheit der Kirche**, die gebrochen werden muss

### Irrlicht-Gefahr für Späher

- In Gebieten mit **Irrlichtern, Moorgeistern oder ähnlichen Wegverwirrungs-Wesen** können Späher vom Weg abkommen
- Mögliche Konsequenzen: Späher kommt **verspätet** zurück, kommt mit **falschen Informationen** zurück, oder kommt **gar nicht** zurück (verloren oder tot)
- Betroffene Gebiete (Beispiele): Teufelsmoor, andere Moorregionen, Spreewald, nebelige Heide-Stellen
- **Höherwertige Späher** (Geisterspäher) sind weniger anfällig
- Macht Moor- und Sumpfregionen mechanisch zu eigenen Gefahrenzonen, nicht nur thematisch

### 3. Basenbau (Priorität 3)
- Zwischen Kreuzzügen Ressourcen in Gebäude investieren
- Gebäude produzieren Einheiten (wie Heroes) oder verstärken sie (wie Warcraft 3 Schmiede)
- Keine Verteidigung – nur ein Weg

---

## Lich-Mechanik & Permadeath

- **Einheiten kehren nie zurück.** Tote Einheit = weg.
- **Der Lich ist unsterblich** durch sein Phylakterium in der Basis. Wenn er fällt, kehrt er zurück.
- Phylakterium-Rückkehr hat vermutlich Kosten (Ressourcen? Zeit?) – noch offen.
- Dadurch: Basenbau wird zwingend zentral, weil Einheiten permanent nachproduziert werden müssen.

### Niederlagen & Lich-Rückzug

- **Eigene Einheiten überleben Niederlagen nicht.** Was reingeht, kommt nicht lebend raus, wenn der Kampf verloren geht.
- **Aktiver Lich-Rückzug als Spieler-Entscheidung:** Statt einen verlorenen Kampf bis zum bitteren Ende auszuspielen, kann der Spieler den Lich vorzeitig zurückziehen.
  - **Dauer: mindestens eine Runde** – kein sofortiger Abbruch
  - In der Rückzugs-Runde ist der Lich **verwundbar** (konzentriert sich auf Teleport)
  - Wenn er in dieser Runde fällt, kippt der Rückzug in eine erzwungene Niederlage
  - Eigene Einheiten verteidigen währenddessen
- **Aktiver Rückzug** kostet **weniger Mana** als ein erzwungener Lich-Tod
- **Niederlage = keine Ressourcen mit:** Bei Lich-Tod oder Rückzug funktioniert die Teleport-Magie nicht – Leichen, Seelen, Wissen bleiben auf dem Schlachtfeld
- Verhindert Cheesing: Spieler kann nicht "ein bisschen kämpfen, dann fliehen, Verluste mitnehmen"

### Teleportations-Magie für Leichen
- Der Lich kann **nur wirklich Tote** teleportieren – sich selbst nicht (er ist nur "un-tot")
- Erklärt die logistische Rückführung der Leichen ins Phylakterium/Basis
- Vermutlich als großes Ritual am Ende der Schlacht (nicht kontinuierlich mitten im Kampf)
- Wenn der Lich selbst fällt, zählt er in dem Moment als "wirklich tot" und die eigene Magie reißt ihn mit zurück ins Phylakterium

## Zeitliches Setting

Die Kampagne spielt im **Hochmittelalter, ca. 1350–1400**. Kein "Deutschland" – stattdessen ein Flickenteppich aus Fürstentümern, Herzogtümern, Bistümern, freien Hansestädten und Grafschaften.

- **Welfen** (Braunschweig-Lüneburg), **Askanier** (Sachsen-Wittenberg), **Erzbistum Bremen**, **Bistum Verden**, **Mark Brandenburg** usw. sind reale politische Entitäten
- Hansestädte (Lüneburg, Hamburg, Bremen) als freie weltliche Mächte
- Hexenkulte und heidnische Reste leben im Volksglauben weiter, offiziell christianisiert
- **Mythen sind Baumaterial, keine historische Dokumentation** – Mythen aus verschiedenen Epochen (Irminsul, Walpurgisnacht, Moorleichen) werden als "gleichzeitig existierend" behandelt

**Mögliche lokale Flavors (optional, nicht Hauptplot):**
- Lüneburger Erbfolgekrieg (1370–1388) erklärt mechanisch, warum Lüneburg schwächer ist als Hamburg – Burg auf dem Kalkberg wurde von den eigenen Bürgern zerstört
- Große Mandränke 1362 (Untergang Rungholts) als beobachtbares Ereignis

---

## Machtknoten-Typologie

Die Karte zeigt **drei Arten von Machtknoten**, alle gleichberechtigt als Ziele. Der Lich hat keine Sonderbeziehung zu einer Fraktion – sein Hass gilt allem Leben.

### Typen

**Mythologisch-magische Knoten:**
Hexenzirkel, Nöckenbrunnen, heidnische Hünengräber, Moor-Irrlichter-Sippen, Hexentanzplätze.

**Menschlich-weltliche Knoten:**
Hansestädte, Herzogsburgen, Ritterorden-Komtureien, Handelssiedlungen.

**Christlich-geistliche Knoten:**
Klöster, Bischofssitze, Wallfahrtsorte.

Pantheons können **gemischt** sein – eine Region kann aus heidnischem Moorzirkel, Heideklosterschwester, Herzogsvasall und Dorfpriester bestehen. Thematische Vielfalt innerhalb einer Region.

### Geografische Logik: Ley-Linien vs. Flüsse

Jeder Knotentyp hat seine eigene Infrastruktur:

- **Mythische und christliche Knoten** liegen an **Ley-Linien** – mystischer Kraftlinien, die magische Machtzentren verbinden. Klöster wurden oft bewusst auf heidnische Ley-Knoten gebaut, um sie zu überschreiben.
- **Weltliche Knoten** liegen an **Flüssen und Handelswegen** – Lüneburg an der Ilmenau, Hamburg an der Elbe, Bremen an der Weser.

**Doppelknoten:** Orte, die beides sind (z.B. Hamburg mit seiner Kathedrale an der Elbe). Strategisch doppelt wertvoll, doppelt verteidigt – ideale Bossfight-Ziele.

### Zwei parallele Mechaniken

- **Ley-Netz:** Pantheon-besiegte Regionen verbinden sich zum Teleportnetz des Lichs (siehe Ley-Linien-Sektion). Mystische Gegner regenerieren bis zum Pantheon-Ende.
- **Flussnetz:** Wirtschaftliche Adern der Menschenwelt. Wenn der Lich eine Stadt flussaufwärts einnimmt, werden flussabwärts liegende Städte über Zeit geschwächt (kein Nachschub, weniger Söldner, schwächere Verteidigung). Intuitives Schwächungs-Prinzip ohne abstrakte Prozentzahlen.

---

## Fraktionsdynamik: Patchwork vs. Zentralmacht

Grundprinzip: **Zersplitterte Regionen sind leichter, geeinte Regionen sind schwerer.** Kehrt klassische RPG-Logik um.

### Drei Region-Archetypen

**Leichte Region (Patchwork):**
- Mehrere kleine Fraktionen nebeneinander, alle mit wenig Reichweite
- Gegenseitige Rivalitäten binden Kräfte (Heideschwestern bannen Moorhexen, Kloster misstraut Herzog usw.)
- Niemand koordiniert gegen den Lich
- Spieler kann Gegner nacheinander abarbeiten
- *Beispiel:* Lüneburger Heide – Moor-Irrlichter, Hügelgrab-Druidinnen, sechs Heideklöster, Lüneburger Bürger, kleine Herzogsvasallen

**Mittelschwere Region (lose Allianz):**
- Eine dominante Fraktion mit Vasallen und Verbündeten
- Reagieren koordinierter, aber mit interner Reibung
- *Beispiel:* Hansestadt mit abhängigen Dörfern, oder Pantheon-Führer mit rivalisierenden Unterlingen

**Schwere Region (zentrale Macht):**
- Eine einzige starke Macht kontrolliert alles
- Alle Ressourcen, Wachen, Magier gebündelt
- Keine interne Reibung, volle Schlagkraft
- *Beispiel:* Harz unter dem Hexenrat auf dem Brocken – Wilde Jagd, Teufel, Zwerge, Berggeister alle unter Brocken-Einfluss

### Natürliche Difficulty-Ramp

Die Schwierigkeitskurve ergibt sich aus der politischen Struktur, nicht aus Zahlenbalancing. Die Heide als Startgebiet ist intrinsisch leichter als der Harz als Endkampf – nicht weil die Gegner schwächer sind, sondern weil sie sich gegenseitig behindern.

### Spätphase: Konsolidierung gegen den Lich

Wenn der Lich zu mächtig wird, können verbleibende Fraktionen ihre Streitigkeiten beilegen und sich verbünden. Organisches Endgame-Element:
- Nach X besiegten Pantheons (oder Bedrohungs-Schwelle) fusionieren benachbarte Fraktionen
- Spürbar im Kampf: "Der Hexenzirkel hat jetzt Ritter des Herzogs als Verstärkung?"
- Welt passt sich an den Lich an, statt nur mit höheren Zahlen zu reagieren
- **Visuell:** Verbündete Fremdeinheiten tragen ihre eigene Fraktionspalette, aber den Sockel-Rand der führenden Fraktion (siehe Einheiten-Visualisierung) – der Spieler sieht sofort, wer mit wem kämpft

---

## Bedrohungs-Mechanik

Jede Fraktion hat einen sichtbaren **Bedrohungswert** (0–100 %), der ausdrückt, wie sehr sie den Lich als Gefahr wahrnimmt.

### Anstieg

Bedrohung steigt durch konkrete Aktionen des Lichs:
- Direkter Angriff auf einen Knoten der Fraktion (großer Sprung)
- Tötung eines Anführers (sehr großer Sprung, kann Panik-Allianzen auslösen)
- Entweihung von Kultstätten (großer Sprung, symbolisch)
- Indirekt durch Angriffe auf Nachbarfraktionen (kleiner Sprung)

**Anstieg in normalem Tempo, nicht sprunghaft** – Information braucht Zeit, sich zu verbreiten (siehe Wellen-Mechanik unten).

### Senkung durch Zeit

Bedrohung sinkt **exponentiell** mit Inaktivität:

- **5 % des aktuellen Wertes pro Tag** verloren
- Halbwertszeit: ~14 Tage
- Hohe Bedrohung sinkt schneller, niedrige langsamer
- Mathematisch nähert sich asymptotisch 0, ohne sie zu erreichen → "Trauma vergeht nicht ganz"

| Tag | Bedrohung | Verlust |
|-|-|-|
| 0 | 100 % | 5,0 % |
| 5 | 77 % | 3,9 % |
| 10 | 60 % | 3,0 % |
| 20 | 36 % | 1,8 % |
| 30 | 21 % | 1,1 % |
| 50 | 7,7 % | 0,4 % |
| 100 | 0,6 % | 0,03 % |

**Praktische Untergrenze:** unter ~0,5 % wird auf 0 gerundet, sonst rechnerisches Restrauschen.

### Senkung durch Niederlagen

Wenn der Lich gegen eine Fraktion **verliert**, sinkt deren Bedrohung – die Verteidiger gewinnen Selbstvertrauen.

- Maximalwert (z.B. 90 %) wird durch Niederlagen nicht überschritten
- Niederlagen bei Maximum machen Bedrohung **nicht** weiter höher (Cap-Mechanik)
- Niederlagen können sogar genutzt werden, um Maximum-Bedrohung zu senken
- Ermöglicht **Köder-Taktik:** Schwachen Trupp opfern, damit Fraktion ihre Garde lockert

### Bedrohungs-Wellen über die Karte

Ein Angriff schlägt **Wellen** durch die Karte. Bedrohung breitet sich von Knoten zu Knoten aus:

- **Innerhalb der eigenen Fraktion:** volles Tempo
- **Zu anderen Fraktionen:** halbes Tempo (nur Hörensagen)
- **Mit Distanz nimmt das Tempo ab**, läuft irgendwann komplett aus
- Vorschlag Distanz-Verfall: pro Knoten-Distanz ~30 % schwächer

Erzeugt:
- **Räumliche Strategie:** Randangriffe haben weniger Welleneffekt als Zentrumsangriffe
- **Politische Karte wird lebendig:** dichte Knotengebiete = gefährlicher für leise Operationen
- **Realistische Informationsverbreitung:** Hörensagen mit halber Intensität, später eintreffend
- **Späher werden taktisch wichtiger:** Spieler will politische Zugehörigkeiten kennen

### Vier Bedrohungs-Zonen (Verhalten)

| Zone | Wert | Verhalten der Fraktion |
|-|-|-|
| Latente Erinnerung | 0–19 % | Sinkt langsam; latente Erinnerung an den Lich |
| Aktive Wachsamkeit | 20–59 % | Verstärkte Wachen, Späher unterwegs |
| Hohe Alarmstufe | 60–84 % | Kräfte konzentrieren sich, lokale Fehden ruhen |
| Maximale Alarmstufe | 85–100 % | Bündnisse mit anderen Fraktionen möglich |

**Unter 20 %** sinkt die Bedrohung deutlich langsamer als die Tabelle nahelegt – die Fraktion vergisst nicht ganz.

---

## Pantheon-System

Jede Region hat ein **Pantheon** – eine Gruppe übernatürlicher Wesen (Götter, Geister, Naturkräfte), die an bestimmten Ley-Knoten gebunden sind. Der Lich muss diese Wesen besiegen, um die Region zu kontrollieren.

### Grundregeln

- **Alle Pantheon-Mitglieder müssen besiegt werden** – Gegner kapitulieren nicht, kämpfen bis zur Vernichtung
- Sieg über einzelne Bosse gibt **Forschungsfortschritt** für die Region (kollektiver Wissensgewinn, kein individuelles Recycling)
- Pantheon-Größe variiert nach Schwierigkeit: Heide klein (3 Mitglieder), Brocken als Finale groß (7+ Hexenmeisterinnen)

### Heide-Pantheon (Region 1)

Drei Mitglieder, passend zum Patchwork der Heide: Sie sind lose verbündet, aber keine Einheit. Zwei Randmitglieder sitzen vorgelagert, die Heidekönigin am Ley-Knoten.

| Mitglied | Ort | Fraktion | Rolle | Kampfplatz |
|-|-|-|-|-|
| **Der Wode** | Offene Heide zwischen Soltau und Walsrode | HeathSpirits | Melee (beritten), Size 3 | Lange offene Heidefläche ~14x8, kaum Deckung. **Kampf beginnt immer nachts** (die Wilde Jagd reitet nur bei Nacht) |
| **Hügelgrab-Zwergenkönig** | Hügelgräberfeld bei Soltau | HeathSpirits | Tank, Size 2 | Grab-Innenraum ~10x10, StoneFloor/CellarFloor, enge Gänge. **Keine Stealth-Phase** – Zwerge hören jeden Schritt |
| **Die Heidekönigin** | Wilseder Berg | Witches | Caster, Size 3 | Hügel ~12x12, Height bis 2, Steinkreis im Zentrum, Heather-Boden, 2 Hügelgräber am Rand |

#### Ley-Bund (Pantheon-Synergie)

- Die Heidekönigin erhält zu Kampfbeginn **+10 SoulShield pro lebendem Randmitglied** (max. +20).
- Fällt ein Randmitglied, wird das am Wilseder Berg sichtbar: Einer von drei Lichtsäulen über dem Steinkreis erlischt (Kampagnenkarte und Schlachtfeld).
- Lebt ein Randmitglied noch und wurde die Region verlassen, baut es nach den Regeln der Pantheon-Regeneration zerstörte Heide-Dörfer wieder auf.
- **Konsequenz:** Direkt zur Königin ist möglich (Gothic-Prinzip), aber gegen 30 statt 10 SoulShield.

#### Der Wode

- **Optik:** Hagerer Reiter auf einem schwarzen, zu großen Pferd, Schlapphut, Mantel weht immer gegen den Wind. Speer als höchster Punkt. Leuchten: fahles Mondweiß in Augen und Pferdenüstern. Begleitet von Nebel am Boden.
- **Rolle im Kampf:** Schnell, beschwört Hunde, durchbricht Linien. Lehrt den Spieler, Engstellen und Formationen zu nutzen.
- **Fähigkeiten:** Wilde Jagd (2 Schwarze Hunde beschwören), Durchreiten (Linienangriff), Jagdhorn (Verbündete beschleunigt).
- **Belohnung:** Wissen „Wilde Jagd" → Einheit **Totenjäger** (untoter Reiter, Scout/Melee) produzierbar. Ahnen-Grab freigelegt: ein bronzezeitlicher Reiterfürst.

#### Hügelgrab-Zwergenkönig

- **Optik:** Klein, breit, Bart bis zum Boden mit eingeflochtenen Bronzeringen, Steinhammer, Krone aus Grabbeigaben. Leuchten: glimmende Bernstein-Runen auf dem Hammer. Steht auf einem Schatzhaufen-Sockel.
- **Rolle im Kampf:** Schwer zu knacken, bestraft Angreifer. Lehrt Schadenstypen (Blunt gegen Heavy wirkt, Pierce kaum).
- **Fähigkeiten:** Runenschmiede (Verbündeten schützen), Schatzfluch (Angreifer verflucht), Steinhaut (auf Steinboden zusätzlicher Schutz).
- **Belohnung:** Wissen „Zwergenschmiede" → Gebäude **Knochenschmiede** (Todesritter dauerhaft +2 SoulShield). Fund: 1 heidnisches Artefakt.
- **Thematischer Reiz:** Der Zwergenkönig bewacht Gräber – genau das, was der Lich plündern will. Er ist der natürliche Gegenspieler des Phylakteriums.

#### Die Heidekönigin

- **Optik:** Hochgewachsen, Kleid aus Heidekraut und Moos, Krone aus Dornenzweigen und Birkenrinde. Stab mit lebender Heideblüte. Leuchten: Mondviolett. Um sie herum blüht der Boden, wo sie steht (Decal).
- **Rolle im Kampf:** Heilt ihre Getreuen, verwandelt Gelände in Dornen. Endkampf der Region, mehrphasig:
  - **Phase 1 (100–50 % HP):** Kämpft vom Steinkreis aus, ruft Irrlichter und Moorgeister als Wachen.
  - **Phase 2 (< 50 % HP):** Steinkreis zerbricht, Dornenkrone wird auf das ganze Feld gesprochen, Tageszeit springt auf Abend.
- **Fähigkeiten:** Ley-Bund (passiv), Heideblüte (Flächenheilung), Dornenkrone (Dornen-Gelände).
- **Belohnung:** Region assimiliert, Ley-Knoten Wilseder Berg aktiv (nach Portalbau). Gebäude **Heidealtar** (eigene Untote heilen auf Heather-Feldern 2 HP/Runde). Pantheon-Stufe Mythologie-Wissen der Heide komplett.

### Assimilation und Portale

Nach dem letzten Pantheon-Mitglied beginnt die **Assimilation-Phase**:
- Lich baut **Portal** auf (kostet Zeit und Ressourcen)
- Erst nach fertigem Portal: Ley-Knoten nutzbar
- Nutzen: **Teleport-Netz** (Lich kann zwischen assimilierten Knoten springen) und **passiver Ressourcenfluss** aus der ehemaligen Hauptbasis

### Pantheon-Fall = Fraktions-Schwächung

Wenn das gesamte Pantheon einer Fraktion fällt:
- Alle anderen Knoten derselben Fraktion werden geschwächt
- Innerhalb weniger Runden bauen diese Knoten ab – sie kämpfen weiter, aber auf reduziertem Niveau
- Macht den finalen Assault auf eine Region realistischer: erst Pantheon zerstören, dann aufgeweichte Knoten abräumen

### Fraktions-Verhalten

- **Alle Fraktionen sind defensiv** – verteidigen ihre Knoten, greifen nicht aktiv an
- Spieler bestimmt immer das Tempo
- Vereinfacht KI-Komplexität erheblich, ist aber für Phase 7+ als Erweiterung möglich

---

## Knotentypen mit klarem Profil

Die drei Knotentypen haben unterschiedliche Belohnungsprofile, was eine natürliche Reihenfolge-Strategie erzeugt:

| Knotentyp | Ressourcen | Forschung | Besondere Funktion |
|-|-|-|-|
| Mythisch | wenig | viel | Pantheon, mythologisches Wissen |
| Weltlich | viel | wenig | – |
| Christlich | wenig | keine | Verhüllen Späher-Sicht |

### Strategische Konsequenz

Daraus entsteht eine organische **Drei-Akt-Struktur** ohne explizite Vorgabe:

1. **Frühphase:** Mythische Knoten zuerst → Forschung pumpen → bessere Untote, neue Schadenstypen, regionale Boni
2. **Mittelphase:** Mit der erforschten Stärke weltliche Knoten überrennen → Ressourcen-Berg
3. **Spätphase:** Mit Ressourcen die Hauptbasis ausbauen, finale Großoffensive

Christliche Knoten werden bei Bedarf zwischen den anderen genommen – sie geben nichts, aber blockieren die Späher-Sicht (siehe Kloster-Mechanik).

---

## Gebietseffekte als eigenes System

Statt prozentualer Mali auf Werte – konkrete Effekte mit klarer Wirkung:

### Effekt-Typen

- **Schaden pro Runde** (heiliger Boden lässt Untote langsam zerfallen)
- **Heilung pro Runde** (Friedhöfe, verfaulter Boden regenerieren Untote)
- **Sichtweiten-Modifikatoren** (Nebel, Dunkelheit reduzieren, Höhe erhöht)
- **Bewegungsmodifikatoren** (Schlamm verlangsamt, Pfade beschleunigen)

### Beispiele für Gebietseffekt-Quellen

- **Wind** – hat Richtung, beeinflusst Geruchs-basierte Stealth-Mechanik
- **Nebel** – häufig morgens, reduziert Sichtweiten
- **Schlammboden** – verlangsamt Bewegung, besonders schwere Einheiten
- **Heilige/geweihte Erde** – Schaden für Untote pro Runde (rund um Klöster, Kirchen)
- **Friedhöfe / alte Schlachtfelder** – Heilung für Untote pro Runde

**Visuell an der Einheit:** Steht eine Einheit auf einem Effekt-Feld, zeigt ihr Sockel einen kleinen Effekt-Pip (Gold = heiliger Schaden, Grün = Heilung, Grau = verlangsamt). So ist sichtbar, *wen* das Feld betrifft, nicht nur *wo* es liegt.

### Höhenunterschiede

- **Tiefebene:** maximal 1 Stufe Unterschied von Feld zu Feld (Ausnahme: Befestigungswälle)
- **Harz und andere Mittelgebirge:** echte Höhenunterschiede möglich
- Höhe ist seltener, dadurch besonderer taktischer Faktor – wo es Höhe gibt, hat sie Bedeutung

---

## Tageszeit-System

### Vier Tageszeiten

- **0 Uhr (Nacht)**, **6 Uhr (Morgen)**, **12 Uhr (Tag)**, **18 Uhr (Abend)**
- Beeinflusst Sichtweiten und bestimmte Einheitentypen
- Untote nachts stärker (oder zumindest weniger geschwächt)
- Lebende-Einheiten tagsüber stärker
- Morgens oft Nebel als zusätzlicher Effekt

**Lesbarkeit bei Nacht:** Szene wird dunkler, Einheiten nicht. Fraktions-Leuchtfarbe (Emissive) und Sockel bleiben bei jeder Tageszeit gleich hell, damit Taktik nie an schlechter Sicht des *Spielers* scheitert – nur an schlechter Sicht der *Einheiten*.

### Lichtstimmung (30.12.2026)

Sonne und Mond folgen der Uhrzeit (`Light`, `LIGHT_KEYS` in `src/world/light.js`): Morgen tief und warm aus Osten, Mittag wie bisher aus Südwesten, Abend golden aus Westen, Dämmerung violett, Nacht kaltes Mondlicht. Weltkarte nach der Stunde der Kampagne, Kampf nach der Tageszeit der Runde, Morgennebel dichter. Totes Land wirkt fahl und grünlich. Übergänge gleiten, nichts springt.

**Fackeln und Schatten im Kampf:** Sonne und Mond werfen Schatten. Nachts und abends brennen Fackeln an Türen, Häusern und Toren; alle wärmen den Boden, die nächsten zur Kamera sind echte Lichter, an denen vorbeilaufende Figuren Schatten werfen. Wie viele, stellt der Spieler im Grafik-Fenster ein.

**Wachen mit Fackeln:** Nachts und abends tragen Posten und Streifen eine Fackel. Sie sehen damit 2 Felder weiter (gleicht die Nacht aus), sind aber von Weitem zu erkennen. Wird eine Wache alarmiert oder stirbt sie, lässt sie die Fackel fallen; die brennt am Boden weiter. Bei Tagesanbruch stecken sie sie weg.

**Feuer:** Wer neben einer Flamme steht (Fackel an Tür oder Tor, fallengelassene Wachfackel, ein Brand), kann Heuhaufen, Holzstapel, Karren, Bienenkörbe, ein Fachwerkhaus, Zäune, Fässer, Kisten oder eine Palisade daneben anzünden („Anzünden“, kostet den Angriff; Geister können es nicht). Feuer verletzt jede Runde, wer darin oder daneben steht, springt mit dem Wind auf Brennbares nebenan über und hinterlässt Asche; ausgebrannte Häuser bleiben ohne Dach. Rauch nimmt die Sicht. Wachen, die das Feuer sehen, kommen nachsehen – eine Ablenkung beim Schleichen. Kein Lebender bleibt in der Hitze stehen: Wer von außerhalb zuschlagen kann, tut das, die anderen fliehen heraus. Verbrannte Zäune und Palisaden hinterlassen eine Lücke.

### Zeitfortschritt im Kampf

- **Tageszeit ändert sich alle 3 Runden um 6 Stunden** (Hybrid-Variante)
- Eine kleine Schlacht (5 Runden ≈ 30 Stunden) erlebt einen Tag/Nacht-Wechsel
- Eine Belagerung (15+ Runden) kann mehrere Zyklen erleben
- Genaue Rundendauer wird später festgelegt

### Strategische Tiefe in Belagerungen

- Verteidiger sind tagsüber stärker → Lich nutzt Nächte für Hauptangriffe
- Untote werden tagsüber konservativer eingesetzt, nachts offensiv
- Belagerung könnte sich gezielt darauf konzentrieren, "die nächste Nacht zu erleben"

---

## Variable Schlachtfeldgrößen

Das ursprüngliche 8x8 war nur ein Prototyp-Wert. Das endgültige System ist flexibel.

### Größenstaffelung nach Knotentyp

| Knotentyp | Schlachtfeld | Kampfdauer |
|-|-|-|
| Standard-Dorf | klein (~8x8) | 5 Runden, ~30h |
| Befestigtes Kloster | mittel (~12x12) | 8–10 Runden, ~2 Tage |
| Hansestadt / Belagerung | groß (~16x16) | 15+ Runden, mehrere Tage |
| Pantheon-Bosskampf | mittel-groß | variabel |

### Konsequenz für die Schnittstelle

Die Schnittstelle Kampagne → Kampf wird um zwei Werte erweitert:
- **Schlachtfeld-Größe** (klein/mittel/groß)
- **Zeitskala** (Stunden pro Runde – kann je nach Knotentyp variieren)

---

## Schlachtfeld-Bausteine

**Umgesetzt (28.12.2026, Kevin: „Richtige Gebäude … mehr Objekte … auch mal Bäume“).** Häuser haben einen rechteckigen Grundriss aus ganzen Feldern (`buildings[*].size`, Kate 2×2, Haus 2×3, Langhaus 2×4, Gutshof, Krug und Scheune 3×4, Gildehalle und Kreuzgang 3×5, Kirche 3×6, Bergfried 3×3), gerade oder gedreht. Türen (`doors`: Wand und Stelle) öffnen die Kanten, sonst sind Außenkanten Wände, die Belagerungswaffen einreißen. Die gerade Wand läuft mitten durch das Zickzack der Feldkanten. Dach und Wände verschwinden bis auf einen niedrigen Rest, wenn jemand im Haus ist, die gerade ziehende Einheit hineinkann, das Haus eine Einheit verdeckt oder die Maus darauf zeigt; Bäume und Steintürme werden dann durchsichtig.

**Hindernisse** (`SCENERY` in `src/battle/scenery.js`): Bäume, Büsche, Findlinge, Brunnen, Karren, Heuhaufen sperren 1 Feld, umgestürzte Bäume 2, Felsen und alte Eichen 3. Hohe versperren die Sicht (gut zum Anschleichen), über niedrige (Findling, Stamm, Karren, Brunnen) sieht und schießt man hinweg. Nichts wird so gestellt, dass Felder abgeschnitten werden. Je Ort 50 bis 85 Hindernisse auf 900 bis 1.600 Feldern. Test: `tools/test/battlefields.js`; Balance gegen vorher gemessen: 42 % statt 39 % Siege in 462 Bot-Kämpfen.

Schlachtfelder sind nicht starr nxn, sondern **Container mit beliebiger Form** (Rechteck, L-förmig, mit Lücken). Sie werden aus **vorgefertigten Bausteinen** komponiert: Häuser, Türme, Mauern, Kultstätten.

### Prinzip

- Ein Baustein wird einmal designt, dann beliebig oft platziert
- Karten = Listen von Platzierungen ("Bauernhaus an Position X, Kapelle an Position Y")
- Editor-fähig: später leicht erweiterbar
- Konsistent: eine Kapelle in der Heide sieht aus wie eine Kapelle im Spreewald

### Hex-Bausteine technisch

Bausteine bestehen aus mehreren verbundenen Hexes. **Wände sind Kanten-Eigenschaften** (passt zur früheren Wand-Mechanik). Ein Haus = Gruppe von Hexes mit Wand-Kanten ringsum, mit einer Lücke als Tür.

### Implementierungs-Hinweis

Architektur ab Phase 1 vorbereiten – Tile-Eigenschaften nicht hartcoden, sondern als Werte ablegen, die Bausteine setzen können. Tatsächliche Implementierung der Bausteine erst Phase 3 (Kampfsystem-Tiefe).

**Abgrenzung zu Einheiten:** Gebäude und Deko bleiben farblich entsättigt (Erd-, Holz-, Steintöne). Gesättigte Farben und Leuchten sind **für Einheiten reserviert** – sonst konkurriert eine rote Hanse-Markise mit einem roten Hanse-Soldaten.

### Baustein-Katalog

Größen sind erste Vorschläge und werden beim Bauen verfeinert (Hex-Grids zählen Felder anders als Quadrate).

**Belegung pro Baustein:** Hex-Felder zählen als belegt, wenn sie zu **50% oder mehr** vom Baustein-Rechteck überdeckt sind. Felder mit weniger als 50% Überdeckung bleiben begehbar.

**Orientierung:** Hex-Grids haben keine echte 90°-Symmetrie. Daher gibt es **pro Baustein zwei feste Varianten** (gerade und gedreht), nicht eine drehbare Form. Verdoppelt den Asset-Aufwand, vermeidet aber Balancing-Chaos und Form-Inkonsistenzen.

**Stütz-Elemente / Deko in Halbbereichen:** Hex-Felder, die zu weniger als 50% überdeckt sind und damit begehbar bleiben, werden mit **Dekorations-Elementen** belegt – Brunnen, Mistgabeln, Karren, Heiligenstatuen etc. Diese Deko-Elemente klären visuell, welcher Bereich zum Gebäude gehört, ohne die Hex-Begehbarkeit zu blockieren. Atmosphärisch wertvoll: macht aus sterilen Rechtecken lebendige Orte.

Pro Gebäude-Variante (gerade/gedreht) wird eine **Auswahl aus dem Deko-Pool** verwendet, sodass beide Varianten visuell unterscheidbar sind. 1x1-Bausteine brauchen keine Deko.

#### Neutrale Bausteine (alle Fraktionen)

- **Bauernhaus** 2x3 – Standard-Wohngebäude, Holzwände
  - *Deko-Pool:* Mistgabel im Boden, Holzscheit-Stapel, Hühnerstall, Wassertrog, Karren, Pflug, Wäscheleine, Sense an der Wand, Strohballen, Hund an Kette, Schwein im Pferch, Beil im Hackklotz
- **Turm groß** 2x2 – Wachturm, Sichtbonus oben, Bogenschützen-Plattform
  - *Deko-Pool:* Sandsäcke am Fuß, eiserne Lanzen-Halterung, Pechfass, Pferdetränke, Wachfeuer in Schale, Bogenschützen-Köcher, Ersatz-Schilde gestapelt
- **Turm klein** 1x1 – einfacher Beobachtungsposten
- **Brücke** 1x4 – verbindet über Flüsse, Engpass
  - *Deko-Pool:* Steinpoller, Geländer-Pfosten, Kistenstapel, Fischerkorb, Zollschranke, Laternen-Pfahl
- **Wegkreuz** 1x1 – einzelnes Element, Marker

#### Hansestädte (weltlich, Handel)

- **Kontorhaus** 3x3 – großes Lagerhaus mit Innenhof, viele Eingänge
  - *Deko-Pool:* Lade-Rampe mit Kisten, Waagen, Tonnen-Stapel, Garbenballen, Geldwaage, Kontorbuch auf Pult, Tintenfass, Schreibtisch im Hof, Karren mit Tuchballen
- **Stadttor** 1x4 – schmaler Durchgang in Mauer, sehr verteidigbar
  - *Deko-Pool:* Eiserne Stachelroste, Pechpfanne, Wappenschild, Wachposten-Hocker, Fackelhalter, Glocken-Strang, Steinhaufen für Verteidigung
- **Hafenkran** 2x2 – am Wasserrand mit Anlegestelle, freie Sichtlinie
  - *Deko-Pool:* Aufgewickelte Taue, Anker am Boden, Fischfass, Netze zum Trocknen, Pollerkette, Holzplanken-Stapel

#### Welfen-Adel / Burgen (weltlich, Macht)

- **Bergfried** 3x3 – zentraler Burgturm, dicke Mauern, hohe Stufe
  - *Deko-Pool:* Banner-Stange, Wappen über Tür, eiserne Lanzen-Halterung, Trainings-Holzpuppe, Schmiede-Amboss, Pferdeställe, Brunnen, Übungs-Strohziele, Helm auf Stange
- **Ringmauer** 1x6 (linear, biegbar) – Festungsmauer mit Wehrgang oben
  - *Deko-Pool:* Wehrgang-Treppe, Pechpfanne, Wachposten-Schild, Bogenschützen-Köcher, Brennholzhaufen, Glockenstrang, Steinmunition-Stapel
- **Burgkapelle** 2x2 – kleine Andachtsstätte im Burghof, leicht geweiht
  - *Deko-Pool:* Steinkreuz, Kerzenständer, Grabplatte im Boden, Weihwasserbecken, Heiligenstatue in Nische, kleines Beet mit Heilkräutern

#### Heideklöster (christlich, Heide-typisch)

- **Klosterhof** 3x4 – zentraler Kreuzgang, geweihter Boden
  - *Deko-Pool:* Brunnen mit Eimer, Kräuterbeet, Heiligen-Statue, Bank, Schreibpult unter Vordach, Bibel-Pult, Wäscheleine mit Kutten, Kompostgrube, Bienenstöcke, Friedhofs-Kreuze, Glockenstrang, Steinkreuz im Hof
- **Schwesternzelle** 2x2 – einfaches Wohngebäude, Holzwände
  - *Deko-Pool:* Holzbank, Bibel auf Pult, einfaches Holzkreuz, Steinkrug, kleine Beet-Einfassung, Birkenbesen, Wassereimer
- **Bibliothek** 2x3 – Wissensspeicher (Forschungs-Bonus beim Plündern), stark geweiht
  - *Deko-Pool:* Schreibpult, Tintenfass, gestapelte Buchrollen, Lesepult mit Buch, Steinbank, Pergamentrollen-Korb, Fenster-Glasmalerei am Boden (Splitter), brennende Kerze in Halter

#### Bistümer / Erzbistümer (christlich, mächtiger)

- **Kathedrale** 4x4 – riesiges Kirchengebäude, stark geweihter Boden, mehrere Eingänge
  - *Deko-Pool:* Steinkreuz, Banner mit Heiligenbild, Reliquienschrein klein, Weihwasserbecken, Kerzenständer hoch, Grabplatten im Boden, Weihrauchfass, Heiligenstatuen-Nische, Glasfenster-Spuren, Klingel-Strang, Beichtstuhl-Sitz draußen
- **Bischofspalast** 3x3 – weltliche Macht des Klerus, Hof, Wachen
  - *Deko-Pool:* Eiserner Zaun, Wappen mit Bischofsstab, Banner, Kelchgefäß auf Sockel, Hund am Eingang, Heiligenstatue, Bank, Brunnen, schmiedeeiserne Laterne
- **Reliquienschrein** 1x1 – kleines aber besonders heiliges Objekt, starker Effekt im Umkreis

#### Hexenkulte / Druidenhaine (mythisch)

- **Steinkreis** 3x3 – ringförmig angeordnete Megalithen, ritueller Mittelpunkt, zentrales Hex frei
  - *Deko-Pool:* Verwitterte Runensteine, Schädelhaufen, alte Knochen, Aschehaufen, Opferschale, getrocknete Kräuter-Bündel, Tier-Schädel an Pfahl, blutige Steinplatten, Mondsichel-Symbol im Boden geritzt
- **Druidenhütte** 2x2 – versteckte Behausung, im Wald getarnt
  - *Deko-Pool:* Hängende Kräuter-Bündel, Mörser am Boden, Tonkrüge, Schädelreihen, Holzschalen, Räucherwerk-Bündel, Blutspuren, Knochenfetisch an Stange
- **Opferaltar** 1x1 – zentraler Kultplatz, mythologischer Effekt

#### Mecklenburger Wodan-Kult (mythisch, organisierter)

- **Hain mit Götterbild** 3x3 – heiliger Wald mit zentraler Holzstatue
  - *Deko-Pool:* Holz-Götzen, Trommeln, Met-Krüge, Aschehaufen, geopferte Tier-Knochen, Speerhalter, Trinkhorn, Schwert im Stein, Wolfsschädel an Pfahl, Eichenkranz
- **Met-Halle** 3x4 – Versammlungsort, Festhalle mit langem Innenraum
  - *Deko-Pool:* Lange Holzbank, Met-Fässer, Trinkhörner, Lagerfeuer-Stelle, Banner mit Runen, Hirschgeweih-Trophäe, Schwerter an Wand, Schildwand-Stapel, Holzhauklotz, Wolfsfell
- **Runenstein** 1x1 – einzelner Megalith, Magie-Verstärker

#### Mythische Heide (Hügelgräber, niedere Mythologie)

- **Hügelgrab** 2x2 – kreisrunder Erdhügel, untoter Friedhof, Heilung für Lich-Einheiten
  - *Deko-Pool:* Verwitterte Knochen, Grabbeigaben (Gefäße), Steinplatten verschoben, Eingangsstein, Erd-Verfärbung, kleine Knochenhaufen, alte Speerspitzen rostig, Aschegrube
- **Moor-Insel** 3x3 (unregelmäßig) – feste Stelle im Sumpf, schwer erreichbar
  - *Deko-Pool:* Schilfbüschel, halb-versunkenes Boot, Pfähle im Wasser, Nebelschwaden im Boden, treibende Holzbohlen, Moor-Tümpel, Knochen halb-versunken
- **Heiliger Born** 1x1 – Quellfassung, mythologischer Ort

#### Spreewald (mythisch, slawisch, Wasser)

- **Stelzenhaus** 2x2 – auf Pfählen über Wasser, Bewegung drumherum besonders
  - *Deko-Pool:* Reusen-Korb, Fischernetze, Boot vertäut, Ruder, Fischfass, Schilfbündel, getrocknete Fische auf Schnur, hölzerner Steg
- **Schilfdickicht** 3x3 (unregelmäßig) – Sicht-Blockade, langsame Bewegung
  - *Deko-Pool:* Schilf-Büschel, Tümpel-Wasser, Gnadenbild im Schilf, Pfähle, Treibgut-Holz, halb-versunkene Steine
- **Schlangenkönig-Höhle** 2x3 – versteckter Eingang in Erdhügel
  - *Deko-Pool:* Schlangen-Häute, Geweih-Stange, Eingangs-Steine, Knochenhaufen, geritzte Runen-Steine, alte Münzen verstreut

### Spezielle Einzelobjekte (1x1-Bausteine)

- **Wegkreuz / Bildstock** – kleine christliche Markierung
- **Galgen** – Hinrichtungsstätte (psychologischer Effekt)
- **Brunnen** – zentraler Dorfpunkt
- **Heilige Eiche** – einzelner Baum mit Bedeutung

### Komposition zu Schlachtfeldern

Beispiele für komplexere Karten aus Bausteinen:

- **Christliche Stadt:** 3x Stadthaus + 1x Kapelle + Wegnetz + Mauerring drumherum
- **Hexen-Klause:** 1x Druidenhütte + Steinkreis + Schilfdickicht-Cluster
- **Heidekloster:** Klosterhof + 2x Schwesternzelle + Bibliothek + Friedhof

Pantheon-Bosskämpfe können einzigartige Wahrzeichen-Bausteine bekommen (z.B. Hexenkanzel auf dem Brocken).

---

## Blender Asset-Liste

Diese Liste ist redundant zum Bausteinkatalog, aber **nach Asset-Kategorien sortiert** für die praktische Modellierungs-Arbeit. Reihenfolge nach Priorität: erstmal Standard-Sets bauen, dann fraktionsspezifisch.

### Priorität 1: Hex-Grundlagen (Phase 1)

Diese sind die Mindestmenge für ein spielbares Schlachtfeld:

- **Hex-Tile gerade Erde** – Standard-Boden, etwas struktur
- **Hex-Tile Wiese** – grasiger Boden, leichte Variation
- **Hex-Tile Schlamm** – Bewegungsmodifikator
- **Hex-Tile Wasser** – flach, transparent
- **Hex-Tile Stein/Pflaster** – feste Wege
- **Hex-Tile Wald** (mit eingebetteten Bäumen) – Sichtblockade
- **Wand-Element** (für Hex-Kanten) – generisch, austauschbar mit Material
- **Hex-Sockel für Einheiten** – flacher Ring, zwei Randformen (Freund glatt, Feind gezackt), Material per Fraktionsfarbe (siehe Einheiten-Visualisierung)

### Priorität 2: Spielfiguren-Platzhalter (Phase 1-2)

**Vorgehen:** Erst lesbarer Platzhalter (Rollen-Silhouette aus Grundkörpern + Fraktionsfarbe + Rollen-Icon), dann Modell nach [Steckbrief](#einheiten-steckbriefe-erste-10-modelle).

- **Lich-Modell** – zentrale Spielfigur
- **Skelett** – Standard-Untot, mass-produziert
- **Ghul** – mittelschwerer Untot
- **Todesritter** – schwerer Untot
- **Geist** – spektraler Untot (Shader-Test für Spektral-Look)
- **Balliste** – Belagerung (Test für Machine-Silhouette)
- **Mensch generisch** (Bauer/Soldat) – Standard-Gegner
- **Bischof / Kleriker** – christliche Einheit
- **Hexe** – mythische Einheit
- **Druide** – mythische Einheit

### Priorität 3: Neutrale Gebäude

Die werden auf jedem Schlachtfeld vorkommen – am häufigsten gebrauchte Assets.

- **Bauernhaus 2x3** – gerade Variante + 90°-gedrehte Variante
- **Turm groß 2x2** – gerade + gedreht
- **Turm klein 1x1** – nur eine Variante
- **Brücke 1x4** – gerade + gedreht
- **Wegkreuz 1x1** – nur eine Variante

### Priorität 4: Heideklöster (für erste Region)

Die Heide ist Startgebiet, also als nächstes priorisieren.

- **Klosterhof 3x4** – gerade + gedreht
- **Schwesternzelle 2x2** – gerade + gedreht
- **Bibliothek 2x3** – gerade + gedreht

### Priorität 5: Mythische Heide (für erste Region)

- **Hügelgrab 2x2** – gerade + gedreht
- **Moor-Insel 3x3** – nur eine Variante (unregelmäßige Form)
- **Heiliger Born 1x1** – nur eine Variante

### Priorität 6: Hansestädte (für erste Region: Lüneburg)

- **Kontorhaus 3x3** – gerade + gedreht
- **Stadttor 1x4** – gerade + gedreht
- **Hafenkran 2x2** – gerade + gedreht

### Priorität 7: Hexenkulte / Druidenhaine (für erste Region)

- **Steinkreis 3x3** – nur eine Variante (rotationssymmetrisch)
- **Druidenhütte 2x2** – gerade + gedreht
- **Opferaltar 1x1** – nur eine Variante

### Priorität 8: Welfen-Adel / Burgen (Lüneburger Welfenburg)

- **Bergfried 3x3** – gerade + gedreht
- **Ringmauer 1x6** – gerade + gedreht (eventuell mehrere Biegungen als separate Bausteine)
- **Burgkapelle 2x2** – gerade + gedreht

### Priorität 9: Bistümer / Erzbistümer (für spätere Regionen)

- **Kathedrale 4x4** – gerade + gedreht
- **Bischofspalast 3x3** – gerade + gedreht
- **Reliquienschrein 1x1** – nur eine Variante

### Priorität 10: Mecklenburger Wodan-Kult (für spätere Regionen)

- **Hain mit Götterbild 3x3** – nur eine Variante
- **Met-Halle 3x4** – gerade + gedreht
- **Runenstein 1x1** – nur eine Variante

### Priorität 11: Spreewald (für spätere Regionen)

- **Stelzenhaus 2x2** – gerade + gedreht
- **Schilfdickicht 3x3** – nur eine Variante (unregelmäßig)
- **Schlangenkönig-Höhle 2x3** – gerade + gedreht

### Priorität 12: Spezielle Einzelobjekte (verteilt einsetzbar)

- **Galgen 1x1**
- **Brunnen 1x1**
- **Heilige Eiche 1x1**

### Deko-Objekte (Sets pro Fraktion)

Diese werden als Set gebaut und später in den Halbbereichen der Gebäude platziert. Reihenfolge nach Fraktion-Priorität.

#### Bauernhof-Set (neutral, höchste Priorität)
- Mistgabel
- Holzscheit-Stapel
- Hühnerstall
- Wassertrog
- Karren
- Pflug
- Wäscheleine mit Tüchern
- Sense
- Strohballen
- Hund (statisch)
- Schwein im Pferch
- Hackklotz mit Beil

#### Turm/Wachposten-Set (neutral)
- Sandsäcke
- Pechfass
- Wachfeuer in Schale
- Bogenschützen-Köcher
- Schild-Stapel
- Lanzen-Halterung

#### Brücken-Set (neutral)
- Steinpoller
- Geländer-Pfosten
- Kistenstapel
- Fischerkorb
- Zollschranke
- Laternen-Pfahl

#### Hanse-Handels-Set
- Kistenstapel
- Tonnen-Stapel
- Garbenballen
- Waagen
- Tuchballen
- Schreibpult
- Tintenfass
- Aufgewickelte Taue
- Fischfass
- Netze
- Anker

#### Burg-Set
- Banner-Stange mit Welfenwappen
- Trainings-Holzpuppe
- Schmiede-Amboss
- Übungs-Strohziele
- Helm auf Stange
- Pechpfanne
- Glockenstrang

#### Heidekloster-Set
- Heiligen-Statue (Maria)
- Steinkreuz
- Brunnen mit Eimer
- Kräuterbeet
- Bibel-Pult
- Kerzenhalter
- Wäscheleine mit Kutten
- Bienenstöcke
- Kompostgrube
- Friedhofs-Kreuze
- Schreibpult
- Lesepult mit Buch
- Pergamentrollen-Korb

#### Bistum/Kathedrale-Set
- Großes Steinkreuz
- Banner mit Heiligenbild
- Reliquienschrein klein
- Weihwasserbecken
- Kerzenständer hoch
- Grabplatten
- Weihrauchfass
- Heiligenstatuen-Nische
- Kelchgefäß auf Sockel
- Beichtstuhl

#### Hexenkult/Druiden-Set
- Verwitterte Runensteine
- Schädelhaufen
- Tier-Schädel an Pfahl
- Aschehaufen
- Opferschale
- Hängende Kräuter-Bündel
- Mörser
- Tonkrüge
- Knochenfetisch
- Räucherwerk-Bündel
- Mondsichel-Symbol (geritzt)

#### Wodan-Kult-Set
- Holz-Götzen
- Trommeln
- Met-Krüge / Met-Fässer
- Trinkhörner
- Tier-Knochen
- Speerhalter
- Schwert im Stein
- Wolfsschädel an Pfahl
- Eichenkranz
- Hirschgeweih-Trophäe
- Wolfsfell

#### Hügelgrab-Set
- Verwitterte Knochen
- Grabbeigaben (Tongefäße)
- Steinplatten verschoben
- Eingangsstein
- Alte Speerspitzen rostig
- Aschegrube

#### Spreewald/Wasser-Set
- Reusen-Korb
- Fischernetze
- Boot vertäut
- Ruder
- Schilfbündel
- Getrocknete Fische auf Schnur
- Hölzerner Steg
- Halb-versunkene Pfähle
- Treibgut-Holz

#### Leichen-Set (neu, für Leichen-Qualität)
- Leiche intakt (Basis-Pose, liegend)
- Leiche zerschmettert (Variante mit Verformung)
- Leiche zerrissen (Teile verstreut)
- Leiche verkohlt (dunkles Material, Glut-Partikel)
- Leiche verdorben (grünliche Verfärbung)
- Seelen-Funke (schwebende Partikel über Leiche, für Seelenschaden)

### Schätzung Gesamt-Asset-Menge

- **Hex-Tiles:** ~7 Varianten (+ 1 Einheiten-Sockel)
- **Spielfiguren:** ~10 Modelle (erstmal Platzhalter, später detaillierter)
- **Gebäude (mit beiden Orientierungen):** ~35 einzelne Modelle
- **Deko-Objekte:** ~80 Einzelteile
- **Leichen-Varianten:** 5 + 1 Partikeleffekt

**Gesamt für vollständige erste Region (Heide):** ca. 65-75 Modelle. Davon sind viele klein und einfach (Deko-Objekte), nur ~15 sind aufwändigere Hauptassets (Gebäude).

**Tipp:** Erstmal mit grauen Würfel-Platzhaltern bauen, alles funktional zum Laufen bringen, dann iterativ durch Blender-Modelle ersetzen. **Ausnahme Einheiten:** Hier nie graue Würfel, sondern von Anfang an lesbare Platzhalter (siehe Einheiten-Visualisierung) – sonst lässt sich die Taktik im Prototyp nicht beurteilen.

---

## Hintergrund / Lore

**Motivation: Rache an den Hexen vom Brocken** (Kevin, 24.12.2026; ersetzt „pure Bosheit ohne Vorgeschichte“).

- **Der Fürst der Heide:** Vor rund 3000 Jahren, in der Bronzezeit, war der Lich ein lebender Fürst. Weil er nicht sterben wollte, trank er das Leben aus dem Land, erst das der Felder, dann das der Menschen.
- **Die Sieben vom Brocken:** Die Krieger der Heide scheiterten an ihm. Erst sieben Hexen vom Brocken bannten ihn, mit Feuer, Salz und einem Lied; die letzten Krieger hielten ihn nieder. Die Hexen trugen den Bann, aber nicht allein.
- **Ihr Fehler:** Töten konnten sie ihn nicht. Sie nahmen ihm den Namen, schlossen seine Seele in ein Gefäß und begruben ihn lebend am Wilseder Berg. Das Gefäß war als Kerker gedacht und wurde sein **Phylakterium**: Die Hexen haben den Lich selbst erschaffen.
- **Das Erwachen:** Der Bann hing an der Ley-Ader zwischen Brocken und Heide. Als die Lüneburger 1371 den Kalkberg aufgruben, zerriss er.
- **Vergessen und Erinnern:** Beim Erwachen kennt der Lich weder Namen noch Schuldige, nur ein Feuer auf einem Berg im Süden. Drei Erinnerungen (nach 4, 10 und 18 eroberten Orten, spätestens vor dem Endkampf) enthüllen den Grund.
- **Das Ende:** Mit der Rache endet auch, was ihn aufrecht hielt. Er kehrt ins Hügelgrab zurück und schläft. Auf dem Brocken hat ein Mädchen überlebt und bläst in die letzte Glut: Brennt dort wieder ein Feuer, weckt es seinen Hass, das New Game+ beginnt.
- **Er bleibt der Böse:** Der Bann war verdient. Rache ist seine Sicht, keine Entschuldigung.
- **Weiterer Gegner:** Die Kirche / christliche Ordnung als zivilisatorische Gegenkraft. Sie kennt den Lich nicht, sie steht nur im Weg

### Das Lied der Sieben (Etappen 1 und 2 eingebaut am 24.12.2026)

**Eingebaut:** Punkte 1–4 (Werte `song` und `trueName` in `data/world_data.js`, Regeln `Song` und `TrueName` in `index.html`, Test `tools/test/song.js`). **Offen:** Punkt 5 (New Game+).

Kevin findet alle fünf Erweiterungen gut (24.12.2026). Sie greifen ineinander: Das **Lied** ist die Regel im Endkampf, die **Erbinnen** bestimmen seine Stärke, die **Heidekönigin** verrät, wo sie sind, der **Name** ist das Gegenmittel, das **Mädchen** trägt alles ins New Game+.

**1. Sieben Erbinnen.** Die Hexenkönigin am Brocken ist die siebte. Sechs weitere stehen von Anfang an als Anführerin (eine neue Einheit `erbin`, eigener Name je Ort) in der Besatzung, jede kennt eine Strophe:

| Ort | Strophe |
|-|-|
| Teufelsmoor | Wasser |
| Arendsee | Salz |
| Hameln | Atem |
| Teufelsmauer | Stein |
| Hexentanzplatz | Feuer |
| Schierke | Kräuter |
| Brocken (Hexenkönigin) | Name |

Anführer kehren nach einer Rückeroberung nicht zurück, eine besiegte Erbin bleibt also besiegt. Der direkte Weg zum Brocken bleibt möglich, ist aber schwer. Anzeige: „4 von 7 Strophen leben“ in der Ortsinfo des Brockens, ♪ am Ortsnamen jeder lebenden Erbin. Namen: Geske (Teufelsmoor), Alheid (Arendsee), Ilsabe (Hameln), Runhild (Teufelsmauer), Mechthild (Hexentanzplatz), Oda (Schierke). Der Tod einer Erbin erhöht die Bedrohung nicht, sie leben verborgen.

**2. Das Lied im Endkampf.** Nur am Brocken. Ein Zähler steigt am Ende jeder Runde um 1, höchstens bis zur Zahl der lebenden Strophen (1–7).

- Je Stufe: Lich −5 % Schaden, alle Untoten −2 % Schaden.
- Bei Stufe 7: **Bann**. Der Lich verliert seinen nächsten Zug, danach fällt der Zähler auf 3.
- Unterbrechen: Trifft man in einer Runde die Hexenkönigin oder löscht einen Hexen-Stapel aus, steigt der Zähler nicht und sinkt um 1.
- Das Lied beginnt erst, wenn die Hexenkönigin alarmiert ist, und endet, wenn sie fällt.
- Sind alle sechs Erbinnen besiegt, bleibt das Lied bei Stufe 1; der Bann ist nur möglich, wenn noch alle leben.

**3. Die Heidekönigin als Zeugin.** Fällt sie (Oldendorfer Totenstatt), spielt eine Szene: Sie bewachte sein Grab. Folge: Die nächste offene Erinnerung kommt sofort, alle Orte der Erbinnen werden auf der Karte aufgedeckt, dazu das erste Namensbruchstück. Wer sie nicht besiegt, findet die Erbinnen durch Erkunden.

**4. Der Name.** Fünf Bruchstücke: Oldendorfer Totenstatt, Pestruper Gräberfeld, Sieben Steinhäuser, Kloster Ebstorf (Weltkarte), Merseburg (Zaubersprüche). Sie liegen zusätzlich zur bisherigen Beute dort, Anzeige im Inventar. Mit allen fünf:

- Fähigkeit **„Der wahre Name“** (einmal je Kampf): alle Gegner 2 Züge verflucht; am Brocken fällt das Lied auf 0.
- **Zweites Ende zur Wahl:** Wer wieder einen Namen hat, hat auch wieder einen Tod. *Den Namen aussprechen:* Der Fürst der Heide stirbt endlich wirklich. *Schweigen:* Er schläft wie bisher, New Game+.

Der Name lautet **Harambringari**, „der das Heer heimbringt“ (erfunden, altgermanisch klingend). Die Menschen haben daraus „Harmbringer“ gemacht.

| Ort | Silbe | Wo |
|-|-|-|
| Oldendorfer Totenstatt | Ha | geritzt in den Deckstein |
| Pestruper Gräberfeld | ram | geschworen auf einen Armring |
| Sieben Steinhäuser | brin | geflüstert von den Gräbern |
| Kloster Ebstorf | ga | ausgekratzt auf der Karte |
| Merseburg | ri | im dritten Zauberspruch |

Die Reihenfolge ist frei. Jedes Bruchstück zeigt den nächstgelegenen offenen Ort auf der Karte (❖). Ein Ort zählt, sobald er einmal erobert war. Nach dem Ende lässt sich die Wahl zurücknehmen („Anders entscheiden“), um beide Enden zu sehen. Ohne vollständigen Namen kommt immer der Schlaf, das Endfenster nennt dann die Zahl der gefundenen Bruchstücke. Fähigkeit: 4 Energie, nur der Lich.

**5. Das Mädchen im New Game+.** Gebaut wird es erst mit dem New Game+, gespeichert schon jetzt (`c.ending`, besiegte Erbinnen). 1471 ist ihre Enkelin Hexenkönigin; für jede verschonte Erbin beginnt das Lied eine Stufe höher. 1571 werden die Hexen verfolgt: Bündnis gegen die Hexenjäger (Hexen kämpfen mit, das Ende ändert sich) oder Rache an ihnen.

**Reihenfolge:** Etappe 1 = Erbinnen, Lied, Heidekönigin (gehören zusammen, danach Balance am Brocken mit `tools/test/` messen). Etappe 2 = Name und zweites Ende. Etappe 3 = mit dem New Game+.

**Aufwand an Inhalten:** 1 neue Einheit (Figur, Porträt), 6 kurze Szenen für die Erbinnen, 1 für die Heidekönigin, 5 für die Bruchstücke, 1 fürs zweite Ende. Alle Zahlen sind geschätzt.

**Messung (24.12.2026, Automatik spielt beide Seiten, Armee 1,3× so stark wie die Besatzung, 30 Kämpfe je Stufe):** 1 Strophe 9 Siege, im Mittel 9 % der Armee übrig; 7 Strophen 6 Siege, 2 % übrig, der Bann traf etwa einmal je Kampf. Die Streuung ist groß. Die Automatik unterbricht das Lied nicht gezielt, ein Mensch kann es.

**Technik (Entwurf):** `erbin` in `tools/gen_data.py` und `build_units.py`; `heirs` und `nameFragments` in `world_data.js`; neues Objekt `Song` in `index.html` (Zähler in `b.song`, Rundenende neben `Abilities.roundEnd`, Schaden in `Abilities.damageMul`); Szenen über `Story` (`on: "heir"`, `on: "fragment"`). Alte Spielstände: schon eroberte Orte zählen als besiegte Erbin bzw. gefundenes Bruchstück.

## Einheiten-Rang-System

Abgestimmt mit `UnitRank` (siehe Datenstruktur):

| Rang | Beispiele | Bedeutung |
|-|-|-|
| `CannonFodder` | Skelette, Ghule, Zombies | Mass-produzierbar, Verlust tut nicht weh |
| `Warrior` | Geist, Todesritter-Krieger | Selten, teurer, wertvoller |
| `Machine` | Balliste, Katapult | Belagerung, nicht organisch |
| `Commander` | Todesritter-Anführer, Nekromant, Geisterfürst | Erweitert Kommando-Limit, generisch produzierbar |
| `Unique` | Ahnen aus Gräbern (Brunhild, Theobald der Stumme) | Benannt, unersetzbar, kehren evtl. zurück |

---

## Einheiten-Datenstruktur

### Enums

*(Pseudo-Code.)*

**UnitRank:**
```
enum UnitRank { CannonFodder, Warrior, Machine, Commander, Unique }
```
Machine = Belagerungswaffen, nicht organisch – kein Gift, keine Seele.
Commander = generischer Anführer (erweitert Kommando-Limit). Unique = benannter Ahne.

**UnitRole** (neu – steuert Silhouette, Rollen-Icon und KI-Grundverhalten):
```
enum UnitRole { Melee, Tank, Ranged, Caster, Support, Siege, Scout, Commander }
```
Rolle ist **unabhängig vom Rang**: Ein Ghul ist `CannonFodder` + `Melee`, eine Hexe `Warrior` + `Caster`.

**PowerType** (Angriffs-/Kraftarten, inkl. Heal):
```
enum PowerType { Pierce, Blunt, Rend, Siege, Fire, Poison, Arcane, Soul, Holy, Chaos, Heal }
```
*(Ein früher separater DamageType wurde gestrichen – war redundant zu PowerType.)*
*`Rend` (neu) = Zerfleischen durch Biss/Klaue. Schließt die Lücke zur Leichen-Tabelle.*

**DefenseType:**
```
enum DefenseType {
    Unarmored,
    Light,      // Leder, einfache Kleidung
    Medium,     // Kettenhemd
    Heavy,      // Platte
    Fortified,  // Gebäude, Mauern, Maschinen
    Divine      // göttliche Wesen, Pantheon-Mitglieder
}
```

### Power-Defense-Matrix

Prozentwert = wie viel des Schadens tatsächlich ankommt.

| Angriff \ Rüstung | Unarmored | Light | Medium | Heavy | Fortified | Divine |
|-|-|-|-|-|-|-|
| Pierce | 100% | 100% | 100% | 75% | 50% | 50% |
| Blunt | 100% | 100% | 75% | 100% | 75% | 50% |
| Rend | 125% | 100% | 75% | 50% | 25% | 50% |
| Siege | 100% | 75% | 75% | 100% | 150% | 50% |
| Fire | 100% | 125% | 100% | 75% | 50% | 75% |
| Poison | 100% | 100% | 100% | 75% | 0% | 50% |
| Arcane | 100% | 100% | 100% | 100% | 75% | 75% |
| Soul | 150% | 125% | 100% | 75% | 25% | 50% |
| Holy | 150% | 125% | 100% | 75% | 50% | 100% |
| Chaos | 100% | 100% | 100% | 100% | 100% | 100% |

- **über 100%** = Schwäche
- **unter 100%** = Resistenz
- **0%** = Immunität
- **Chaos** = immer 100%, universell aber nie optimal
- **Rend** = stark gegen Ungerüstete, fällt gegen Rüstung schnell ab (Zähne gegen Platte)
- **Soul gegen Fortified 25 %** = Maschinen und Mauern haben keine Seele, aber ihre Bedienmannschaft (vorher 0 %, Geister waren gegen Ballisten nutzlos)

### Basis-Klasse S_UnitData

**Identität:**
- `UnitName` – String
- `Rank` – E_UnitRank
- `Role` – E_UnitRole *(neu)*
- `Faction` – E_Faction *(neu – bisher nur implizit)*
- `DescriptionText` – String
- *Visuals: Zeile mit gleichem Row-Name in `DT_UnitVisuals` – kein Referenzfeld nötig (siehe Einheiten-Visualisierung)*

**Kampf-Stats:**
- `HP` – Integer
- `MaxEnergy` – Integer *(neu – wurde zur Laufzeit schon gelesen)*
- `Initiative` – Integer (1–10)
- `MoveRange` – Integer
- `AttackDamage` – Integer
- `AttackRange` – Integer (1 = Nahkampf, >1 = Fernkampf)
- `PowerType` – E_PowerType
- `AttacksPerTurn` – Integer
- `CanCounter` – Boolean

**Schutz:**
- `DefenseType` – E_DefenseType
- `MagicResist` – Integer (0–10). Reduziert **magischen** Schaden (Arcane, Soul, Holy, Chaos) um 5 % pro Punkt, max. 50 %
- `SoulShield` – Integer. Schild-Pool, der **jeden** Schaden zuerst absorbiert; regeneriert nicht im Kampf

**Sinne (was die Einheit wahrnimmt):**
- `SightRange` – Integer (Hex-Felder)
- `HearRadius` – Integer
- `SmellRadius` – Integer

**Signatur (was die Einheit abgibt – für Stealth):** *(neu)*
- `NoiseLevel` – Integer (0–4, Geräusch bei Bewegung)
- `ScentLevel` – Integer (0–4, untoter Gestank / Lebensgeruch)

**Eigenschaften:**
- `Size` – Integer (1–4)
- `IsSpectral` – Boolean
- `IsFlying` – Boolean
- `CommandPoints` – Integer (negativ = kostet Punkte, positiv = gibt Punkte frei, netto)
- `Abilities` – Array<Name> (Row-Names aus `DT_Abilities`) *(neu)*

**Produktion:**
- `CorpsesCost` – Integer
- `BonesCost` – Integer
- `SoulsCost` – Integer

*Visuals & Animationen liegen nicht mehr hier, sondern in `S_UnitVisual` (siehe nächstes Kapitel). Grund: Balancing-Tabelle bleibt frei von Asset-Referenzen; Visuals können ohne Neustart der Werte getauscht werden.*

### Beispiel-Einheiten

#### Ghul
| Stat | Wert |
|-|-|
| Rank | CannonFodder |
| Role | Melee |
| Faction | Undead |
| HP | 18 |
| Initiative | 5 |
| MoveRange | 3 |
| AttackDamage | 6 |
| AttackRange | 1 |
| PowerType | Rend |
| AttacksPerTurn | 1 |
| CanCounter | true |
| DefenseType | Unarmored |
| MagicResist | 1 |
| SoulShield | 0 |
| SightRange | 3 |
| HearRadius | 2 |
| SmellRadius | 4 |
| NoiseLevel | 2 |
| ScentLevel | 4 |
| Size | 2 |
| IsSpectral | false |
| IsFlying | false |
| CommandPoints | -2 |
| CorpsesCost | 1 |

#### Geist
| Stat | Wert |
|-|-|
| Rank | Warrior |
| Role | Scout |
| Faction | Undead |
| HP | 10 |
| Initiative | 8 |
| MoveRange | 5 |
| AttackDamage | 8 |
| AttackRange | 1 |
| PowerType | Soul |
| AttacksPerTurn | 1 |
| CanCounter | false |
| DefenseType | Unarmored |
| MagicResist | 4 |
| SoulShield | 6 |
| SightRange | 5 |
| HearRadius | 4 |
| SmellRadius | 0 |
| NoiseLevel | 0 |
| ScentLevel | 0 |
| Size | 1 |
| IsSpectral | true |
| IsFlying | true |
| CommandPoints | -3 |
| SoulsCost | 2 |

#### Balliste
| Stat | Wert |
|-|-|
| Rank | Machine |
| Role | Siege |
| Faction | Undead |
| HP | 25 |
| Initiative | 2 |
| MoveRange | 1 |
| AttackDamage | 20 |
| AttackRange | 6 |
| PowerType | Siege |
| AttacksPerTurn | 1 |
| CanCounter | false |
| DefenseType | Fortified |
| MagicResist | 0 |
| SoulShield | 0 |
| SightRange | 6 |
| HearRadius | 3 |
| SmellRadius | 1 |
| NoiseLevel | 4 |
| ScentLevel | 1 |
| Size | 3 |
| IsSpectral | false |
| IsFlying | false |
| CommandPoints | -5 |
| CorpsesCost | 3 |
| BonesCost | 5 |

### Gesamtübersicht aller Einheiten

*Erster Balancing-Vorschlag. Quelle der Wahrheit ist `design/data/DT_Units.csv`; diese Tabelle ist daraus generiert. Kosten: L = Leichen, K = Knochen, S = Seelen. Sinne = Sicht/Gehör/Geruch, Signatur = Geräusch/Geruch.*

<!--GEN:UNITS:BEGIN-->
| Einheit | Fraktion | Rang / Rolle | Size | HP | En | Ini | Bew | Schaden | Reichw. | Typ | Rüstung | MR / SS | Sinne | Signatur | Spektral/Flug | KP | Kosten |
|-|-|-|-|-|-|-|-|-|-|-|-|-|-|-|-|-|-|
| Lich | Undead | Unique / Commander | 2 | 60 | 10 | 6 | 3 | 12 | 3 | Soul | Unarmored | 8 / 20 | 5/4/2 | 1/3 | – | +0 | – |
| Skelett | Undead | CannonFodder / Melee | 1 | 10 | 0 | 5 | 3 | 5 | 1 | Pierce | Light | 0 / 0 | 3/2/0 | 2/1 | – | -5 | 2K |
| Zombie | Undead | CannonFodder / Melee | 2 | 20 | 0 | 3 | 2 | 6 | 1 | Blunt | Unarmored | 0 / 0 | 2/2/3 | 2/4 | – | -6 | 1L |
| Ghul | Undead | CannonFodder / Melee | 2 | 18 | 0 | 5 | 3 | 6 | 1 | Rend | Unarmored | 1 / 0 | 3/2/4 | 2/4 | – | -8 | 1L |
| Todesritter | Undead | Warrior / Tank | 2 | 35 | 3 | 4 | 3 | 10 | 1 | Pierce | Heavy | 3 / 3 | 3/3/1 | 3/2 | – | -26 | 1L 3K 1S |
| Geist | Undead | Warrior / Scout | 1 | 10 | 0 | 8 | 5 | 8 | 1 | Soul | Unarmored | 4 / 6 | 5/4/0 | 0/0 | Spektral/Flug | -15 | 2S |
| Balliste | Undead | Machine / Siege | 3 | 25 | 0 | 5 | 1 | 20 | 6 | Siege | Fortified | 0 / 0 | 6/3/1 | 4/1 | – | -35 | 3L 5K |
| Nekromant | Undead | Commander / Caster | 2 | 18 | 8 | 5 | 3 | 6 | 4 | Soul | Light | 5 / 4 | 4/3/2 | 1/2 | – | +20 | 2L 2S |
| Fleischriese | Undead | Warrior / Tank | 4 | 70 | 3 | 3 | 3 | 14 | 1 | Blunt | Medium | 1 / 0 | 3/2/2 | 4/4 | – | -30 | 15L |
| Knochendrache | Undead | Warrior / Tank | 4 | 120 | 4 | 5 | 6 | 18 | 2 | Soul | Heavy | 4 / 4 | 6/4/3 | 4/2 | Flug | -80 | 30K 6S |
| Nachzehrer | Undead | Warrior / Scout | 1 | 12 | 0 | 6 | 4 | 7 | 1 | Rend | Unarmored | 1 / 0 | 4/3/2 | 1/1 | – | -10 | 2L |
| Gruftwächter | Undead | Warrior / Tank | 2 | 30 | 0 | 3 | 2 | 7 | 1 | Blunt | Heavy | 2 / 2 | 3/2/1 | 3/2 | – | -15 | 1L 4K |
| Knochentrommler | Undead | Warrior / Support | 1 | 12 | 0 | 5 | 3 | 3 | 1 | Blunt | Light | 0 / 0 | 3/2/0 | 4/1 | – | -10 | 3K |
| Knochenhexer | Undead | Warrior / Caster | 2 | 14 | 8 | 5 | 3 | 6 | 4 | Soul | Light | 3 / 2 | 4/3/0 | 1/1 | – | -12 | 1L 3K |
| Knochenreiter | Undead | Warrior / Scout | 3 | 20 | 0 | 6 | 6 | 7 | 1 | Pierce | Medium | 1 / 0 | 4/3/0 | 3/1 | – | -15 | 1L 5K |
| Seuchenvogt | Undead | Commander / Commander | 2 | 22 | 4 | 4 | 3 | 7 | 1 | Poison | Light | 3 / 4 | 4/3/2 | 2/3 | – | +25 | 4L 1S |
| Nachtvogt | Undead | Commander / Scout | 2 | 20 | 4 | 7 | 4 | 8 | 1 | Rend | Light | 3 / 4 | 5/4/2 | 0/1 | – | +20 | 2L 2S |
| Gruftfürst | Undead | Commander / Tank | 3 | 40 | 4 | 3 | 2 | 10 | 1 | Blunt | Heavy | 4 / 8 | 4/3/1 | 3/2 | – | +30 | 3L 5K 3S |
| Ophan | Clergy | Warrior / Tank | 3 | 40 | 3 | 4 | 4 | 10 | 1 | Holy | Divine | 6 / 6 | 6/4/2 | 2/0 | Flug | +0 | – |
| Cherub | Clergy | Warrior / Caster | 3 | 45 | 4 | 5 | 4 | 12 | 2 | Holy | Divine | 6 / 8 | 8/6/4 | 2/0 | Flug | +0 | – |
| Seraph | Clergy | Warrior / Caster | 4 | 55 | 6 | 7 | 5 | 14 | 3 | Holy | Divine | 7 / 10 | 8/6/4 | 2/0 | Flug | +0 | – |
| Bronzezeitlicher Reiterfürst | Undead | Unique / Commander | 3 | 45 | 6 | 7 | 6 | 12 | 1 | Pierce | Medium | 3 / 4 | 6/4/3 | 3/2 | – | +30 | – |
| Hünenkönig | Undead | Unique / Commander | 3 | 60 | 5 | 5 | 5 | 14 | 1 | Blunt | Heavy | 4 / 4 | 4/3/2 | 4/2 | – | +30 | – |
| Widukinds Schatten | Undead | Unique / Commander | 2 | 50 | 6 | 6 | 4 | 12 | 1 | Pierce | Medium | 4 / 6 | 5/4/3 | 2/2 | – | +40 | – |
| Ratsherr von Rungholt | Undead | Unique / Commander | 2 | 35 | 8 | 5 | 3 | 9 | 3 | Soul | Light | 6 / 6 | 5/4/3 | 1/3 | – | +30 | – |
| Bauer | Hanse | CannonFodder / Melee | 2 | 10 | 0 | 4 | 3 | 4 | 1 | Pierce | Unarmored | 0 / 0 | 4/3/2 | 2/2 | – | +0 | – |
| Lüneburger Armbrustschütze | Hanse | CannonFodder / Ranged | 2 | 15 | 0 | 4 | 3 | 9 | 5 | Pierce | Medium | 1 / 0 | 6/3/2 | 2/2 | – | +0 | – |
| Kleriker | Clergy | Warrior / Support | 2 | 14 | 4 | 5 | 3 | 4 | 2 | Holy | Light | 4 / 6 | 4/3/2 | 1/1 | – | +0 | – |
| Heideschwester | Clergy | Warrior / Support | 2 | 14 | 4 | 5 | 3 | 4 | 2 | Holy | Light | 4 / 6 | 4/3/2 | 1/1 | – | +0 | – |
| Hexe | Witches | Warrior / Caster | 2 | 14 | 6 | 5 | 3 | 7 | 4 | Arcane | Light | 5 / 2 | 4/3/3 | 1/2 | – | +0 | – |
| Druide | Witches | Warrior / Support | 2 | 16 | 5 | 4 | 3 | 5 | 3 | Arcane | Light | 5 / 3 | 4/3/3 | 1/2 | – | +0 | – |
| Hügelgrab-Druidin | Witches | Warrior / Caster | 2 | 16 | 5 | 6 | 3 | 7 | 4 | Arcane | Light | 5 / 3 | 4/3/4 | 1/2 | – | +0 | – |
| Moorgeist | HeathSpirits | Warrior / Tank | 3 | 30 | 2 | 3 | 2 | 8 | 1 | Blunt | Unarmored | 3 / 2 | 3/4/2 | 2/3 | – | +0 | – |
| Irrlicht | HeathSpirits | CannonFodder / Scout | 1 | 6 | 0 | 9 | 5 | 3 | 1 | Arcane | Unarmored | 6 / 4 | 6/3/0 | 0/0 | Spektral/Flug | +0 | – |
| Schwarzer Hund | HeathSpirits | CannonFodder / Scout | 2 | 8 | 0 | 7 | 5 | 4 | 1 | Rend | Unarmored | 3 / 2 | 4/4/6 | 1/1 | Spektral | +0 | – |
| Der Wode | HeathSpirits | Unique / Melee | 3 | 55 | 8 | 8 | 6 | 12 | 1 | Pierce | Divine | 5 / 6 | 6/5/5 | 4/2 | – | +0 | – |
| Hügelgrab-Zwergenkönig | HeathSpirits | Unique / Tank | 2 | 50 | 6 | 3 | 2 | 11 | 1 | Blunt | Divine | 6 / 4 | 4/6/4 | 2/1 | – | +0 | – |
| Die Heidekönigin | Witches | Unique / Caster | 3 | 60 | 10 | 6 | 2 | 10 | 4 | Arcane | Divine | 8 / 10 | 6/5/5 | 1/2 | – | +0 | – |
| Moorleiche | Undead | Warrior / Tank | 3 | 28 | 2 | 3 | 2 | 8 | 1 | Blunt | Unarmored | 2 / 0 | 3/3/2 | 2/4 | – | -11 | 3L |
| Totenlicht | Undead | CannonFodder / Scout | 1 | 6 | 0 | 9 | 5 | 3 | 1 | Arcane | Unarmored | 6 / 2 | 6/3/0 | 0/0 | Spektral/Flug | -9 | 1S |
| Gefallene Schwester | Undead | Warrior / Support | 2 | 14 | 4 | 5 | 3 | 4 | 2 | Soul | Light | 4 / 2 | 4/3/2 | 1/2 | – | -10 | 1L 1S |
| Grabdruidin | Undead | Warrior / Caster | 2 | 14 | 5 | 6 | 3 | 7 | 4 | Arcane | Light | 5 / 2 | 4/3/4 | 1/3 | – | -10 | 1L 1K 1S |
| Wasserleiche | Undead | Warrior / Tank | 2 | 26 | 3 | 3 | 3 | 8 | 1 | Blunt | Unarmored | 3 / 2 | 3/2/4 | 2/4 | – | -12 | 2L 1S |
| Knochenschütze | Undead | CannonFodder / Ranged | 2 | 10 | 0 | 4 | 3 | 8 | 5 | Pierce | Light | 0 / 0 | 5/2/0 | 2/1 | – | -10 | 3K |
| Totenjäger | Undead | Warrior / Scout | 3 | 22 | 3 | 7 | 6 | 9 | 1 | Pierce | Light | 2 / 0 | 5/4/3 | 3/3 | – | -20 | 3L 2K 1S |
| Skelett-Bogenschütze | Undead | CannonFodder / Ranged | 1 | 9 | 0 | 4 | 3 | 4 | 4 | Pierce | Light | 0 / 0 | 5/2/1 | 1/1 | – | -7 | 3K |
| Leichenhund | Undead | CannonFodder / Scout | 1 | 10 | 0 | 7 | 5 | 4 | 1 | Rend | Unarmored | 0 / 0 | 4/4/6 | 1/3 | – | -5 | 1L |
| Knochenschleuderer | Undead | Warrior / Ranged | 1 | 10 | 0 | 4 | 3 | 6 | 4 | Blunt | Light | 0 / 0 | 5/2/1 | 1/1 | – | -9 | 3K |
| Stadtwache | Hanse | Warrior / Melee | 2 | 18 | 0 | 5 | 3 | 6 | 1 | Pierce | Medium | 0 / 0 | 5/3/2 | 2/2 | – | +0 | – |
| Ritter | Guelphs | Warrior / Tank | 2 | 30 | 0 | 6 | 4 | 9 | 1 | Pierce | Heavy | 1 / 1 | 5/2/2 | 3/2 | – | +0 | – |
| Stadtballiste | Hanse | Machine / Siege | 3 | 25 | 0 | 5 | 1 | 20 | 6 | Siege | Fortified | 0 / 0 | 6/3/1 | 4/1 | – | +0 | – |
| Mönch | Clergy | Warrior / Caster | 1 | 12 | 0 | 5 | 3 | 6 | 3 | Holy | Unarmored | 3 / 3 | 5/4/3 | 1/1 | – | +0 | – |
| Priester | Clergy | Warrior / Support | 1 | 16 | 0 | 4 | 3 | 6 | 3 | Heal | Unarmored | 4 / 4 | 5/4/3 | 1/1 | – | +0 | – |
| Rattenfänger | Witches | Unique / Caster | 2 | 35 | 0 | 8 | 4 | 9 | 4 | Arcane | Light | 5 / 3 | 7/7/3 | 2/1 | – | +0 | – |
| Erbin der Sieben | Witches | Unique / Caster | 2 | 30 | 6 | 6 | 3 | 8 | 4 | Arcane | Light | 5 / 3 | 6/6/4 | 2/2 | – | +0 | – |
| Hexenkönigin vom Brocken | Witches | Unique / Caster | 3 | 90 | 0 | 8 | 4 | 14 | 4 | Chaos | Divine | 6 / 6 | 8/8/8 | 2/2 | Flug | +0 | – |
| Sachsenkrieger | WodanCult | Warrior / Melee | 2 | 20 | 0 | 5 | 3 | 7 | 1 | Pierce | Medium | 2 / 0 | 5/3/2 | 2/2 | – | +0 | – |
| Wodansrabe | WodanCult | CannonFodder / Scout | 1 | 6 | 0 | 9 | 6 | 3 | 1 | Rend | Unarmored | 3 / 2 | 7/4/2 | 1/1 | Flug | +0 | – |
| Wilder Jäger | WodanCult | Warrior / Scout | 3 | 26 | 4 | 7 | 6 | 9 | 1 | Pierce | Light | 3 / 2 | 6/5/4 | 3/2 | Spektral | +0 | – |
| Hackelberg | WodanCult | Unique / Melee | 3 | 60 | 8 | 7 | 6 | 13 | 1 | Pierce | Divine | 5 / 6 | 7/6/5 | 4/2 | – | +0 | – |
| Lutki | Spreewald | CannonFodder / Melee | 1 | 7 | 0 | 7 | 3 | 3 | 1 | Blunt | Unarmored | 3 / 0 | 4/4/3 | 1/1 | – | +0 | – |
| Wassermann | Spreewald | Warrior / Tank | 2 | 32 | 4 | 4 | 3 | 8 | 1 | Blunt | Unarmored | 3 / 2 | 4/4/3 | 2/2 | – | +0 | – |
| Rusalka | Spreewald | Warrior / Caster | 2 | 14 | 5 | 6 | 3 | 7 | 3 | Arcane | Light | 5 / 3 | 5/4/2 | 0/1 | Spektral | +0 | – |
| Mittagsfrau | Spreewald | Warrior / Melee | 2 | 22 | 4 | 6 | 4 | 11 | 1 | Rend | Unarmored | 4 / 2 | 5/4/3 | 1/1 | Spektral | +0 | – |
| Schlangenkönig | Spreewald | Unique / Caster | 3 | 65 | 8 | 6 | 3 | 12 | 3 | Poison | Divine | 6 / 6 | 6/5/6 | 2/2 | – | +0 | – |
| Ertrunkener | Wattenmeer | CannonFodder / Melee | 2 | 16 | 0 | 3 | 2 | 6 | 1 | Blunt | Unarmored | 1 / 0 | 3/2/3 | 2/3 | – | +0 | – |
| Wattjungfrau | Wattenmeer | Warrior / Caster | 2 | 14 | 4 | 6 | 3 | 6 | 3 | Arcane | Light | 5 / 3 | 6/4/2 | 0/1 | Spektral | +0 | – |
| Klabautermann | Wattenmeer | Warrior / Support | 1 | 12 | 4 | 7 | 3 | 6 | 1 | Blunt | Light | 4 / 2 | 5/5/3 | 2/1 | – | +0 | – |
| Blanker Hans | Wattenmeer | Unique / Caster | 4 | 80 | 10 | 5 | 4 | 14 | 3 | Blunt | Divine | 6 / 8 | 7/6/4 | 4/1 | – | +0 | – |
| Knochenbüchser | Undead | Warrior / Ranged | 1 | 12 | 0 | 4 | 3 | 16 | 5 | Shot | Light | 0 / 0 | 4/2/0 | 3/1 | – | -15 | 5K |
| Toter Spießknecht | Undead | CannonFodder / Melee | 1 | 18 | 0 | 4 | 3 | 7 | 1 | Pierce | Medium | 0 / 0 | 3/2/1 | 2/2 | – | -10 | 1L 1K |
| Leichenmörser | Undead | Machine / Siege | 3 | 34 | 0 | 3 | 1 | 30 | 7 | Siege | Fortified | 0 / 0 | 5/2/1 | 5/4 | – | -35 | 6L 6K 2S |
| Der Kopflose vom Grasbrook | Undead | Unique / Commander | 2 | 55 | 6 | 6 | 4 | 14 | 1 | Rend | Medium | 3 / 4 | 4/4/2 | 3/2 | – | +30 | – |
| Büchsenschütze | Hanse | Warrior / Ranged | 1 | 14 | 0 | 4 | 3 | 13 | 5 | Shot | Light | 0 / 0 | 4/2/1 | 3/1 | – | +0 | – |
| Spießknecht | Hanse | Warrior / Melee | 1 | 20 | 0 | 4 | 3 | 8 | 1 | Pierce | Medium | 0 / 0 | 4/2/1 | 2/2 | – | +0 | – |
| Feldschlange | Hanse | Machine / Siege | 3 | 28 | 0 | 4 | 1 | 32 | 8 | Shot | Fortified | 0 / 0 | 6/2/1 | 5/1 | – | +0 | – |
| Grabbruder | Clergy | Warrior / Melee | 1 | 22 | 4 | 5 | 4 | 8 | 1 | Holy | Medium | 4 / 3 | 5/3/4 | 2/1 | – | +0 | – |
| Grabritter | Clergy | Warrior / Tank | 3 | 36 | 0 | 6 | 6 | 12 | 1 | Holy | Heavy | 4 / 4 | 5/3/3 | 3/2 | – | +0 | – |
| Großmeister vom Grabe | Clergy | Unique / Commander | 2 | 85 | 8 | 6 | 4 | 17 | 1 | Holy | Heavy | 5 / 10 | 6/4/5 | 2/1 | – | +0 | – |
| Aschenhexe | Undead | Warrior / Caster | 1 | 16 | 5 | 5 | 3 | 9 | 4 | Fire | Light | 3 / 5 | 4/3/2 | 1/3 | – | -20 | 2L 3S |
| Galgenmann | Undead | Warrior / Melee | 1 | 18 | 0 | 7 | 5 | 8 | 1 | Rend | Unarmored | 0 / 0 | 5/3/1 | 0/2 | – | -15 | 3L |
| Musketier | Hanse | Warrior / Ranged | 1 | 17 | 0 | 4 | 3 | 16 | 6 | Shot | Medium | 0 / 0 | 5/2/1 | 3/1 | – | +0 | – |
| Hexenjäger | Clergy | Warrior / Melee | 1 | 26 | 4 | 6 | 4 | 10 | 1 | Fire | Medium | 4 / 3 | 6/4/4 | 1/1 | – | +0 | – |
| Prädikant | Clergy | Warrior / Support | 1 | 20 | 6 | 4 | 3 | 5 | 3 | Holy | Unarmored | 4 / 3 | 4/4/2 | 3/2 | – | +0 | – |
| Der Hexenrichter | Clergy | Unique / Commander | 2 | 95 | 9 | 6 | 4 | 16 | 1 | Fire | Heavy | 6 / 12 | 6/4/5 | 2/1 | – | +0 | – |
| Marodeur | Undead | Warrior / Melee | 1 | 21 | 0 | 6 | 5 | 9 | 1 | Rend | Light | 0 / 0 | 4/3/1 | 2/2 | – | -15 | 3L |
| Mineur | Undead | Warrior / Siege | 1 | 30 | 0 | 3 | 3 | 15 | 1 | Siege | Medium | 0 / 0 | 3/3/1 | 3/2 | – | -25 | 3L 2K 1S |
| Grenadier | Hanse | Warrior / Ranged | 1 | 27 | 4 | 4 | 3 | 10 | 3 | Fire | Medium | 0 / 0 | 5/2/1 | 3/1 | – | +0 | – |
| Kürassier | Guelphs | Warrior / Tank | 3 | 42 | 0 | 7 | 6 | 14 | 1 | Pierce | Heavy | 0 / 0 | 5/3/1 | 3/2 | – | +0 | – |
| Pestarzt | Clergy | Warrior / Support | 1 | 22 | 7 | 5 | 3 | 7 | 2 | Fire | Light | 3 / 2 | 4/3/2 | 1/3 | – | +0 | – |
| Oberst der Seuchenkommission | Clergy | Unique / Commander | 2 | 120 | 8 | 6 | 4 | 18 | 1 | Pierce | Heavy | 4 / 8 | 6/4/2 | 3/1 | – | +0 | – |
<!--GEN:UNITS:END-->

**Neue Lich-Einheiten in Kürze:**
- **Zombie** – billig, langsam, zäh. Seuchenbiss vergiftet. Der Gegenpol zum Skelett: mehr HP, viel schlechter in Stealth.
- **Nekromant** – generischer Kommandeur (+20 Kommandopunkte netto). Totenruf verwandelt Leichen auf dem Feld in Skelette – kostet aber Beute.
- **Fleischriese** – 15 Leichen, 30 Kommandopunkte. Zermalmen trifft drei Felder im Kegel. Stealth praktisch unmöglich.
- **Schwarzer Hund** – nur beschworen (vom Wode), nicht produzierbar.

### Fähigkeiten (S_AbilityData / DT_Abilities)

Fähigkeiten sind Daten, kein Code pro Einheit. Eine Fähigkeit = eine Zeile. Einheiten verweisen über `Abilities` darauf.

```
struct S_AbilityData {
    AbilityName     : string
    Trigger         : E_TriggerType
    Target          : E_TargetType
    Pattern         : E_AreaPattern
    AreaSize        : int            // Radius, Länge der Linie/des Kegels
    Range           : int            // 0 = am eigenen Feld
    Effect          : E_EffectType
    PowerType       : E_PowerType    // Schadens-/Heilart, bestimmt auch VFX-Farbe
    Value           : int            // Schaden, Heilung, Schildwert, Anzahl Beschwörungen
    Status          : E_StatusEffect // None = kein Status
    Duration        : int            // Züge
    EnergyCost      : int
    Cooldown        : int            // Züge
    RequiresCorpse  : bool           // braucht Leiche auf Zielfeld, verbraucht sie
    ConditionFloors : Array<E_FloorType>  // leer = überall
    Description     : string
}
```

Sonderfälle, die die Tabelle nicht ausdrückt (Zweit-Effekte, Bedingungen wie „nicht bewegt"), stehen in `Description` und werden einzeln im Code der Fähigkeit umgesetzt. Ziel: ≥ 80 % der Fähigkeiten laufen rein über die Tabelle.

<!--GEN:ABILITIES:BEGIN-->
| ID | Name | Einheit | Auslöser | Ziel / Muster | Reichw. | Effekt | Wert | Status (Züge) | Energie / CD | Beschreibung |
|-|-|-|-|-|-|-|-|-|-|-|
| `LichSoulDrain` | Seelenentzug | Lich | Active | Enemy / SinglePoint | 3 | Damage (Soul) | 8 | – | 3 / 1 | 8 Seelenschaden; Lich heilt sich um den angerichteten Schaden |
| `LichGraveWhisper` | Totenflüstern | Lich | Active | Ground / Radius 3 | 6 | Lure (Arcane) | 0 | – | 2 / 2 | Ein Flüstern auf dem Zielfeld: Wachen im Umkreis 3 werden misstrauisch und gehen nachsehen, schlagen aber keinen Alarm |
| `LichTrueName` | Der wahre Name | Lich | Active | AllEnemies / Radius 99 | 0 | ApplyStatus (Arcane) | 0 | Cursed (2) | 4 / 99 | Alle Gegner sind 2 Züge verflucht (−25 % Schaden); am Brocken bricht das Lied der Sieben. Einmal je Kampf. Erst mit allen fünf Bruchstücken des Namens |
| `DeathLightLure` | Irrlichtern | Totenlicht | Active | Ground / Radius 4 | 6 | Lure (Arcane) | 0 | – | 0 / 2 | Ein Licht auf dem Zielfeld lockt Wachen im Umkreis 4 dorthin; sie schlagen keinen Alarm |
| `HexerGraveFog` | Grabesnebel | Knochenhexer | Active | Ground / Radius 1 | 4 | Fog (Arcane) | 0 | – (3) | 3 / 3 | Nebel auf dem Zielfeld und seinen Nachbarn für 3 Runden: Wer darin steht, wird nur aus 1 Feld gesehen; Fernangriffe auf ihn −50 % |
| `HexerMarrowBolt` | Markbolzen | Knochenhexer | Active | Enemy / SinglePoint | 4 | Damage (Soul) | 5 | Cursed (2) | 2 / 1 | 5 Seelenschaden je Hexer; das Ziel ist 2 Züge verflucht (−25 % Schaden) |
| `LichRetreat` | Rückzug | Lich | Active | Self / SinglePoint | 0 | Teleport (Arcane) | 0 | Marked (1) | 0 / 0 | Lich verlässt nach 1 Runde das Feld; in der Rückzugsrunde ist er markiert (+25 % Schaden) |
| `SkeletonReassemble` | Wiederzusammensetzen | Skelett | OnDeath | Self / SinglePoint | 0 | Heal (Heal) | 5 | – | 0 / 0 | Steht einmal je Kampf mit 5 LP wieder auf; nicht, wenn Wucht oder Heiliges ihn zerschlug |
| `ZombieInfect` | Seuchenbiss | Zombie, Seuchenvogt, Schlangenkönig, Ertrunkener | OnDamageDealt | Enemy / SinglePoint | 1 | ApplyStatus (Poison) | 2 | Poisoned (2) | 0 / 0 | Getroffenes Ziel wird vergiftet |
| `GhoulCorpseEater` | Leichenfresser | Ghul | Active | Ground / SinglePoint | 1 | Heal (Heal) | 8 | – | 0 / 2 | Frisst angrenzende Leiche: +8 LP, die Leiche ist als Beute verloren *(braucht Leiche)* |
| `DeathKnightShieldWall` | Schildwall | Todesritter, Gruftfürst, Hünenkönig, Oberst der Seuchenkommission | Active | Ally / Radius 1 | 0 | ApplyStatus (Blunt) | 5 | Shielded (1) | 2 / 2 | Todesritter und Nachbarn erhalten Schild 5 bis zum nächsten Zug |
| `NecroRaiseDead` | Totenruf | Nekromant, Ratsherr von Rungholt | Active | Ground / SinglePoint | 3 | Summon (Soul) | 1 | – | 4 / 2 | Verbraucht Leiche auf Zielfeld, erzeugt 1 Skelett *(braucht Leiche)* |
| `FleshGiantCrush` | Zermalmen | Fleischriese, Hünenkönig, Schlangenkönig, Blanker Hans | Active | Enemy / Cone 1 | 1 | Damage (Blunt) | 10 | Stunned (1) | 3 / 2 | Trifft 3 Felder im Kegel, betäubt |
| `PeasantMob` | Rottenmut | Widukinds Schatten, Bauer, Sachsenkrieger, Lutki | OnTurnStart | Self / SinglePoint | 0 | ApplyStatus (Pierce) | 0 | Enhanced (1) | 0 / 0 | Schlägt härter zu, wenn mindestens 2 Bauern daneben stehen |
| `CrossbowPavise` | Setzschild | Lüneburger Armbrustschütze, Knochenschütze | Passive | Self / SinglePoint | 0 | ModifyTerrain (Pierce) | 0 | – | 0 / 0 | Wenn nicht bewegt: Nach vorn zählt sein Schild als Deckung |
| `ClericCenser` | Weihrauch | Ophan, Seraph, Kleriker, Grabbruder, Hexenjäger, Pestarzt | Active | AllEnemies / Radius 1 | 0 | Damage (Holy) | 4 | – | 2 / 1 | 4 heiliger Schaden an alle angrenzenden Feinde |
| `GrenadierBomb` | Handgranate | Grenadier, Oberst der Seuchenkommission | Active | Ground / Radius 1 | 3 | Damage (Fire) | 5 | – | 2 / 2 | 5 Feuerschaden auf ein Feld und alle angrenzenden |
| `DoctorTheriac` | Theriak | Pestarzt | Active | Ally / SinglePoint | 2 | Heal (Heal) | 7 | – | 2 / 0 | Heilt Verbündeten um 7 LP |
| `SapperKeg` | Pulverfass | Mineur | Active | Ground / Radius 1 | 2 | Damage (Siege) | 14 | Slowed (1) | 0 / 99 | Einmal je Schlacht: 14 Belagerungsschaden auf ein Feld und alle angrenzenden, verlangsamt |
| `SisterHolyWater` | Weihwasser | Heideschwester, Großmeister vom Grabe, Prädikant | Active | Ally / SinglePoint | 2 | Heal (Heal) | 6 | – | 2 / 0 | Heilt Verbündeten um 6 LP |
| `SisterConsecrate` | Geweihter Boden | Seraph, Heideschwester, Großmeister vom Grabe, Prädikant, Der Hexenrichter | Active | Ground / Radius 1 | 2 | ModifyTerrain (Holy) | 2 | – (3) | 3 / 3 | Felder sind 3 Runden geweiht: Untote darauf erleiden 2 heiligen Schaden je Runde |
| `WitchHex` | Hexenschuss | Cherub, Hexe, Erbin der Sieben, Mittagsfrau, Wattjungfrau, Aschenhexe | Active | Enemy / SinglePoint | 4 | ApplyStatus (Arcane) | 0 | Marked (2) | 2 / 1 | Ziel nimmt 2 Züge lang +25 % Schaden |
| `DruidMistletoe` | Mistelsegen | Druide, Schlangenkönig | Active | Ally / SinglePoint | 3 | ApplyStatus (Heal) | 3 | Regeneration (3) | 2 / 1 | Verbündeter heilt 3 LP je Zug |
| `DruidessGraveRest` | Grabesruhe | Hügelgrab-Druidin, Rusalka, Der Hexenrichter | Active | Enemy / SinglePoint | 4 | ApplyStatus (Arcane) | 0 | Cursed (2) | 3 / 2 | Nur gegen Untote: −25 % Schaden |
| `DruidessEarthBind` | Erdbindung | Hügelgrab-Druidin, Grabdruidin | Active | Ground / SinglePoint | 3 | ModifyTerrain (Arcane) | 0 | – (2) | 2 / 3 | Feld wird 2 Runden unpassierbar, ringsum entsteht Deckung |
| `MoorGrip` | Moorgriff | Ratsherr von Rungholt, Moorgeist, Moorleiche, Wasserleiche, Wassermann | Active | Enemy / SinglePoint | 1 | ApplyStatus (Blunt) | 0 | Slowed (2) | 2 / 1 | Verlangsamt 2 Züge; auf Schlamm, Sumpf und Moor zusätzlich 1 Zug betäubt |
| `FromThePeat` | Aus dem Torf | Moorgeist, Wassermann | OnTurnStart | Self / SinglePoint | 0 | ApplyStatus (Blunt) | 4 | Shielded (1) | 0 / 0 | Auf Moorboden zu Zugbeginn Schild 4 *(nur auf Mud, Swamp, Bog)* |
| `WispConfusion` | Verwirrung | Irrlicht, Wattjungfrau | Passive | AllEnemies / Ring 1 | 0 | ApplyStatus (Arcane) | 0 | Confused (1) | 0 / 0 | Feinde auf Nachbarfeldern bewegen sich zufällig |
| `WispFalseLight` | Falsches Licht | Irrlicht | OnDeath | Ground / SinglePoint | 0 | Summon (Arcane) | 1 | – (1) | 0 / 0 | Trugbild für 1 Runde, zieht Angriffe auf sich |
| `HoundPack` | Meute | Schwarzer Hund, Wodansrabe | OnTurnStart | Self / SinglePoint | 0 | ApplyStatus (Rend) | 0 | Enhanced (1) | 0 / 0 | Beißt härter zu, wenn ein anderer Schwarzer Hund daneben steht |
| `WodeWildHunt` | Wilde Jagd | Der Wode, Hackelberg | Active | Ground / SinglePoint | 2 | Summon (Soul) | 2 | – | 5 / 4 | Beschwört 2 Schwarze Hunde |
| `WodeRideThrough` | Durchreiten | Der Wode, Hackelberg | Active | Enemy / Line 3 | 3 | Damage (Pierce) | 12 | – | 3 / 2 | Reitet 3 Felder in Linie, trifft alle darauf, endet am Linienende |
| `WodeHorn` | Jagdhorn | Bronzezeitlicher Reiterfürst, Widukinds Schatten, Der Wode, Hackelberg, Blanker Hans, Der Hexenrichter, Oberst der Seuchenkommission | Active | AllAllies / Radius 3 | 0 | ApplyStatus (Arcane) | 0 | Hasted (2) | 2 / 3 | Verbündete im Radius 3 werden beschleunigt |
| `DwarfKingForge` | Runenschmiede | Hügelgrab-Zwergenkönig, Klabautermann | Active | Ally / SinglePoint | 1 | ApplyStatus (Blunt) | 8 | Shielded (2) | 2 / 1 | Verbündeter erhält Schild 8 |
| `DwarfKingTreasureCurse` | Schatzfluch | Hügelgrab-Zwergenkönig | OnDamageTaken | Enemy / SinglePoint | 0 | ApplyStatus (Arcane) | 0 | Cursed (2) | 0 / 0 | Wer den Zwergenkönig trifft, wird verflucht |
| `DwarfKingStoneSkin` | Steinhaut | Hügelgrab-Zwergenkönig | OnTurnStart | Self / SinglePoint | 0 | ApplyStatus (Blunt) | 4 | Shielded (1) | 0 / 0 | Auf Steinboden zu Zugbeginn Schild 4 *(nur auf StoneFloor, CellarFloor, RawStone)* |
| `HeathQueenLeyBond` | Ley-Bund | Die Heidekönigin | Passive | Self / SinglePoint | 0 | ApplyStatus (Arcane) | 10 | Shielded (0) | 0 / 0 | Kampfbeginn: +10 Seelenschild je lebendem Mitglied des Heide-Pantheons |
| `HeathQueenBloom` | Heideblüte | Die Heidekönigin | Active | AllAllies / Radius 2 | 0 | Heal (Heal) | 6 | – | 4 / 2 | Heilt alle Verbündeten im Radius 2 um 6 LP |
| `HeathQueenThorns` | Dornenkrone | Die Heidekönigin, Blanker Hans | Active | Ground / Radius 1 | 4 | ModifyTerrain (Pierce) | 3 | Slowed (3) | 4 / 3 | Dornen-Gelände 3 Runden: Feinde darauf sind verlangsamt und erleiden 3 Stichschaden je Runde |
| `BogCorpseMire` | Moorheilung | Moorleiche, Wasserleiche | OnTurnStart | Self / SinglePoint | 0 | Heal (Heal) | 3 | – | 0 / 0 | Heilt sich auf Moorboden zu Zugbeginn um 3 LP *(nur auf Mud, Swamp, Bog)* |
| `DeathLightConfusion` | Totenirrlicht | Totenlicht | Passive | AllEnemies / Ring 2 | 0 | ApplyStatus (Arcane) | 0 | Confused (1) | 0 / 0 | Lebende Feinde im Umkreis 2 bewegen sich zufällig |
| `FallenSisterGraveWater` | Grabwasser | Gefallene Schwester | Active | Ally / SinglePoint | 2 | Heal (Soul) | 6 | – | 2 / 0 | Heilt verbündeten Untoten um 6 LP |
| `GraveDruidessBind` | Lebensbann | Grabdruidin | Active | Enemy / SinglePoint | 4 | ApplyStatus (Arcane) | 0 | Cursed (2) | 3 / 2 | Nur gegen Lebende: −25 % Schaden |
| `DeathHunterCharge` | Todesritt | Bronzezeitlicher Reiterfürst, Totenjäger, Wilder Jäger, Der Kopflose vom Grasbrook | Active | Enemy / Line 2 | 2 | Damage (Pierce) | 9 | – | 3 / 2 | Reitet 2 Felder in Linie, trifft alle darauf |
<!--GEN:ABILITIES:END-->

### Balancing-Check (automatisch)

`sim.py` rechnet aus `DT_Units.csv` und der Power-Defense-Matrix, wie viele Grundangriffe eine Einheit braucht, um eine andere zu töten (ohne Fähigkeiten, Gelände, Konter). Läuft bei jedem Generator-Lauf mit; die Tabellen hier sind generiert.

**Schadensformel:**
```
Schaden = AttackDamage × Matrix[PowerType][DefenseType]
falls magisch (Arcane, Soul, Holy, Chaos): × (1 − min(50 %, MagicResist × 5 %))
gerundet, mindestens 1 (außer Matrix = 0 → immun)
Treffer bis Tod = aufrunden((HP + SoulShield) / Schaden)
```

**Eigene Einheiten greifen Heide-Gegner an:**

<!--GEN:BAL_HITS_P:BEGIN-->
| Angreifer ↓ / Ziel → | Bauer | Lüneburger Armbrustschütze | Heideschwester | Hügelgrab-Druidin | Moorgeist | Irrlicht |
|-|-|-|-|-|-|-|
| Skelett | 2 | 3 | 4 | 4 | 7 | 2 |
| Zombie | 2 | 4 | 4 | 4 | 6 | 2 |
| Ghul | 2 | 4 | 4 | 4 | 4 | 2 |
| Todesritter | 1 | 2 | 2 | 2 | 4 | 1 |
| Geist | 1 | 2 | 3 | 3 | 4 | 2 |
| Nekromant | 2 | 3 | 4 | 4 | 4 | 2 |
| Fleischriese | 1 | 2 | 2 | 2 | 3 | 1 |
| Lich | 1 | 2 | 2 | 2 | 3 | 1 |
<!--GEN:BAL_HITS_P:END-->

**Heide-Gegner greifen eigene Einheiten an:**

<!--GEN:BAL_HITS_E:BEGIN-->
| Angreifer ↓ / Ziel → | Skelett | Zombie | Ghul | Todesritter | Geist | Nekromant | Fleischriese | Lich |
|-|-|-|-|-|-|-|-|-|
| Bauer | 3 | 5 | 5 | 13 | 4 | 6 | 18 | 20 |
| Lüneburger Armbrustschütze | 2 | 3 | 2 | 6 | 2 | 3 | 8 | 9 |
| Heideschwester | 2 | 4 | 3 | 13 | 4 | 6 | 18 | 20 |
| Hügelgrab-Druidin | 2 | 3 | 3 | 7 | 3 | 5 | 10 | 20 |
| Moorgeist | 2 | 3 | 3 | 5 | 2 | 3 | 12 | 10 |
| Irrlicht | 4 | 7 | 6 | 13 | 8 | 11 | 24 | 40 |
<!--GEN:BAL_HITS_E:END-->

**Kosten-Nutzen eigener Einheiten** (gegen den Durchschnitt der 6 Heide-Gegner). Zähigkeit = Treffer, die Gegner im Schnitt brauchen. Schlagkraft = Initiative × Angriffe ÷ benötigte Treffer. Kampfwert = Zähigkeit × Schlagkraft.

<!--GEN:BAL_VALUE:BEGIN-->
| Einheit | Zähigkeit | Schlagkraft | Kampfwert | KP | Kampfwert/KP |
|-|-|-|-|-|-|
| Skelett | 2.5 | 1.65 | 4.1 | 5 | 0.82 |
| Zombie | 4.2 | 0.96 | 4.0 | 6 | 0.67 |
| Ghul | 3.7 | 1.67 | 6.1 | 8 | 0.76 |
| Todesritter | 9.5 | 2.50 | 23.8 | 26 | 0.91 |
| Geist | 3.8 | 3.89 | 14.9 | 15 | 0.99 |
| Fleischriese | 15.0 | 1.92 | 28.8 | 30 | 0.96 |
| Balliste | 9.3 | 3.75 | 35.0 | 35 | 1.00 |
| Moorleiche | 6.0 | 1.12 | 6.8 | 11 | 0.61 |
| Totenlicht | 2.0 | 1.41 | 2.8 | 9 | 0.31 |
| Gefallene Schwester | 3.8 | 1.36 | 5.2 | 10 | 0.52 |
| Grabdruidin | 4.0 | 2.00 | 8.0 | 10 | 0.80 |
| Knochenschütze | 2.5 | 1.61 | 4.0 | 10 | 0.40 |
| Totenjäger | 5.0 | 2.82 | 14.1 | 20 | 0.70 |
<!--GEN:BAL_VALUE:END-->

**Zielkorridor:** Kampfwert/KP etwa 0,6–1,2 (seit 28.12.2026 alle Kommando-Zahlen ×5; ältere Notizen rechnen in alten Punkten). Darunter nur mit klarer Spezialrolle (Balliste: Belagerung, ×1,5 gegen Fortified; Fleischriese: Flächenangriff auf 3 Felder).

**Befunde und Korrekturen (01.11.2026):**

| Befund | Korrektur |
|-|-|
| MagicResist als fester Abzug machte magischen Schaden gegen MR ≥ 5 fast wirkungslos: Heideschwester brauchte 50 Treffer für den Lich, 38 für den Todesritter. Heilig soll aber *die* Waffe gegen Untote sein | MagicResist wirkt prozentual (5 %/Punkt, max. 50 %). Jetzt 13 Treffer |
| Fleischriese: Kampfwert/KP 0,64 – klar schlechter als jede Alternative | 15 → **8 KP**, Initiative 1 → **2**. Jetzt 2,4 (mit Flächenangriff effektiv ~4,8). Seit 28.12.2026 Initiative **3** und Bewegung **3**, dazu 6 KP, Hünenkönig Initiative und Bewegung **5** (Kevin) |
| Zombie: zu selten am Zug (Initiative 2) | Initiative 2 → **3** |
| Initiative-Formel nicht linear (siehe unten) | Neue Formel `2520 / Initiative` |
| Todesritter liegt mit ~5,9 am oberen Rand | Bleibt vorerst – er kostet als einzige Grundeinheit Seelen. Im Spieltest beobachten |

### Initiative-System: Tick-basiert

`nächster_Zug = 2520 / Initiative` zu Beginn, danach `+= 2520 / Initiative` nach jedem Zug. Niedrigster Tick = nächste dran. Einheit A (Initiative 8) ist doppelt so oft dran wie Einheit B (Initiative 4). 2520 ist das kleinste gemeinsame Vielfache von 1–10 – jede Initiative ergibt ganze Ticks.

*Geändert 01.11.2026:* Die alte Formel `+= 10 - Initiative` widersprach dem eigenen Beispiel (8 gegen 4 ergab 2 gegen 6 Ticks = **dreimal** so oft) und eskaliert nahe 10: Initiative 9 war doppelt so schnell wie 8 und neunmal so schnell wie 1. Die neue Formel ist linear – doppelte Initiative = doppelt so viele Züge.

Gleichstand bei Ticks: höhere Initiative zuerst, dann Spieler vor Gegner.

### Trennung Stammdaten vs. Laufzeit-Werte

`S_UnitData` enthält nur die Maximalwerte (Schablone). Die Einheit im Spiel trägt die akuten Werte zur Laufzeit.

**S_UnitData (Stammdaten, unveränderlich):**
- HP, MaxEnergy, Initiative, etc. = Maximalwerte

**Einheit zur Laufzeit:**
- `CurrentHP` – aktueller HP-Stand
- `CurrentEnergy` – aktuelle Energy
- `ActiveStatuses` – Array aktiver Status-Effekte
- `NextTurnTick` – für Initiative-System
- `Facing` – Blickrichtung 0–5 (Hex-Richtung, für Stealth-Sichtkegel)
- `VisualState` – E_UnitVisualState (siehe Einheiten-Visualisierung)

Beim Erzeugen liest die Einheit die Stammdaten aus DT_Units und initialisiert die akuten Werte (`CurrentHP = data.HP`, `CurrentEnergy = data.MaxEnergy`). Danach lädt sie über denselben Zeilennamen Modell, Material und Icons aus `DT_UnitVisuals`.

Effektive Stats werden über Getter-Funktionen berechnet, die Basiswert + alle Status-Modifikatoren summieren.

---

## Einheiten-Visualisierung

**Leitsatz:** Ein Spieler muss jede Einheit auf Standard-Zoom **in unter einer Sekunde** einordnen können – *wem gehört sie, was tut sie, wie geht es ihr.* Dark-Fantasy-Atmosphäre darf Lesbarkeit nie kosten.

### Drei Lese-Ebenen

| Ebene | Frage | Transportiert durch |
|-|-|-|
| 1. Silhouette | Was tut die Einheit? | Form, Größe, Waffenlinie (`Role`, `Size`) |
| 2. Farbe | Wem gehört sie? | Fraktions-Palette, Leuchtfarbe, Sockel |
| 3. Overlay | Wie geht es ihr? | HP-Segmente, Status-Icons, Rang-Abzeichen, Zustands-Shader |

Regel: **Jede Ebene muss allein funktionieren.** Test: Bild in Graustufen → Rolle noch erkennbar? Bild unscharf → Fraktion noch erkennbar?

### Silhouetten-Sprache nach Rolle

| Rolle | Silhouette | Merkmal aus der Kamera-Schräge |
|-|-|-|
| `Melee` | breit, nach vorn geneigt | Waffe kurz, nah am Körper |
| `Tank` | massiv, rechteckig, aufrecht | großer Schild oder Panzerplatten, breite Schultern |
| `Ranged` | schlank, aufrecht | lange diagonale Linie (Bogen, Speer, Armbrust) |
| `Caster` | vertikal, schmal unten | Stab/Fetisch überragt den Kopf, Leuchtpunkt an der Spitze |
| `Support` | rundlich, gebeugt | Gefäß, Buch oder Laterne in der Hand |
| `Siege` | horizontal, kantig | mechanische Teile, kein menschlicher Umriss |
| `Scout` | klein, schräg, „in Bewegung" | asymmetrisch, oft vierbeinig oder schwebend |
| `Commander` | wie Grundrolle, aber erhöht | Banner, Umhang oder Krone als höchster Punkt |

**Regel „höchster Punkt":** Das Element, das die Rolle verrät (Stab, Banner, Bogen), ist der höchste oder am weitesten herausragende Punkt der Figur. Aus der Schräg-Kamera wird er zuerst gesehen.

### Größen-Skalierung

`Size` steuert die Figurenhöhe relativ zum Hex (HexSize = 300 cm):

| Size | Höhe | Beispiele | Sockel |
|-|-|-|-|
| 1 | ~140 cm | Skelett, Geist, Irrlicht, Kobold | Ring 60 % des Hex |
| 2 | ~190 cm | Ghul, Mensch, Todesritter | Ring 75 % |
| 3 | ~280 cm | Balliste, Oger, Reiter | Ring 90 % |
| 4 | ~420 cm | Fleischriese, Pantheon-Boss | voller Hex + Bodenschatten über Nachbarfelder |

Größe ist auch **Stealth-Information** (größer = auffälliger). Der Spieler soll Größe also *sehen*, nicht nachlesen müssen.

### Fraktions-Paletten

Jede Fraktion hat drei Farben: **Primär** (Stoff, große Flächen), **Akzent** (Wappen, Ränder), **Leuchten** (Emissive: Augen, Runen, Magie). Gebäude nutzen diese Farben nicht (siehe Schlachtfeld-Bausteine).

| Fraktion | Primär | Akzent | Leuchten | Motiv |
|-|-|-|-|-|
| `Undead` | Knochenweiß / Grabgrau | Rostbraun | Nekrotisches Grün | Leere Augenhöhlen mit grünem Glimmen |
| `Hanse` | Rot | Weiß | – (kein Leuchten) | Rot-weiß geteilte Wappen, Koggen-Symbol |
| `Guelphs` | Rot | Gold | – | Goldener Löwe auf Rot |
| `Clergy` | Weiß / Wollgrau | Gold | Warmes Kerzengold | Kreuz, Heiligenschein-Schimmer |
| `Witches` | Dunkles Aubergine | Violett | Mondviolett | Mondsichel, Kräuterbündel |
| `WodanCult` | Eisengrau | Blutrot | Runen-Bernstein | Wolf, Rabe, Speer |
| `Spreewald` | Moosgrün | Schilfgelb | Wassertürkis | Schlange mit Krone, Schilf |
| `Wattenmeer` | Schlickgrau | Sturmblau | Meerleuchten (Cyan) | Muscheln, Tang, Wellen |
| `HeathSpirits` | Torfbraun | Heidelila | Irrlicht-Blassgelb | Wurzeln, Sumpfgas, Heidekraut |

**Im Spiel (Nov. 2026):** Die mythischen Fraktionen der Palette sind jetzt eigene Fraktionen mit Bedrohung: **Wodan-Kult** (Hackelbergs Grab, Kyffhäuser★, Externsteine), **Spreewald** (Spreewald★, Kap Arkona), **Wattenmeer** (Rungholt★, Vineta), **Heidegeister** (`HeathSpirits`: Teufelsmoor, Dümmer-Moor, Arendsee, Pestruper Gräberfeld, Sieben Steinhäuser, Iberg, Oldendorfer Totenstatt★ mit der Heidekönigin). **Hexen und Haine** behalten Brocken★, Hameln, Hexentanzplatz, Teufelsmauer, Schierke. Dazu die weltlichen Fraktionen Hanse, Welfen, Askanier, Klerus, Grafen, Mecklenburg, Wettiner. ★ = große Stadt bzw. Hauptort (Kampffeld 64); jede Fraktion hat mindestens einen. Eigene Einheiten für Wodan-Kult, Spreewald und Wattenmeer fehlen noch (sie nutzen vorerst Hexen-, Heide- und Geister-Einheiten).

**Mindest-Helligkeit:** Keine Primärfarbe dunkler als das dunkelste Gelände bei Nacht. *Befund 01.11.2026 aus dem Einheitenbuch:* Die Hexen-Primärfarbe war Schwarz – Hexe, Druide, Druidin und Heidekönigin verschwanden auf dunklem Grund, nachts blieb nur die Stabspitze sichtbar. Geändert zu dunklem Aubergine (#43364F), Akzent heller (#8A5BB0). Zusätzlich empfohlen: ein schwacher Rim-Light-/Fresnel-Anteil im Einheiten-Material, damit dunkle Silhouetten sich immer vom Boden lösen.

**Regel:** Lebende Menschenfraktionen leuchten nicht. Leuchten = übernatürlich. Damit erkennt man Magie-Einheiten auch in gemischten Pantheons sofort.

**Untote Versionen besiegter Gegner** (Mythologie-Wissen): behalten Silhouette und Akzentfarbe des Originals, Primär wird zu Knochenweiß/Grabgrau, Leuchten wird Nekrotisch-Grün. Der Spieler erkennt „das war mal eine Hexe, jetzt ist sie meine".

### Hex-Sockel (Freund/Feind)

Jede Einheit steht auf einem flachen Sockel-Ring auf dem Hex.

| Seite | Randform | Farbe |
|-|-|-|
| Spieler | glatter, durchgehender Ring | Nekrotisches Grün |
| Feind | gezackter Ring (6 Zacken, an Hex-Kanten) | Fraktions-Akzent |
| Neutral / Zivilist | gestrichelter Ring | Grau |
| Verbündeter Fremdtrupp (Spätphase) | gezackt, Innenfarbe eigene Fraktion, Außenrand führende Fraktion | zweifarbig |

**Farbenblind-sicher:** Freund/Feind wird über die **Form** getragen, Farbe ist Zusatz.

**Sockel-Zustände** (überlagert, in dieser Priorität):
1. **Aktiv** (am Zug) – Sockel pulsiert, Lichtsäule nach oben
2. **Ausgewählt** – heller Rand
3. **Anvisiert** (Hover bei Angriff) – roter Zielkreis
4. **Bereits gezogen** – Sockel 50 % abgedunkelt
5. **Blickrichtung** – kleiner Pfeil am Sockelrand (nur Stealth-Phase und für Konter relevant)

### Rang-Abzeichen

Kleines Symbol rechts über dem HP-Balken:

| Rang | Abzeichen |
|-|-|
| `CannonFodder` | keins (Masse soll ruhig wirken) |
| `Warrior` | eine Kerbe |
| `Machine` | Zahnrad |
| `Commander` | Banner + **Befehls-Aura** am Boden (Radius, in dem das Kommando-Limit wirkt) |
| `Unique` | Krone, goldener Rand am HP-Balken, **Namensschild** bei Hover |

### Overhead-UI

- **HP als Segmente:** 1 Segment = 5 HP. Ghul (18 HP) = 4 Segmente, Balliste (25) = 5. Segmente lesen sich schneller als ein glatter Balken.
- **SoulShield:** blaue Überlagerung über den Segmenten, verbraucht sich zuerst.
- **Status-Icons:** max. 3 sichtbar, danach „+n". Reihenfolge: Kontrollverlust (Stunned) > Schaden über Zeit (Burning, Poisoned, Bleeding) > Buffs.
- **Sichtbarkeit:** Standard nur bei verwundeten, aktiven oder anvisierten Einheiten. **Alt halten** = alle Overheads einblenden.
- **Initiative-Vorschau:** Bei Hover über eine Einheit leuchtet ihr Portrait in der Initiative-Leiste auf (und umgekehrt).

### Status-Effekte: Symbole und Standardwerte

Jeder Status hat Farbe, Symbol und einen kleinen Effekt am Modell. Farben folgen dem PowerType-Farbcode, wo es einen gibt.

| Status | Symbol | Farbe | Am Modell | Standardwirkung |
|-|-|-|-|-|
| Poisoned | Tropfen | Gelbgrün | grüne Blasen steigen auf | 2 Schaden/Zug, 3 Züge |
| Burning | Flamme | Orange | Flammen an den Füßen | 3 Schaden/Zug, 2 Züge; Untote nehmen +1 |
| Bleeding | Blutstropfen | Dunkelrot | Tropfspur bei Bewegung | 2 Schaden/Zug bis geheilt; Skelette, Geister, Maschinen immun |
| Stunned | Spirale | Weiß | Figur schwankt, kein Idle | nächster Zug entfällt |
| Slowed | Kette | Grau | Schlamm/Ranken an den Füßen | MoveRange halbiert (abgerundet, min. 1) |
| Hasted | Flügel | Hellblau | Bewegungsschlieren | Initiative +3 |
| Shielded | Schild | Blau | durchscheinende Kuppel | absorbiert Wert, bevor HP sinken |
| Enhanced | Pfeil hoch | Rot | Waffe glüht | +25 % Schaden |
| Cursed | Auge | Violett | dunkler Schleier | −25 % Schaden |
| Regeneration | Blatt | Hellgrün | aufsteigende Partikel | +Wert HP zu Zugbeginn |
| Marked | Fadenkreuz | Rot | Zielkreis am Boden | nimmt +25 % Schaden |
| Confused | Fragezeichen-Spirale | Gelb | Kopf dreht sich | nächste Bewegung zufällige Richtung |

**Gegensätze heben sich auf:** Hasted ↔ Slowed, Enhanced ↔ Cursed. Neu angewendeter Gegen-Status entfernt den alten, statt sich zu stapeln – vermeidet Rechen-Chaos und Icon-Wust.

### Schadensvorschau

Bei Hover über ein Ziel im Angriffsmodus:

1. **Ghost-Segmente:** HP-Segmente, die verloren gehen, blinken. Wird die Einheit sterben → Totenkopf-Icon.
2. **Effektivitäts-Pfeil** zwischen Angreifer und Ziel, gefärbt nach Power-Defense-Matrix:

| Multiplikator | Darstellung |
|-|-|
| ≥ 125 % | Grün, doppelter Pfeil („effektiv") |
| 100 % | Weiß, einfacher Pfeil |
| 50–75 % | Gelb, gestrichelt („resistent") |
| ≤ 25 % | Orange, gestrichelt |
| 0 % | Durchgestrichenes Schild („immun") |

3. **Konter-Hinweis:** Wenn das Ziel `CanCounter` hat und überlebt → kleines Gegenpfeil-Icon mit erwartetem Rückschaden.
4. **Leichen-Hinweis:** Würde der Angriff töten → Icon der resultierenden Leichen-Qualität (siehe unten). Macht die ökonomische Entscheidung „wer tötet wen" sichtbar.

### VFX-Farbcode nach PowerType

Spieler lernen Schadenstypen über Farbe und Form. Gilt für Treffer-Effekte, Projektile und Schadenszahlen.

| PowerType | Farbe | Effekt-Form |
|-|-|-|
| Pierce | Stahlweiß | kurze Funkenlinie |
| Blunt | Staubbraun | runde Schockwelle am Boden |
| Rend | Dunkelrot | drei Kratzlinien |
| Siege | Steingrau | Splitter + Staubwolke |
| Fire | Orange | Flammenzungen, Glut |
| Poison | Gelbgrün | blubbernde Tropfen |
| Arcane | Violett | geometrische Runenkreise |
| Soul | Kaltes Blauweiß | gesogene Partikel *zum Angreifer hin* |
| Holy | Gold | Lichtstrahl von oben |
| Chaos | Magenta, flackernd | wechselnde Farben, Glitch |
| Heal | Hellgrün | aufsteigende Partikel |

Schadenszahlen erscheinen in derselben Farbe; Schwäche-Treffer größer, Resistenz-Treffer kleiner.

### Zustands-Darstellung

`E_UnitVisualState` an der Einheit:
```
enum UnitVisualState { Normal, Hidden, Suspicious, Detected, Spectral, Leaderless, Wounded, Dying }
```

| Zustand | Darstellung |
|-|-|
| **Hidden** (Stealth, unentdeckt) | Eigene Einheiten: leicht transparent, dunkler Rauchsaum am Sockel. Feinde sehen sie nicht. |
| **Suspicious** (Stealth, Geräusch/Geruch bemerkt) | Gelbes **„?"** über dem *bemerkenden* Gegner, Linie zur Quelle |
| **Detected** | Rotes **„!"** über dem Gegner, kurzer Kamera-Zoom → Kampfbeginn |
| **Sichtkegel** (Stealth-Phase) | Bodendecal vor jedem Gegner: 90°-Kegel in SightRange, halbtransparent. Hör-/Geruchsradius als gestrichelte Kreise bei Hover |
| **Spectral** (`IsSpectral`) | Fresnel-Rand, halbtransparent, kein Schattenwurf, leichtes Flimmern |
| **Fliegend** (`IsFlying`) | Figur schwebt ~80 cm über dem Hex, runder Bodenschatten markiert das belegte Feld |
| **Leaderless** (Anführer gefallen) | Gebrochenes-Banner-Icon, Idle-Animation unruhig |
| **Wounded** (< 50 % HP) | Humpel-/Schwanke-Idle, Untote verlieren Knochensplitter-Partikel, Lebende bluten |
| **Dying** (< 20 % HP) | zusätzlich Sockel flackert |

### Tod und Leichen-Qualität

Tote Gegner bleiben als **Leichen-Objekt** auf dem Hex liegen (bis zum Ernte-Ritual am Kampfende). Das Modell richtet sich nach dem tödlichen PowerType:

| PowerType des Todesstoßes | Leichen-Look | Icon |
|-|-|-|
| Pierce | intakt | volle Knochenhand |
| Blunt | zerschmettert | angeknackste Hand |
| Rend | zerrissen, Teile verstreut | halbe Hand |
| Fire | verkohlt, glimmend | schwarze Hand |
| Poison | grünlich verdorben | grüne Hand |
| Soul | intakt + Seelen-Funke schwebt darüber | Hand + Flamme |

Bei Hover über eine Leiche: Qualität in Prozent. **Ergebnis:** Der Spieler sieht während des Kampfes, wie viel Beute er gerade „verdirbt".

### Animations-Lesbarkeit

- **Antizipation:** Jeder Angriff hat 0,2–0,3 s Ausholbewegung. Fernkämpfer zielen sichtbar.
- **Treffer-Reaktion:** HitAnim + kurzer Weiß-Blitz am Mesh (0,1 s).
- **Idle mit Charakter:** Skelette klappern, Ghule schnüffeln, Geister driften. Idle zeigt Rolle und Wesen.
- **WalkAnim:** Kippel-Bewegung (bestehend) bleibt; Hex-zu-Hex-Bewegung mit kurzem Stopp pro Feld, damit Weglänge zählbar ist.
- **Aktive Fähigkeit:** Vor Ausführung 0,5 s Einblendung des Fähigkeitsnamens über der Einheit.

### Token-Modus (Strategie-Zoom)

Ab einer Kamera-Distanz (z.B. wenn ein Hex < 40 px auf dem Bildschirm groß ist) werden Modelle durch **aufrechte Tokens** ersetzt: Wappenschild in Fraktionsfarbe mit Rollen-Icon, Größe nach `Size`. Look: bemalte Zinnfigur / Spielmarke. Vorteile: Übersicht bei 16x16-Belagerungen, Performance, und es passt zur „Kriegsrat"-Fantasie des Lichs.

### Datenmodell: S_UnitVisual / DT_UnitVisuals

Eigene Tabelle mit **denselben Zeilennamen wie `DT_Units`** (Zeile „Ghoul" in beiden Tabellen):

```
struct S_UnitVisual {
    // Modell
    Model             : string   // Pfad zur .glb; leer = Platzhalter-Grundform nach Rolle
    MaterialOverride  : string?  // leer = Fraktions-Standard
    ScaleOverride     : float    // 0 = aus Size berechnen

    // Lesbarkeit
    RoleIcon          : string   // Bild, auch für Token-Modus
    Portrait          : string   // Initiative-Leiste, Dialog
    TokenTexture      : string
    HoverHeightCm     : float    // > 0 bei Fliegern

    // Animationen (Namen im glTF)
    IdleAnim, WalkAnim, AttackAnim, HitAnim, DeathAnim : string
    IdleWoundedAnim   : string?

    // Effekte & Sound
    ImpactVFXOverride : string?  // leer = Standard des PowerType
    SoundSet          : string
}
```

Fraktions-Paletten liegen zentral in `DT_FactionPalettes` (Faction → Primär, Akzent, Leuchten). Ein gemeinsames Einheiten-Material liest diese als Parameter – neue Fraktion = eine Tabellenzeile, kein neues Material.

### Lesbare Platzhalter (Phase 1–2)

Statt grauer Würfel:
- **Körper** aus Grundformen nach Rollen-Silhouette (Kapsel = Melee, Zylinder hoch = Caster, Quader flach = Siege, Kegel = Scout)
- **Höhe** nach `Size`-Tabelle
- **Material:** Einheiten-Material mit Fraktions-Primärfarbe
- **Rollen-Icon** als Billboard über dem Kopf
- **Sockel** bereits final

Aufwand: < 1 Tag. Nutzen: Taktik ist ab dem ersten Prototyp beurteilbar.

### Lesbarkeits-Checkliste (pro neuer Einheit)

Das **Einheitenbuch** (Artifact, Quelle `prototypes/einheitenbuch/template.html` + `tools/build_gallery.py`) macht die Prüfungen 1, 2, 4 und 5 per Schalter direkt auf einem Hex-Feld mit echten Begegnungen sichtbar. Figuren dort sind Regel-Platzhalter: gezeichnet nur aus Rolle, Größe, Fraktion und Rang.

1. Graustufen-Screenshot auf Standard-Zoom: Rolle erkennbar?
2. Unscharf-Filter (Gauss 4 px): Fraktion erkennbar?
3. Neben 3 anderen Einheiten derselben Fraktion: unterscheidbar?
4. Nachts und im Nebel: Sockel und Leuchten sichtbar?
5. Token-Modus: Icon eindeutig?
6. Höchster Punkt = Rollen-Merkmal?

### Einheiten-Steckbriefe (erste 10 Modelle)

| Einheit | Fraktion / Rolle / Size | Silhouette & Erkennungsmerkmal | Leuchten / VFX | Idle |
|-|-|-|-|-|
| **Lich** | Undead / Commander / 2 | Hager, hoher Kragen, Knochenkrone, Stab mit Phylakterium-Splitter als höchster Punkt | Grüne Augen + Stab-Kristall, Soul-Partikel | Schwebt minimal, Umhang weht ohne Wind |
| **Skelett** | Undead / Melee / 1 | Schmal, Rundschild, kurzer Speer, gebückt | Schwaches Augenglimmen | Kiefer klappert, Kopf ruckt |
| **Ghul** | Undead / Melee / 2 | Vierbeinig-geduckt, lange Krallen nach vorn, Buckel | Kein Leuchten (fleischlich), Rend-Kratzer | Schnüffelt am Boden |
| **Todesritter** | Undead / Tank / 2 | Massive Platte, Turmschild, Bidenhänder über Schulter | Grüne Visierschlitze | Steht stoisch, Rauch aus Rüstungsfugen |
| **Geist** | Undead / Scout / 1 | Verwehtes Leichentuch, keine Beine, nach vorn geneigt | Blauweiß, Fresnel, kein Schatten | Driftet, Saum löst sich auf |
| **Balliste** | Undead / Siege / 3 | Horizontaler Bogenarm, Knochen-Sehnen, Schädel als Gegengewicht | Grüne Sehnen glimmen beim Spannen | Knarrt, Arm zuckt |
| **Bauer / Bürgerwehr** | Hanse / Melee / 2 | Mistgabel oder Dreschflegel über Kopf, rot-weißer Wappenrock | – | Tritt unruhig auf der Stelle |
| **Kleriker** | Clergy / Support / 2 | Kutte, Weihrauchfass an Kette, Buch | Goldener Schimmer, Holy-Strahlen | Schwenkt Weihrauchfass |
| **Hexe** | Witches / Caster / 2 | Gebeugt, Kräuterbündel-Stab überragt Kopf, Kapuze | Violettes Licht an Stabspitze | Murmelt, Hand kreist |
| **Druide** | Witches / Support / 2 | Lang, Geweih-Kopfschmuck als höchster Punkt, Mistelkranz | Bernsteinfarbene Runen | Stützt sich auf Stab, Raben-Partikel |

### Einheiten-Steckbriefe: Heide-Gegner (Region 1)

Die ersten Gegner der Kampagne. Decken alle vier Fraktionen der Heide ab und zusammen alle Rollen, die der Spieler früh lesen lernen muss.

#### Optik und Rolle

| Einheit | Fraktion / Rolle / Size | Silhouette & Erkennungsmerkmal | Leuchten / VFX | Idle |
|-|-|-|-|-|
| **Moorgeist** | HeathSpirits / Tank / 3 | Breiter, tropfender Torfkörper ohne Beine, wächst aus dem Boden; überlange Arme mit Wurzelfingern | Fahle Augen, Sumpfgas-Blasen am Sockel | Sinkt leicht ein und steigt wieder auf, Schlamm tropft |
| **Irrlicht** | HeathSpirits / Scout / 1 | Kein Körper: schwebende Lichtkugel mit kurzem Schweif | Blassgelb, pulsiert, wirft als einzige Einheit eigenes Licht auf den Boden | Zieht kleine Kreise, flackert aus und wieder an |
| **Heideschwester** | Clergy / Support / 2 | Schlanke Nonne, Weidenkorb mit Kräutern, Laterne an Stange als höchster Punkt | Warmes Kerzengold aus Laterne, Holy-Strahl beim Heilen | Gießt Weihwasser, betet |
| **Hügelgrab-Druidin** | Witches / Caster / 2 | Gebeugt, Rentiergeweih-Haube, Stab aus Mooreiche mit Bronzescheibe an der Spitze | Bernstein-Runen an der Scheibe, Erd-Partikel | Klopft mit Stab, Runen glimmen nacheinander auf |
| **Lüneburger Armbrustschütze** | Hanse / Ranged / 2 | Gerader Rücken, Setzschild (Pavese) mit rot-weißem Wappen hinter sich, Armbrust waagrecht | – (lebend, kein Leuchten) | Spannt Armbrust mit Kurbel, späht |

#### Werte (erster Vorschlag)

| Stat | Moorgeist | Irrlicht | Heideschwester | Hügelgrab-Druidin | Armbrustschütze |
|-|-|-|-|-|-|
| Rank | Warrior | CannonFodder | Warrior | Warrior | CannonFodder |
| HP | 30 | 6 | 14 | 16 | 15 |
| MaxEnergy | 2 | 0 | 4 | 5 | 0 |
| Initiative | 3 | 9 | 5 | 6 | 4 |
| MoveRange | 2 | 5 | 3 | 3 | 3 |
| AttackDamage | 8 | 3 | 4 | 7 | 9 |
| AttackRange | 1 | 1 | 2 | 4 | 5 |
| PowerType | Blunt | Arcane | Holy | Arcane | Pierce |
| AttacksPerTurn | 1 | 1 | 1 | 1 | 1 |
| CanCounter | true | false | false | false | false |
| DefenseType | Unarmored | Unarmored | Light | Light | Medium |
| MagicResist | 3 | 6 | 4 | 5 | 1 |
| SoulShield | 2 | 4 | 6 | 3 | 0 |
| SightRange | 3 | 6 | 4 | 4 | 6 |
| HearRadius | 4 | 3 | 3 | 3 | 3 |
| SmellRadius | 2 | 0 | 2 | 4 | 2 |
| NoiseLevel | 2 | 0 | 1 | 1 | 2 |
| ScentLevel | 3 | 0 | 1 | 2 | 2 |
| Size | 3 | 1 | 2 | 2 | 2 |
| IsSpectral | false | true | false | false | false |
| IsFlying | false | true | false | false | false |

#### Fähigkeiten

| Einheit | Fähigkeit | Typ | Wirkung |
|-|-|-|-|
| Moorgeist | **Moorgriff** | Active, 2 Energie | Ziel im Nahkampf erhält `Slowed` (2 Züge); auf Mud/Swamp/Bog zusätzlich `Stunned` (1 Zug) |
| Moorgeist | **Aus dem Torf** | Passive | Auf Mud/Swamp/Bog zu Zugbeginn `Shielded` (absorbiert 4 Schaden) |
| Irrlicht | **Verwirrung** | Passive | Feinde auf Nachbarfeldern bewegen sich in zufällige Richtung (bestehende Idee) |
| Irrlicht | **Falsches Licht** | OnDeath | Erzeugt 1 Runde lang ein Trugbild auf dem Feld, das Angriffe auf sich zieht |
| Heideschwester | **Weihwasser** | Active, 2 Energie | Heilt Verbündeten in Reichweite 2 um 6 HP |
| Heideschwester | **Geweihter Boden** | Active, 3 Energie | Macht Radius 1 für 3 Runden zu `HolyGround` (Schaden pro Runde für Untote) |
| Hügelgrab-Druidin | **Grabesruhe** | Active, 3 Energie | Ziel-Untoter erhält `Cursed` (−25 % Schaden, 2 Züge). Thematisch: Sie bindet die Toten, die *sie* bewacht |
| Hügelgrab-Druidin | **Erdbindung** | Active, 2 Energie | Ein Feld wird für 2 Runden unpassierbar (Erdwall, Kante `Cover` ringsum) |
| Armbrustschütze | **Setzschild** | Passive | Wenn nicht bewegt: Kante zur Angriffsrichtung zählt als `Cover` |

#### Taktische Rolle in der Heide

- **Moorgeist + Irrlicht** = Moor-Kombi: Irrlicht verwirrt, Moorgeist hält fest. Spieler lernt: erst die schnelle Lichtkugel ausschalten.
- **Heideschwester** = erstes Prioritätsziel. Heilt und erzeugt heiligen Boden – zeigt früh, warum christliche Knoten gefährlich für Untote sind.
- **Hügelgrab-Druidin** = Gelände-Manipulatorin. Lehrt, dass Felder sich während des Kampfes ändern.
- **Armbrustschütze** = einfacher, ehrlicher Fernkämpfer. Lehrt Deckung und Annäherung.

#### Untote Versionen (Mythologie-Wissen)

| Original | Untote Version | Optik-Änderung | Fähigkeits-Änderung |
|-|-|-|-|
| Moorgeist | **Moorleiche** | Torf wird zu gegerbter Haut, grüne Augen | Moorgriff bleibt, heilt sich auf Bog |
| Irrlicht | **Totenlicht** | Gelb → nekrotisches Grün | Verwirrung trifft jetzt Lebende stärker (+1 Feld Radius) |
| Heideschwester | **Gefallene Schwester** | Kutte zerrissen, Laterne erloschen, grünes Glimmen darin | Holy → Soul; Weihwasser wird „Grabwasser" (heilt Untote) |
| Hügelgrab-Druidin | **Grabdruidin** | Geweih bleibt, Haut mumifiziert | Grabesruhe trifft jetzt Lebende (−25 % Schaden) |
| Armbrustschütze | **Knochenschütze** | Skelett mit zerbrochenem Wappen-Setzschild | Unverändert, aber kein Moralverlust bei Anführer-Tod |

Alle fünf plus der **Totenjäger** (Belohnung des Wode) stehen mit Werten in der Gesamtübersicht und in `DT_Units.csv`; wo sie produziert werden, steht im Kapitel Heide-Kampagne. Ihre Kampfwerte liegen unter denen der Grundeinheiten, weil die Rechnung ihre Fähigkeiten (Heilung, Verwirrung) nicht mitzählt.

### Portrait-Prompts

Basis-Prompt bleibt (siehe Story- und UI-Konzept). Zusatz pro Rolle, damit Portrait und Modell dieselbe Sprache sprechen:

| Rolle | Prompt-Zusatz |
|-|-|
| Melee | `aggressive forward pose, close-up weapon, low camera angle` |
| Tank | `frontal stance, large shield, heavy armor filling the frame` |
| Ranged | `profile view, drawn bow or spear, long diagonal line` |
| Caster | `glowing staff tip above head, hands casting, upward light` |
| Support | `holding vessel or book, soft rim light, calm expression` |
| Commander | `banner or crown in frame, slightly from below, regal` |

Fraktions-Leuchtfarbe im Prompt nennen (z.B. `sickly green glowing eyes` für Undead), damit Portraits zur Spielfigur passen.

---

## Weltkarte (Landschaft)

**Entscheidungen 02.11.2026:**
- Die Kampagnenkarte ist keine Hex-Welt mehr, sondern eine durchgehende 3D-Landschaft. Kämpfe laufen in **instanzierten Hex-Schlachtfeldern** – die Hex-Welt war nur nötig, solange Kämpfe auf der Weltkarte selbst stattfinden sollten.
- Umsetzung **im Browser mit WebGL2, ohne Engine**. Prototyp: Artifact „MythosTactics Weltkarte“ (Quelle `prototypes/worldmap/index.html`).

### Was sich gegenüber der bisherigen Hex-Welt ändert

| Bisherige Hex-Welt | Neue Weltkarte |
|-|-|
| Ein Hex-Tile pro Pixel der Höhenkarte, 257 × 257 Tiles um die Kamera | **Ein Vertex pro Höhenpunkt** in einem Gitter, das der Kamera folgt |
| Feste Größe (`stream_radius` 128) – bei maximalem Zoom sieht man über den Rand | Gittergröße aus dem **tatsächlich sichtbaren Boden** (Bildschirmecken auf den Boden projiziert) plus 15 % Rand |
| Feste Auflösung | **Vertex-Abstand passt sich dem Zoom an:** 1, 2, 4 … 256 Höhenpunkte |
| Pixel in Grad: Karte ~1,65-fach in die Breite gezogen | Projektion ETRS89 / UTM 32N – Längen und Flächen stimmen |
| 8 Bit, ab 450 m gekappt (Harz als Plateau) | 16 Bit, −100 bis 1200 m |
| Ein Material pro Tile | **Bodentyp pro Höhenpunkt**, Textur strahlt kreisförmig aus und wird zum Rand durchsichtig – Überlappungen ergeben die Übergänge |
| Orte als Tile (Q, R) | Orte als Breite/Länge, Kartenposition berechnet |

### Kennwerte

Generiert aus `worldmap.py`. Welt-Einheit im Browser = **1 Höhenpunkt** (≈ 247 m); Höhe = Meter ÷ 247 × Überhöhung.

<!--GEN:WORLDMAP:BEGIN-->
| Kennwert | Wert |
|-|-|
| Projektion | ETRS89 / UTM 32N (EPSG:25832) |
| Ausdehnung real | 498 × 452 km |
| Höhenkarte | 2017 × 1828 Höhenpunkte, 16 Bit, -100 bis 1200 m |
| Gelände pro Höhenpunkt | 247.1 m |
| Meeresspiegel | 0 m (16-Bit-Wert 5041) |
| Gitter im Browser | 257 × 257 Vertices, Abstand 1–256 Höhenpunkte je nach Zoom |
<!--GEN:WORLDMAP:END-->

### Wie das Gelände entsteht (Renderer)

1. **Ein Gitter** aus 257 × 257 Vertices wird einmal angelegt und nie neu gebaut. Pro Bild bekommt es nur zwei Werte: Ursprung und Vertex-Abstand.
2. **Sichtbereich:** Die vier Bildschirmecken (und Kantenmitten) werden als Strahlen auf die Bodenebene geworfen. Der weiteste Treffer bestimmt den Radius; ×1,15 + Rand ergibt die halbe Gitterbreite. Strahlen über dem Horizont werden bei 6 × Kameraabstand gekappt, dort deckt Dunst ab.
3. **Vertex-Abstand** = kleinste Zweierpotenz, bei der 256 Quads die Breite abdecken. Nah: 1 Höhenpunkt (247 m), ganze Karte: 32 (7,9 km).
4. **Einrasten:** Der Ursprung rastet auf Vielfache des doppelten Abstands ein – das Gitter springt nur in ganzen Schritten, das Gelände „schwimmt“ beim Verschieben nicht.
5. **Höhen** liest der Vertex-Shader aus einer Float-Textur mit eigener Mittelwert-Mip-Kette. Bei Abstand 8 liest er Mip-Stufe 3 – grobe Gitter mitteln, statt einzelne Spitzen zu treffen oder zu verfehlen.
6. **Außerhalb der Karte** wird die Randhöhe fortgesetzt und dunkel eingefärbt (keine Abbruchkante). Bereiche ohne Höhendaten sind markiert und werden ebenso dunkel gezeigt statt erfunden.

### Bodentexturen und Übergänge

- **Bodentyp pro Höhenpunkt** (8 Bit, gleiches Raster wie die Höhe). Typen und Texturen kommen aus der Textur-Sammlung (`Textures/Tiles`, dieselben wie für die Schlachtfeld-Tiles), auf 512 px verkleinert:

| ID | Textur | Bedeutung auf der Karte |
|-|-|-|
| 0 | Sand | Küste, Dünen, Watt, Meeresgrund |
| 1 | WetEarth | Marsch, Flussauen |
| 2 | GrassShort | Wiese, Weide |
| 3 | DryEarth | Acker (Börde) |
| 4 | Heather | Heide |
| 5 | Bog | Hochmoor |
| 6 | Swamp | Bruch, Niedermoor |
| 7 | GrassTall | Wald, Dickicht (Platzhalter – eigene Waldtextur fehlt) |
| 8 | RawStone | Fels; zusätzlich automatisch an Steilhängen |
| 9 | Mud | Schlick im Flachwasser |
| 255 | – | keine Daten (Kartenrand) |

- **Überblendung (Fragment-Shader):** Für jeden Bildpunkt werden die 3 × 3 nächsten Höhenpunkte betrachtet. Jeder trägt seine Textur mit einem Gewicht bei, das vom Mittelpunkt zum Rand des Radius weich auf 0 fällt. Die Summe wird normiert. Wo sich Kreise verschiedener Typen überlagern, entsteht der Übergang.
- **Unregelmäßige Ränder:** Rauschen verschiebt die Abtastposition leicht – sonst sieht man die runden Kreise der Höhenpunkte.
- **Ferne:** Werden Höhenpunkte kleiner als ein Bildschirmpixel, wird statt der Texturen eine Farbkarte (Durchschnittsfarbe je Typ, mit Mipmaps) gezeigt – kein Flimmern, weniger Rechenaufwand.
- **Stil:** Gelände leicht entsättigt; gesättigte Farben gehören Einheiten und Markern.
- **Wasser:** eigene Fläche auf Meereshöhe, Tiefe aus der Höhenkarte (bilinear → weiche Küstenlinie), Transparenz nach Tiefe, Wasser- und Normal-Textur aus der Textur-Sammlung.

### Daten-Pipeline

| Schritt | Werkzeug | Ergebnis |
|-|-|-|
| 1. Höhenmodell (WGS84, GeoTIFF, mit Rand) besorgen | z. B. SRTM15+ über OpenTopography | `dem_wgs84.tif` |
| 2. Ins Kartenraster bringen | `python worldmap.py` → `build_heightmap.bat` in der OSGeo4W-Shell von QGIS | `dem_utm32.tif` (2017 × 1828, Float32) |
| 3. Browser-Daten bauen | `python build_webmap.py --dem dem_utm32.tif` (liest die Textur-Sammlung nur, schreibt nichts hinein) | `prototypes/worldmap/worldmap/terrain.png` (R/G = Höhe 16 Bit, B = Bodentyp), Texturen, `map.json` |

**Aktueller Stand des Prototyps:** Ohne `--dem` rechnet `build_webmap.py` die alte 8-Bit-Höhenkarte (`Maps/Heightmap.png`) ins neue Raster um – deshalb ist der Harz noch ein Plateau bei 450 m, und die Ecken ohne alte Daten sind dunkel. Die **Bodentypen sind eine Platzhalter-Heuristik** (Höhe, Hangneigung, Rauschen, Heide um Wilsede, Börde im Süden).

**Echte Bodentypen später:** CORINE Land Cover in QGIS auf die IDs oben umklassifizieren, mit demselben `gdalwarp`-Ausschnitt (Resampling `mode`) ins Raster bringen, historisch anpassen (moderne Städte, Forste, entwässerte Moore zurück zu Heide und Moor; Vorlage: Kurhannoversche Landesaufnahme, 18. Jh.). `build_webmap.py` bekommt dafür einen Eingang `--landcover`.

### Bewegung auf der Karte

- **Knoten** = Orte und Begegnungen, gesetzt über ihre Kartenposition (`DT_Encounters`: `Lat`, `Lon` → Pixel).
- **Wege** = Graph aus Linien zwischen Knoten. Reisedauer = Weglänge × Geländefaktor des überwiegenden Bodentyps (Moor langsam, Heide normal, Wege schnell).
- **Ley-Teleport** springt zwischen aktivierten Ley-Knoten, ohne den Wege-Graphen.

### Verbindung zum Schlachtfeld

Schlachtfelder sind instanziert, aber **ortsgebunden**: Beim Kampfstart zählt die Kampagne die Bodentypen im Umkreis des Knotens (z. B. 60 % Moor, 30 % Heide, 10 % Wald) und übergibt sie als Bodenmix an den Schlachtfeld-Generator. Ein Kampf im Pietzmoor ist so auch auf dem Hex-Feld ein Moor. Die Zuordnung Kartentyp → FloorType ist naheliegend (Heather → Heather, Bog → Bog usw.), weil beide dieselben Texturen nutzen.

**Schnittstelle Kampagne → Kampf** bekommt dafür `GroundMix` (Bodentyp → Anteil) und `TimeOfDay`.

### Nächste Schritte

1. Echtes Höhenmodell einspielen (Schritte 1–3) – behebt Harz-Plateau und dunkle Ecken
2. Landbedeckung statt Heuristik; eigene Waldtextur
3. Wege-Graph und Reise, Knoten anklickbar
4. Fog of War und Gefahrenskala als Maske im Gelände-Shader
5. Flüsse als Linien (Gewässerdaten) – das Flussnetz ist auch Spielmechanik
6. Optional: zweiter, gröberer Gitterring für sehr flache Kamerawinkel (Clipmap), falls der Horizont zu grob wirkt

---

## Tile-System (Schlachtfelder)

*Seit 02.11.2026 gilt das Hex-Tile-System **nur noch für die instanzierten Schlachtfelder**. Die Kampagnenkarte ist eine Landschaft (siehe Weltkarte).*

### Hex-Grid Koordinatensystem

- **Axial-Koordinaten** (Q, R) für Flat-Top Hexagone
- Ursprung bei (0,0) unten links, alle Koordinaten positiv (0 bis Width-1, 0 bis Height-1)
- Distanzformel: `max(|ΔQ|, |ΔR|, |ΔQ+ΔR|)`
- Effiziente Reichweiten-Eingrenzung: erst rechteckiger Bereich (max Q±range, R±range), dann Hex-Distanz, dann ggf. Kegelfilter
- Schlachtfeldgrößen variabel je nach Knotentyp (12x12 Dorf, 16x16 Hansestadt, 20x20+ Belagerung)

### HexToWorld Formel (Flat-Top)

```
X = Q * HexSize * 1.5
Y = R * HexSize * sqrt(3) + (Q ungerade ? HexSize * sqrt(3) * 0.5 : 0)
```

**Wichtig:** Q-Offset (0.866) wird nur in Y addiert wenn Q ungerade ist (per Modulo 2). Nicht in X.

### Enums

*(Pseudo-Code.)*

**FloorType** (28 Werte):

```
enum FloorType {
    // Natural
    DryEarth, WetEarth, GrassShort, GrassTall, Heather,
    Sand, Mud, Swamp, Bog, Ice, RawStone, Gravel,
    // Water
    ShallowWater, DeepWater, PoisonousSwamp,
    // Fortified / paved
    Cobblestone, Sandstone, WoodDeck, ClayFloor, Straw,
    // Sacred
    HolyGround, DesecratedGround, PaganGround, RuneGround, GraveyardGround,
    // Interior
    StoneFloor, WoodFloor, CellarFloor
}
```

*Entfernt gegenüber früherem Entwurf: Snow, WoodPlanks, Ash, BloodSoakedEarth, SealedGround.*

**EdgeType:**

```
enum EdgeType {
    Open,             // passable, free sight
    Cover,            // blocks movement, partial sight (shoot over)
    Wall,             // blocks movement and sight
    WallDestructible, // like Wall, but can be torn down by special units
    WallTransparent   // blocks movement, free sight (e.g. window)
}
```

**Zerstörbare Wände (WallDestructible):**
- Effektiv 1 HP, aber durch Fähigkeits-Gate geschützt: nur Einheiten mit passender Fähigkeit (Riese, Katapult o.ä.) können sie einreißen, dann sofort.
- Kein HP-Zähler nötig – nur der Enum-Typ plus ein temporärer "zerstört"-Zustand.
- **Heilung über Zeit:** Zerstörung wird in einer dynamischen Schicht gespeichert (z.B. `{ Koordinate+Kante: Zerstörungstag }`). Nach einem (noch zu definierenden) Zeitraum gilt die Wand wieder als heil, der Eintrag wird verworfen. Lazy-Auswertung beim Laden statt aktivem Reparatur-Timer.
- Statische Karte sagt "hier ist eine zerstörbare Wand" (Enum), dynamische Schicht sagt "gerade kaputt seit Tag Y". Beide Schichten getrennt halten.

**TriggerType** (wann eine Fähigkeit auslöst):
```
enum TriggerType {
    Active, OnDamageTaken, OnDamageDealt, OnDeath,
    OnAllyDeath, OnTurnStart, OnTurnEnd, Passive
}
```

**StatusEffect:**
```
enum StatusEffect {
    None,
    Poisoned, Burning, Bleeding, Stunned, Slowed, Hasted,
    Shielded, Enhanced, Cursed, Regeneration, Marked,
    Confused     // neu: Bewegung in zufällige Richtung (Irrlicht)
}
```

**Ability:** Kein Enum mehr – Fähigkeiten sind Zeilen in `DT_Abilities` (siehe Einheiten-Datenstruktur → Fähigkeiten).

**AreaPattern** (Form des Wirkungsbereichs auf dem Hex-Grid):
```
enum AreaPattern { SinglePoint, Radius, Ring, Cone, Line, VShape }
```

**EffectType** (was eine Fähigkeit/ein Effekt bewirkt):
```
enum EffectType { Damage, Heal, ApplyStatus, Stun, Push, Teleport, Summon, ModifyTerrain }
```

**TargetType:**
```
enum TargetType { Self, Ally, Enemy, AllAllies, AllEnemies, Ground }
```

**Faction:**
```
enum Faction {
    Undead,      // der Lich (Spieler)
    Hanse,       // freie Handelsstädte (weltlich)
    Guelphs,     // Welfen-Dynastie (weltlich)
    Clergy,      // Klöster, Bischöfe (geistlich)
    Witches,     // Hexenzirkel (heidnisch-magisch)
    WodanCult,   // heidnischer Wodan-Kult (heidnisch-magisch)
    Spreewald,   // Spreewald-Geister (heidnisch-magisch)
    Wattenmeer,  // Wattenmeer-/Küstenmächte (heidnisch-magisch)
    HeathSpirits // Moor- und Heidegeister: Irrlichter, Moorgeister (Naturwesen, Heide)
    // Zukunft: Askanier (Dynastie Brandenburg/Sachsen – weltlich)
}
```
*Paletten pro Fraktion: siehe Einheiten-Visualisierung → Fraktions-Paletten.*

### TileInformation

```
class TileInformation {
    Q, R            : int          // hex coordinates (axial)
    Height          : int          // 0-3 elevation
    FloorType       : FloorType
    Object          : ref MapObject?   // null = empty
    OccupyingUnit   : ref Unit?        // null = empty
    Corpse          : ref Corpse?      // null = keine Leiche (neu, für Leichen-Qualität)
    Highlight       : HighlightState   // UI feedback, one per tile
    Edges           : Array<EdgeType>  // fixed order: 0=N,1=NE,2=SE,3=S,4=SW,5=NW
}
```

**Highlight** ist UI-Feedback (HighlightState-Enum: None/Movement/Attack/Selected/Path), kein bool. Konkrete Farben erst beim Rendern, nicht im Datenmodell.

**Corpse** belegt das Tile nicht (begehbar), wird aber für Ernte und Hover-Info gebraucht.

**Wahrnehmung (Sicht/Hören/Geruch) NICHT am Tile speichern.** Eine Einheit erzeugt Wahrnehmung (Blickrichtung + Sichtkegel + Sinnesradien); welche Tiles sie wahrnimmt, wird aus Position + Richtung + SightRange/HearRadius/SmellRadius berechnet. Liegt an der Einheit, nicht am Tile – löst Überlappung mehrerer Einheiten automatisch und vermeidet ständiges Zurücksetzen von Tile-Zuständen.

**Edges als Array** (statt 6 benannte Felder) mit fester Richtungsreihenfolge – Index passt zu Nachbar-Offset gleicher Richtung, gut für Pathfinding-Iteration.

### Asymmetrische Kanten

Jedes Tile definiert seine 6 Kanten unabhängig. Eine Kante kann von zwei Seiten unterschiedliche Eigenschaften haben (z.B. Schießscharte: innen Open, außen Wall). Beim Auslesen beide Kanten prüfen, restriktivere gewinnt für Bewegung.

### MapObject

Geländebelegende Objekte wie Häuser, Türme, Ruinen.

```
class MapObject {
    ObjectName : string
    Footprint  : Array<TileModification>
    VisualMesh : Mesh           // pivot at anchor tile (bottom-left)
}
```

**Wichtig:** Wenn `Object != null` auf einem Tile, überschreibt das Object die FloorType-Werte (MoveCost, Edges etc.). Man tritt nicht in den Sumpf, wenn man im Haus läuft.

### TileModification

Pro Tile, das ein MapObject belegt:

```
struct TileModification {
    RelativeOffset    : (int, int)   // (deltaQ, deltaR) from anchor tile
    OverrideFloorType : FloorType?   // null = leave unchanged
    Height            : int
    MoveCost          : float
    AreaEffectType    : PowerType
    AreaEffectValue   : int
    EdgeN, EdgeNE, EdgeSE,
    EdgeS, EdgeSW, EdgeNW : EdgeType
}
```

Objekte tragen ihren Footprint selbst. Beim Platzieren werden alle betroffenen Tiles automatisch modifiziert. Notwendig für prozedurale Karten-Generierung. Anker = untere linke belegte Hex (x00). Offsets werden axial auf die Anker-Koordinate addiert; bei axialen Koordinaten gibt es keine Versatz-Asymmetrie zwischen geraden/ungeraden Spalten.

**Hinweis Hex-Layout:** Ein "2x3" Haus belegt auf einem Hex-Grid 7 Tiles, nicht 6, wegen versetzter Spalten.

### Tile-Bauplan (Visuals)

Pro FloorType zwei Meshes:
- **Basis-Mesh:** Bodenplatte (Stein, Erde, Gras-Textur)
- **Deko-Mesh:** Vegetation, Steine, Halme

Wenn ein MapObject auf dem Tile steht, wird nur Basis-Mesh gespawnt, Deko weggelassen.

**Deko-Höhe begrenzen:** Gras/Heidekraut-Deko max. 30 cm hoch, damit Sockel und Füße von Size-1-Einheiten nicht verdeckt werden. Ausnahme: GrassTall und Schilf (gewollte Sichtblockade, dann Sockel-Rand über die Deko gerendert).

### Rendering: Instanzierung

Bei 256+ Tiles ist ein eigenes Objekt pro Tile zu teuer. Stattdessen **ein instanziertes Mesh pro FloorType** (Basis) und eines pro Deko-Art; jedes Tile ist eine Instanz mit eigener Position und Drehung. Im Spiel erledigt das `TileRenderer`.

---

## Schlachtfeld-Ankunft & Stealth-Phase

Schlachten beginnen nicht mit "Spieler rechts, Gegner links, kämpft". Der **Ankunftsmodus** prägt die Ausgangslage und ist das Herz des taktischen Beginns.

### Ankunftszustände

| Zustand | Bedeutung |
|-|-|
| **Standard** | Eigene Einheiten kommen am Kartenrand (Weg-Ende), Gegner verteilt auf Positionen |
| **Überraschung (Spieler überrascht Feind)** | Einheiten kommen tiefer ins Feld, Gegner passiv/stehend bis zur Entdeckung |
| **Hinterhalt (Feind überrascht Spieler)** | Gegner in besserer Position, teilweise verdeckt, Spieler mit Einschränkungen im ersten Zug |
| **Vorwarnung** | Gegner alarmiert, in Stellung (Schanzen, Formation), aber Spieler nähert sich regulär |

### Was den Zustand bestimmt

- **Wind-Richtung:** Untote stinken. Gegen den Wind = erkannt, mit dem Wind = versteckt.
- **Armee-Zusammensetzung:** Geister lautlos, Fleischriesen laut/auffällig
- **Tageszeit:** Nacht gibt Stealth-Bonus
- **Anführer-Skills:** z.B. "Schattenmantel" → Stealth-Bonus
- **Gegner-Typ:** Elfen/Waldwesen sensibel, schlafende Bauern einfach zu überraschen
- **Gelände:** offenes Feld vs. dichter Wald / Nebel

Wird **vor dem Kampf** automatisch berechnet. Spieler bekommt Info-Meldung ("Der Wind steht günstig. Bauern schlafen. Überraschung möglich!") und sieht dann das Ergebnis auf dem Feld.

**Windrichtung sichtbar:** Wehender Partikel-Nebel über dem Feld und ein Wind-Pfeil am Bildschirmrand, damit die Geruchs-Mechanik nachvollziehbar bleibt.

### Stealth-relevante Einheiten-Werte

Jede Einheit hat neben Kampf-Werten (HP, Angriff, Bewegung, Initiative) auch **Stealth-Dimensionen**:

- **Größe (`Size`, 1–4):** Skelett = 1, Ghul/Todesritter = 2, Fleischriese = 4 – beeinflusst Sichtbarkeit
- **Lautstärke (`NoiseLevel`, 0–4):** Geräusch-Radius bei Bewegung
- **Geruchsbildung (`ScentLevel`, 0–4):** Wie stark die untote Aura ausströmt (Entdeckungsradius gegen Lebewesen)

Geister sind in allen drei Werten extrem niedrig → Stealth-König. **Ausgleich durch Nachteile an anderer Stelle:** weniger HP, teuer in Seelen (selten), ineffektiv gegen Klöster/geweihte Gegner, viele Terrain-Boni nicht nutzbar.

### Stealth-Phase

Wenn der Zustand es erlaubt, beginnt der Kampf im **Schleich-Modus**:

- Gegner stehen still (keine Patrouillen – bewusste Design-Entscheidung gegen Micromanagement)
- Sichtlinien-basiert: Solange kein Gegner dich sieht, bleibt Stealth aktiv
- **Deckung** blockiert Sicht (Wand-Kanten-Mechanik greift hier direkt)
- **Höhenunterschiede** beeinflussen Sicht (höher = besser sehen, aber auch selbst besser sichtbar)
- **Einheitengröße:** Fleischriese kann sich schwer verstecken → Größensystem bekommt Bedeutung
- **Geräusch-Radien:** Rennen/Nahkampf alarmiert Umgebung, Schleichen nicht

**Darstellung:** siehe Einheiten-Visualisierung → Zustands-Darstellung (Sichtkegel-Decals, „?" / „!"-Stufen, Hidden-Look). Beim Planen eines Zugs zeigt die Pfad-Vorschau Felder, auf denen die Einheit entdeckt würde, rot gestrichelt.

### Übergang zum Rundenkampf: Überraschungsangriff

**Auslöser:** Eine eigene Einheit ist in Angriffsreichweite eines Gegners **und** noch unentdeckt → Spieler kann zuschlagen. Der Angriff selbst startet den Kampf.

Zwei gleichzeitige Effekte bei erfolgreicher Überraschung:

1. **Surprise-Schlag:** Die auslösende Einheit greift an, *bevor* irgendwer anders handelt (Freiangriff)
2. **Initiative-Bonus für alle eigenen Einheiten:** Die Reihenfolge der ersten Kampfrunde ist nach oben verschoben – aber Initiative-Werte einzelner Einheiten zählen weiter mit. Zombies (langsam) profitieren begrenzt, Irrwische (schnell) sind sowieso zuerst dran.

**Taktische Konsequenz:**
- Positionierung in der Stealth-Phase ist entscheidend – möglichst viele Einheiten in Reichweite bringen
- Wahl des Auslösers: schneller Burst-Angriff vs. schwacher Anfangs-Angreifer?
- Langsame Masseneinheiten wie Zombies hinten lassen ist okay – sie kommen später dran, aber sie kommen
- Thematisch stimmig: Schnelle fiese Einheiten nutzen Überraschung, träge Masse schleicht nicht

### Kampfszenen-Beispiele

- **Bauernhof:** Freies Feld, Haus/Scheune als Deckung, Zaun. Bauern am Ochsenkarren. Leicht zu überraschen.
- **Dorf:** Häuser, Gassen, Brunnen. Verstreut. Stealth möglich, aber viele Sichtlinien.
- **Burg/Turm:** Definierte Verteidigungsanlagen, Wachen an festen Positionen. Schwer zu überraschen, später evtl. Belagerung.
- **Hexenzirkel auf Lichtung:** Mystische Gegner, evtl. immun gegen Stealth (*spüren* Untote). Keine Deckung.
- **Moor:** Unsichtbar für beide, aber gefährlich (versinken). Heimspiel für Irrlichter/Moorgeister.
- **Hügelgrab-Ruine:** Innenräume, enge Gänge, Höhenunterschiede, dichte Deckung.

### Koop-Kampagne (Plan 09.11.2026, Stufen 1–5 umgesetzt)

Zwei Spieler in einer Kampagne. Entscheidungen (Kevin, 09.11.2026):

- **Zeit:** Jede aktive Aktion (Reise, Rast, Bau, Portal) kostet Zeit. Eine zweite Aktion, die zur gleichen Zeit läuft, kostet keine zusätzliche. Umsetzung siehe Stufe 3.
- **Vorräte getrennt:** Jeder hat eigene Leichen, Knochen, Seelen, Wissen und eigenes Kommando. Beute und Einkommen gehen an den, der den Ort erobert hat.
- **Kämpfe:** Nur der Beteiligte kämpft (auf seinem Rechner), der andere spielt weiter.
- **Verbindung:** PeerJS (WebRTC, der öffentliche PeerJS-Dienst vermittelt nur den Raumcode), lokal zum Testen über BroadcastChannel (zwei Fenster im selben Browser).
- **Rollen:** Gastgeber führt den Lich und rechnet die Welt. Gast wählt beim ersten Beitritt seinen Kommandeur (alle außer dem Lich: Nekromant, Todesritter, Ahnen) und startet am Hügelgrab mit demselben Heer (12 Ghule, 8 Skelette) und denselben Vorräten wie der Lich.

Stufen:

1. **Verbindung** (umgesetzt): Menü → Koop-Spiel, Raumcode (5 Zeichen), Gast sieht die Welt des Gastgebers live; Gast speichert nicht in seine eigenen Stände; Anzeige unten „⚭ Koop CODE: verbunden“.
2. **Eigenes Heer und Befehle** (umgesetzt): Beim Beitritt bekommt der Gast einen Nekromanten mit 8 Skeletten und 6 Ghulen am Hügelgrab und eigene Vorräte (Startwerte, ohne Wissen). Er rekrutiert (an seinem Standort), baut im gemeinsamen Hügelgrab, kauft Verbesserungen und reist (Befehl + „Los“) mit seinen Vorräten; der Gastgeber führt die Befehle aus und verteilt den Stand. Beute aus Kämpfen seines Heers geht an ihn. Technik: Das Heer des Gasts ist eine Expedition `coop`; der Gast sieht die Kampagne „getauscht“ (sein Heer als Hauptarmee, der Lich als Expedition), der Gastgeber tauscht kurz, um einen Befehl auszuführen. Vorerst noch nicht für den Gast: Rasten, Ley-Sprung, Inventar, eigene Expeditionen; Kämpfe seines Heers spielt noch der Gastgeber (Stufe 4).
3. **Eigene Uhren** (umgesetzt): Jeder Spieler hat eine eigene Uhr, die Weltzeit ist die spätere der beiden. Eine Aktion (Reise, Marsch, Rast, Kampf, Portal, Ley-Sprung, Todesfrist) läuft ab der Uhr ihres Spielers; nur der Teil, der über die Weltzeit hinausgeht, lässt die Welt weiterlaufen (Trupps, totes Land, Einkommen, Bauten). Wer zurückliegt, hat „freie Zeit“ und kann sie nutzen, ohne dass die Welt weiterläuft – so kostet eine zweite, gleichzeitige Aktion nichts. Niemand muss warten. Kein Deckel (Kevin, 11.11.2026): Wer mehr Aktionen gemacht hat, liegt vorn und bestimmt die Zeit, bis der andere aufgeholt hat. Anzeige bei beiden unten: „⚭ Koop · du 4 Std. vorn“ bzw. „Mitspieler 4 Std. vorn“ oder „gleichauf“, Tooltip mit Erklärung. Der Gast kann jetzt auch rasten. (Abweichung von der ersten Planung „Weltzeit = frühere Uhr“: so muss keiner auf den anderen warten.)
4. **Kämpfe des Gasts auf seinem Rechner** (umgesetzt): Greift der Gast an oder gerät sein Heer auf dem Marsch in einen Hinterhalt, läuft der Kampf bei ihm (sein Heer kämpft wie eine Expedition, Anführer Nekromant). Der Gastgeber spielt weiter; Stände, die währenddessen kommen, wartet der Gast ab. Danach schickt der Gast Vorher und Nachher, der Gastgeber übernimmt nur die Änderungen: Besitz der Orte, Bedrohung (als Differenz), Erholung, Inventar und andere Listen (vereinigt), neue Chronik-Einträge, Heer und Vorräte des Gasts; die Kampfdauer läuft über die Uhr des Gasts. Fällt sein ganzes Heer, erhebt sich sein Anführer im Hügelgrab neu. Bei einem Hinterhalt bleibt sein Heer am Startort stehen, die anderen Armeen marschieren weiter.
5. **Chat, Wiederverbinden, Speichern** (umgesetzt): Enter öffnet im Spiel ein Chatfeld (auch im Kampf); Nachrichten erscheinen beim anderen 8 s mit Blinken der Koop-Anzeige, die letzten stehen im Koop-Fenster. Die Kampagne behält ihren Raumcode (`coopCode`), der Gast merkt sich den letzten Code; bricht die Verbindung ab, versucht der Gast 5-mal im Abstand von 6 s, wieder beizutreten. Heer, Vorräte und Uhr des Gasts stecken im Spielstand des Gastgebers; ist der Gast nicht da, bleibt sein Heer stehen (der Gastgeber kann es nicht führen).
6. Gemeinsame Kämpfe am selben Ort (jeder steuert seine Einheiten).

**Beitritt nur mit Zustimmung (18.11.2026):** Jeder Spieler gibt sich im Koop-Fenster einen Namen. Will jemand beitreten, fragt das Spiel den Gastgeber („Anna möchte deinem Koop-Spiel beitreten – Zulassen / Ablehnen“); bis dahin erreicht nichts vom Neuen das Spiel. Wer einmal zugelassen wurde, kommt nach einem Verbindungsabbruch ohne neue Frage zurück (Merkmal im Spielstand des Gastgebers und im Browser des Gasts). Ein verbundener Gast wird nur ersetzt, wenn der Gastgeber zustimmt. Namen stehen im Chat und in den Meldungen. Bewusst nicht: längere Raumcodes, Prüfung der Kampfergebnisse des Gasts (man spielt nur mit Leuten, denen man vertraut). Fremde Bibliotheken: PeerJS wird mit Prüfsumme geladen.

### Mauern, Belagerung, Gebäude (umgesetzt 04.11.2026)

- **Stadtmauer** (Felder ab 32): Ring aus Stein mit **Wehrgang** (+2 Stufen) dahinter, **Mauertürmen** (+3, jedes 6. Feld und neben jedem Tor), **Treppen** von innen und **geschlossenen Toren**. Schützen und Ballisten stehen auf Wehrgang und Türmen. Wer auf dem Wehrgang direkt hinter der Mauer steht, sieht und schießt darüber (und hat Deckung); sonst nimmt die Mauer die Sicht.
- **Palisade** (kleinere Städte): Holzring mit Lücken.
- **Brechbare Kanten** mit Lebenspunkten:

| Kante | LP | Belagerung | andere |
|-|-|-|-|
| Stadtmauer | 120 | voll | – |
| Stadttor | 90 | voll | 25 % |
| Palisade | 40 | voll | 50 % |
| Hauswand | 50 | voll | – |

- Belagerung: Rolle SIEGE (Balliste), Größe 4 (Fleischriese, Knochendrache) und Hünenkönig. Schaden = Schaden × Anzahl × Anteil. Fernkampf-Belagerung trifft Kanten in Reichweite und Sicht.
- Fällt eine Stadtmauer, wird der Wehrgang (oder Turm) dahinter zur Trümmerrampe (+1, Kies), die Kante zu Deckung (Trümmer). Krachen alarmiert alle im Umkreis von 8.
- Bedienung: angreifbare Kanten leuchten rot; Klick greift an (auch hinlaufen und angreifen); Tooltip zeigt LP und Schaden.
- Flieger fliegen über Stadtmauer, Tor und Palisade (nicht über Häuser), Geister gehen hindurch.
- **Neue Gebäude:** Scheune, Schmiede, Krug, Kornspeicher, Kreuzgang; geschlossene Blöcke ohne Tür (Bergfried, Steinturm) als Hindernisse, die Umwege erzwingen. Mehr Gebäude je Ort.
- **Kommandeure** (Nekromant, Todesritter, Ahnen) im Kampf: LP ×3 + 2 je erobertem Ort, +10 Seelenschild (18.11.2026 wieder abgeschwächt; vom 11.11. an waren es ×4, +4, +20).
- **Leibwache:** Lich und Kommandeure nehmen 15 % weniger Schaden (bis 18.11.2026: 35 %). Lich-Bonus (18.11.2026 wieder abgeschwächt, vorher je 6 LP, 0,5 Schaden, 2 Seelenschild): je belegtem Kommando-Punkt +0,6 LP, +0,05 Schaden, +0,2 Seelenschild (seit 28.12.2026 alle Kommando-Zahlen ×5, die Wirkung ist gleich); je erobertem Ort +2 LP, +0,25 Schaden, +0,5 Seelenschild. Grund: Der Balance-Test zeigte einen fast unverwundbaren Lich.
- **Flieger** sind von Bodenwirkungen (geweihter Boden, Gelände-Fähigkeiten) nicht betroffen.
- **Geschlossene Gebäude** (Bergfried, Steinturm) sind massive Steinblöcke: unbegehbar für alle (auch Geister und Flieger), sie nehmen die Sicht; niemand wird darin aufgestellt.
- **Ballisten** (Stadtballiste, Balliste): Initiative 2 → 5, damit sie gegen schnelle Geister zum Zug kommen.
- **Rückzug** kostet 25 % jeder Truppe (Lich und Kommandeure entkommen), die Armee bleibt vor dem Ort.
- **Lich oder Kommandeur fällt im Kampf** (neu 18.11.2026, ersetzt die Verwaisten): Der Spieler behält die übrigen Einheiten, die Aura des Gefallenen erlischt. Überlebt auch nur ein Untoter – nach Sieg, Rückzug oder Abzug –, steht der Lich bzw. jeder gefallene Kommandeur und Ahne nach dem Kampf mit halben Lebenspunkten wieder auf. Todesritter-Stapel stehen nicht wieder auf. Fallen alle, erwacht der Lich nach seiner Todesfrist im Hügelgrab. Ein Rückzug gelingt ohne Lich zu Beginn des nächsten eigenen Zugs.

### Abziehen, unerreichbare Gegner, Wasser (umgesetzt 04.11.2026)

- **Abziehen** (statt Rückzug, Taste R): Solange kein Schlag geführt wurde oder kein Gegner erreichbar ist, verlässt die ganze Armee das Feld ohne Verluste und bleibt vor dem Ort stehen. Keine Beute, die Kampfzeit vergeht. Bei Begegnungen unterwegs nicht möglich. Danach gilt der **Rückzug** (zu Beginn des nächsten Lich-Zugs): Die Armee bleibt vor dem Ort stehen, ein Viertel jeder Truppe fällt als Nachhut, Lich und Kommandeure entkommen.
- **Meldung zu Kampfbeginn**, wenn Gegner für keine eigene Einheit erreichbar sind (auch nicht in Reichweite): Hier braucht es Flieger, Geister oder Fernkämpfer. Gewollt: manche Orte verlangen besondere Truppen (später auch geschlossene Mauern, die nur Riesen oder Katapulte brechen).
- **Furten:** Getrennte Landstücke eines Kampffelds werden über den kürzesten Weg durch tiefes Wasser mit seichtem Wasser verbunden.
- **Rungholt bei Ebbe:** Tiefes Wasser wird Watt (Bewegung 1), Schlamm und Priele.
- **Schwimmer:** Wasserleiche, Wassermann, Ertrunkener, Wattjungfrau, Klabautermann, Blanker Hans – Wasser (auch tiefes) kostet sie 1.
- **Fenster:** Fernkämpfer schießen auch auf ein direkt angrenzendes Feld durchs Fenster (Deckung, kein Konter); Nahkampf bleibt blockiert.

### Schleichen 2.0 (umgesetzt 14.11.2026, ersetzt „Alarm schlagen“ vom 04.11.)

**Warum neu:** Bei der alten Fassung startete die Armee auf den kleinen Feldern (156 von 193 Orten) schon in Sichtweite, Entdeckung war ein Schalter, der Alarm lief von selbst weiter, und der Spieler hatte keine Mittel. Messung vorher (Startarmee, 40 Orte): am Tag nur 17 Orte unbemerkt betreten, nachts 31; Abstand zur nächsten Wache 3,9 Felder. Nachher: 40 von 40, Abstand 9,1 (Tag) bzw. 7,2 (Nacht).

**Anmarschzone.** Um jede Siedlung liegt offenes Land: Das Kampffeld ist größer als der Ort (30 Felder bei Orten bis 16, sonst mindestens 40). Die Untoten starten außerhalb jeder Sichtweite.

**Angriffsplan (freischaltbar).** Von Haus aus greifen die Toten aus der Richtung an, aus der sie marschiert sind, und der Wind wird nicht angezeigt. Wer „Windlesen“ lernt (Pfad Schatten, Stufe 1) oder „Windkunde“ erforscht (Wissensaltar), wählt vor dem Angriff die Seite (Kompass mit sechs Richtungen) und sieht den Wind auch im Kampf. Gegen den Wind riecht einen niemand, mit dem Wind trägt der Geruch dreimal so weit. Den Ort zu umgehen kostet eine Stunde je Sechstel. „Bis zur Nacht warten“ ist dort ebenfalls möglich.

**Rollen der Wachen**

| Rolle | Marke | Verhalten |
|-|-|-|
| Posten | • | steht am Rand, blickt nach außen, ruft sofort, wenn er sicher ist |
| Streife | ↻ | läuft einen Ring um den Ort (2 Felder pro Zug), ruft sofort |
| Ruhende | • / z | im Ort, Blick zufällig; nachts und am nebligen frühen Morgen schlafen sie (z): sehen nichts, hören und riechen halb so weit |

Nachts und morgens sind etwa 30–40 % der Gruppen Posten, am Tag die Hälfte. Anführer, Maschinen und Spürer (Priester, Mönche, Kleriker, Heideschwestern, Hexen, Druiden, Heidekönigin, Zwergenkönig; doppelte Hör- und Riechweite) schlafen nie.

**Argwohn 0–100** statt Schalter. 50 = misstrauisch (?), 100 = alarmiert (!). Ohne neuen Reiz sinkt er um 20 pro Runde; unter 50 beruhigt sich die Wache und geht auf ihren Platz zurück.

| Reiz | Argwohn | Regel |
|-|-|-|
| Sicht nah (bis halbe Sichtweite) | +100 | im Kegel, mit Sichtlinie; zählt auf jedem Schritt des Wegs |
| Sicht fern | +60 | Sichtweite je Tageszeit; hohes Gras, Sumpf, Moor −2; Heide, Matsch, Friedhof −1; kleine Einheiten −1, große +1/+2, Geister −1 |
| bleibt in Sicht (Rundenende) | +30 | |
| Gehör | +40 | Radius = Gehör × Lautstärke ÷ 2. Lautstärke = Wert der Einheit × Menge (je Kreatur im Stapel +3 %), **−2 beim Schleichen** (höchstens halbe Bewegung) |
| Geruch (je Runde) | +30 | Radius = Geruch × Wind (1,5 mit, 0,5 gegen) × Geruchswert der Einheit × Menge ÷ 3 |
| Tote gefunden | +60 | gefallene Verteidiger in Sicht; Ghule können sie fressen |
| Kampflärm | +40 | im Umkreis von mindestens 3 Feldern |
| Krachen (Tor, Mauer, lauter Zauber) | 100 | |

**Ankunft (25.12.2026).** Ob ein Ort überrascht wird, hängt von der Armee ab (`ARRIVAL`, `Arrival` in `index.html`). Chance auf „In Aufruhr“ in Prozentpunkten: (Lärm je Untotem × 7,5 + Geruch × 2,75) × Menge, Nacht −15, Morgen −8, Tag +12, Dorf −5, große Stadt +8, wachsame Fraktion +10, Bedrohung × 0,4. Menge (Kevin, 28.12.2026) = 1 + 0,03 je Untotem, also × 1,3 bei 10 und × 1,9 bei 30; Geister zählen nicht mit. Höchstens 95 %. Der allererste Angriff ist immer eine Überraschung.

| Zustand | Wann | Wirkung |
|-|-|-|
| Überrascht | sonst | Schleichphase wie beschrieben |
| In Aufruhr | Würfel nach obiger Chance | alle wach und alarmiert, kein Anschleichen, aber kein Schild und kein Vorsprung |
| Gewarnt | Bedrohung ab 50 % oder Trupp unterwegs | alarmiert, dazu Schild und früher am Zug |

Beispiel Startarmee gegen ein Dorf: nachts 17 %, tags 44 %. Schattenarmee nachts 0 %, 50 Untote tags 65 %, laute Armee mit Kampf-Forschung und 50 Untoten schon nachts 83 %. Die Ortsinfo zeigt die Chance vorher. Messung: `tools/test/arrival.js`.

**Forschung mit Preis (25.12.2026).** Starke Kampfantworten haben einen Nachteil (`price` in `upgrades`), meist Lautstärke oder Geruch. Der Nutzen überwiegt; wer frontal angreift, dem ist der Lärm egal.

**Vier Bilder je Ort (25.12.2026).** Überrascht (`_ahnungslos`) oder in Aufruhr bzw. gewarnt (`_aufruhr`), jeweils bei Ankunft am Tag (`_tag`, 6–18 Uhr) und bei Nacht (`_nacht`). Das ältere Bild eines Paares trägt keine Tageszeit; fehlt eines, erscheint das ältere, sonst das normale Bild. Szenen und Prompts: `design/data/ortsbilder_tageszeit.json` aus `tools/place_times.py`. Orte unter Tage oder unter Wasser (Eisleben, Iberg, Vineta, Hoya, Northeim, Einbeck) haben keine Tageszeit.

**Überraschung und Stille.** Wer nicht alarmiert ist, bekommt einen Überraschungsschlag (+25 %, kein Konter). Fällt der Stapel in diesem einen Schlag, hört es niemand. Überlebt er, ist er alarmiert, und der Kampf macht Lärm.

**Alarmkette.** Der Alarm breitet sich nicht mehr von selbst aus. Posten und Streifen rufen sofort; alle anderen rufen in ihrem nächsten Zug – wer vorher stirbt, hat niemanden geweckt. Ein Ruf weckt alle im doppelten Hörradius (mindestens 3 Felder). Der erste Rufer in der Nähe von Kirche, Kapelle oder Wachturm läuft zur Glocke (🔔); erreicht er sie, ist das ganze Feld wach.

**Misstrauische** gehen zum Ort des Reizes und sehen sich dort um (nicht mehr zur nächsten Einheit).

**Lohn.** Sieg ohne einen einzigen Ruf = „Lautlos“: Die Bedrohung steigt durch diesen Angriff nicht, +25 % Leichen und Knochen. Läutet die Glocke: Bedrohung der Fraktion +10.

**Anzeige.** Argwohn-Balken über der Wache; Kegel gelb (fern, macht misstrauisch) und orange (nah, Alarm); Bewegungsfelder grün = leise, blau = normal; Wegvorschau hell / orange / rot mit Begründung im Tooltip; die Einheitenkarte zeigt Rolle, Sinne und Argwohn.

**Unverändert:** Begegnungen unterwegs – alle alarmiert. Hohe Bedrohung (ab 50) oder ein Trupp derselben Fraktion – gewarnt, alle alarmiert und in Stellung.

Werte: `STEALTH` und `APPROACH` in `index.html`. Testwerkzeug: `tools/test/sneak.js` (spielt ganze Kämpfe mit einem einfachen Bot).
### Spielstile: Merkmale, neue Einheiten, Auren (umgesetzt 15.11.2026)

Ziel: Die Armee soll ausdrücken, **wie** man spielen will. Fünf Richtungen, jede mit eigenen Einheiten, einem Kommandeur und einem Pfad im Skillbaum des Lichs.

| Spielstil | Einheiten | Kommandeur (Aura) | Pfad des Lichs |
|-|-|-|-|
| Schleichen | Nachzehrer, Geist, Totenlicht (lockt), Knochenhexer (Nebel) | Nachtvogt (Schatten) | Schatten |
| Masse statt Klasse | Skelett, Zombie (Schwarm), Knochentrommler | Seuchenvogt, Widukind (Horde) | Flut |
| Klasse statt Masse | Todesritter, Fleischriese, Knochendrache | – | Auslese |
| Schwer, kaum zu töten | Gruftwächter, Todesritter (Schildwache), Fleischriese (zäh) | Gruftfürst, Hünenkönig (Bollwerk) | Bollwerk |
| Beweglich | Leichenhund (zuschlagen und weg), Knochenreiter, Totenjäger (Sturmangriff) | Reiterfürst (Ritt) | Eile |
| Aktive Fähigkeiten | Knochenhexer, Grabdruidin, Gefallene Schwester | Nekromant, Ratsherr (Hexerei) | Hexerei |

**Merkmale** (`traits` der Einheit, Werte in `TRAITS`, Texte in `TRAIT_INFO`):

| Merkmal | Wirkung | Wer |
|-|-|-|
| Meuchler | Überraschungsschlag +100 % statt +25 % | Nachzehrer, Nachtvogt |
| Schwarm | +2 % Schaden je Kreatur über 10 im Stapel, höchstens +40 % | Skelett, Zombie |
| Sturmangriff | +10 % Schaden je gelaufenem Feld, höchstens +50 % | Knochenreiter, Totenjäger, Reiterfürst |
| Zuschlagen und weg | nach Laufen und Angriff noch einmal halbe Bewegung | Leichenhund |
| Schildwache | benachbarte Verbündete −25 % Schaden | Gruftwächter, Todesritter, Gruftfürst |
| Zäh | heilt jeden Zug 10 % der Lebenspunkte | Gruftwächter, Fleischriese |
| Trommler | Billige im Umkreis 3: +15 % Schaden, +1 Bewegung; sehr laut (Lautstärke 4) | Knochentrommler |

**Neue Einheiten:** Nachzehrer (Wissen 2, Leichengrube 1), Knochentrommler (Wissen 2, Knochenwerkstatt 1), Knochenhexer (Wissen 3, Knochenwerkstatt 1; Grabesnebel, Markbolzen), Gruftwächter (Wissen 3, Leichengrube 2), Knochenreiter (Wissen 4, Knochenwerkstatt 2). **Neue Kommandeure** (Totenhalle; erhöhen das Kommandolimit, können Expeditionen führen, stehen dem Koop-Gast zur Wahl): Nachtvogt (Wissen 3), Seuchenvogt (Wissen 4), Gruftfürst (Wissen 6, Totenhalle 2).

**Auren** (`aura` der Einheit, `AURAS`): gelten, solange der Kommandeur im Kampf steht; jede Aura zählt einmal. Fällt er, erlischt sie (außer ein anderer lebender Anführer trägt dieselbe) – was sie zu Kampfbeginn an Lebenspunkten oder Bewegung gegeben hat, bleibt bis Kampfende. Seit 18.11.2026 hat jeder Anführer eine Aura, auch der Lich (Herrschaft) und der Todesritter (Eiserne Zucht).

| Aura | Wirkung |
|-|-|
| Schatten | Lautstärke −1, Geruch halb so weit, Überraschungsschläge +25 % |
| Horde | Billige Untote +20 % Schaden und Lebenspunkte |
| Bollwerk | alle Untoten −15 % erlittener Schaden |
| Ritt | alle Untoten +1 Bewegung, +5 % Schaden je gelaufenem Feld (höchstens +25 %) |
| Hexerei | Fähigkeiten +25 % Wirkung, +1 Energie je Zug |
| Herrschaft (Lich) | alle Untoten +10 % Schaden |
| Eiserne Zucht (Todesritter) | Krieger und Maschinen +15 % Schaden |

**Werkzeuge zum Schleichen:** Der Lich hat „Totenflüstern“ (2 Energie): Wachen im Umkreis 3 des Zielfelds gehen nachsehen, schlagen aber dafür keinen Alarm. Das Totenlicht kann dasselbe („Irrlichtern“, Umkreis 4, ohne Energie). Der Knochenhexer legt „Grabesnebel“: Wer darin steht, wird nur aus 1 Feld gesehen; Fernangriffe in den Nebel −50 %.

**Skillbaum des Lichs** (`skills` in `world_data.js`): sechs Pfade mit je vier Stufen, in Reihenfolge zu lernen. Punkte: 1 zu Beginn, dann 1 + ⌊√(2 × eroberte Orte)⌋ (2 Orte → 3 Punkte, 8 → 5, 32 → 9, alle 192 → 20 von 24). Man kann also nicht alles haben.

| Pfad | 1 | 2 | 3 | 4 |
|-|-|-|-|-|
| Schatten | Windlesen: Angriffsplan mit Seitenwahl und Windanzeige, Lautstärke und Geruch im Rekrutieren | Lautstärke −1, Geruch halb so weit | Überraschung +50 % | Wachen sehen 1 Feld weniger, leise 1 Feld weiter |
| Flut | +50 Kommando | +25 % Leichen und Knochen | Billige +15 % Schaden und LP | +100 Kommando |
| Auslese | Krieger +15 % LP | Krieger +15 % Schaden | Krieger +3 Seelenschild | Krieger +20 % LP und Schaden |
| Hexerei | +2 Energie | Fähigkeiten +25 % | Abklingzeit −1 | Fähigkeiten +25 %, +1 Energie je Zug |
| Eile | Reisen +20 % | +1 Initiative | +1 Bewegung | +5 % Schaden je gelaufenem Feld |
| Bollwerk | +10 % LP | −10 % erlittener Schaden | 5 % Heilung je Zug | Anführer −20 % Schaden, Lich +100 LP |

### Hügelgrab-Fenster: Gebäude, Forschung, Pfade des Lichs (umgesetzt 15.11.2026)

Ein Fenster (Knopf „Ausbau“, Taste B, von überall) mit drei Reitern; jeder Reiter zeigt in einer Marke, ob etwas zu tun ist oder wie viele Tage noch laufen.

- **Gebäude:** Karten statt Textzeilen. Stufenpunkte (● gebaut, gelb im Bau), je Stufe die Einheiten als Marken (unbekannte als „???“ mit dem nötigen Wissen), nächste Stufe mit Kosten und Dauer, Verweis auf die Forschung des Gebäudes.
- **Forschung:** Statt 13 Verbesserungen zum Abhaken gibt es 14 **Fragen mit je zwei Antworten, von denen nur eine gilt** (`researchSlots`, `upgrades[*].slot`). Die Antwort legt fest, wie die Gruppe kämpft – z. B. Knochen: schärfer (+15 % Schaden) *oder* umwickelt (Lautstärke −1); Fleisch: zäher *oder* einbalsamiert (Geruch −2); Geister: schneller *oder* Meuchler. Forschen dauert 1 + Stufe Tage, eine Frage zur Zeit (`c.research`), läuft wie der Bau weiter, während die Armee unterwegs ist. Umentscheiden kostet erneut und ersetzt die alte Antwort.
- **Pfade des Lichs:** der Skillbaum (siehe „Spielstile“), dazu die Auren der bekannten Kommandeure.

| Gebäude | Frage | Antwort A | Antwort B |
|-|-|-|-|
| Knochenwerkstatt 1 | Wie werden die Knochen bearbeitet? | Geschärft: +15 % Schaden | Umwickelt: Lautstärke −1 |
| Knochenwerkstatt 2 | Wie wird das Gerippe gebaut? | Verstrebt: +20 % LP | Leicht: +1 Bewegung |
| Knochenwerkstatt 3 | Was verbessert die Schützen? | Visiere: +20 % Schaden, +1 Initiative | Lange Sehnen: +1 Reichweite |
| Leichengrube 1 | Womit werden die Leichen behandelt? | Kalk und Pech: +20 % LP | Einbalsamiert: Geruch −2 |
| Leichengrube 2 | Wie kämpft das Fleisch? | Fäulnisbiss: +15 % Schaden | Rudeltrieb: Schwarm |
| Leichengrube 3 | Wie wird genäht? | Doppelte Nähte: +10 % LP, +2 Schild | Wucherndes Fleisch: zäh |
| Seelenzwinger 1 | Woran hängen die Seelen? | Seelenbindung: +3 Schild | Hungrige Seelen: +20 % Schaden |
| Seelenzwinger 2 | Was treibt die Geister? | Kalte Flamme: +1 Initiative, +15 % Schaden | Grabeskälte: Meuchler |
| Totenhalle 1 | Wofür steht die Halle? | Banner: +20 % LP, +10 % Schaden | Leibgarde: +6 Schild |
| Totenhalle 2 | Wie wird das Heer gedrillt? | Eiserne Zucht: +1 Magieresistenz | Gewaltmarsch: +1 Initiative |
| Wissensaltar 1 | Was wird aus den Schriften gelernt? | Verbotene Schriften: +5 % Schaden | Anatomie: Überraschung +25 % |
| Wissensaltar 1 | Was verraten die Schriften über das Land? | Windkunde: Angriffsplan mit Seitenwahl und Windanzeige, Lautstärke und Geruch im Rekrutieren | Wegekunde: Reisen +15 % |
| Phylakterium 1 | Was nährt das Phylakterium? | Seelenanker: Lich +40 LP | Seelenquell: +2 Energie |
| Phylakterium 2 | Wonach greift der Lich? | Krone aus Staub: +8 Schaden, +20 Schild | Herrscherwille: +50 Kommando |

Alte Spielstände behalten ihre gekauften Verbesserungen (das sind jeweils die Antworten A).

### Aufforderungen, Spielstil-Filter, Ton, Balance (umgesetzt 15.11.2026)

- **Aufforderungen wie in Civilization:** Sobald wieder gebaut, geforscht oder ein Pfad gelernt werden kann und der Platz frei ist, erscheint unten rechts ein pulsierender Knopf („Bauplatz frei“, „Forschung frei“, „Pfad wählen“) mit leisem Klang. Ein Klick öffnet das Hügelgrab im passenden Reiter; „×“ blendet ihn bis zum nächsten Tag aus (`UI.todoList`, `UI.todo`).
- **Rekrutieren nach Spielstil:** zweite Filtergruppe Schleichen, Masse, Klasse, Bollwerk, Beweglich, Fähigkeiten – abgeleitet aus Merkmalen, Auren und Werten.
- **Ton** (`Sfx`, Werte in `SFX`): Der Wind besteht aus vier Schichten gefilterten Rauschens (Grollen, Körper links und rechts, wandernder Zug, dünnes Pfeifen bei starken Böen); Böen kommen und gehen zufällig. Die Rauschschleife ist 11 s lang und an der Naht überblendet (vorher 2 s, als Pulsieren hörbar). Dazu: Hall und Begrenzer auf allen Effekten, leichte Zufallsabweichung je Treffer, Schritte im Kampf (Knochen klacken, Fleisch tappt, Geister lautlos; laute Einheiten treten lauter), Glocke mit Obertönen, Horn beim Alarmruf, Trommel zum Rundenwechsel, Klang für Sieg und Niederlage, leiser Tick auf Knöpfen, Lautstärkeregler im Menü. Pegel sind gemessen (Wind im Mittel −35 dB, Böen −32 dB, Treffer −28 bis −33 dB, kein Übersteuern), aber nicht nach Gehör abgestimmt.
- **Balance** (`tools/balance_styles.py`): vergleicht Kampfwert je Kommando-Punkt und je Kosten aller Untoten im Spielstand, Merkmale als Faktoren. Danach abgeschwächt: Nachzehrer (LP 14 → 12, Initiative 7 → 6, Schaden 9 → 7), Gruftwächter (LP 38 → 30, Seelenschild 4 → 2), Knochenreiter (LP 22 → 20, Schaden 8 → 7), Nachtvogt (Schaden 9 → 8). Die neuen Einheiten liegen jetzt bei 1,0–1,25 des Durchschnitts (vorher 1,4–1,6).

### Nebel des Krieges auf der Weltkarte (umgesetzt 15.11.2026)

Jedes Feld der Weltkarte ist in einem von vier Zuständen:

| Zustand | Aussehen | Was man weiß |
|-|-|-|
| Nie gesehen | dunkler Schleier, auf der Minimap schwarz | nichts: kein Gelände, keine Orte, keine Bäume und Häuser |
| Horizont (bis zum Doppelten der Sicht) | sehr dunkel | das nackte Land mit Wäldern und Feldern; Orte bleiben unbekannt |
| Erkundet, außer Sicht | blass und abgedunkelt | Gelände und Orte (Name, Fraktion, Typ) bleiben bekannt; Besatzung und Gefahr nicht („Außer Sicht“), Trupps der Lebenden sind nicht zu sehen |
| In Sicht | normal | alles |

**Sicht** haben die Armee des Lichs (auch unterwegs auf der Straße), Expeditionen, das Hügelgrab und jeder eroberte Ort, jeweils 330 Felder weit (`REVEAL_DISTANCE`; seit 28.12.2026 doppelt so weit, passend zur größeren Zoomstufe). Leichenhunde in der Armee sehen 40 Felder weiter, Geister und Totenlichter 60 – das gab es schon, jetzt sieht man es. Wird ein Ort zurückerobert, bleibt sein Umland erkundet, ist aber nicht mehr in Sicht.

**Erkundetes bleibt:** Das gesehene Land wird als Liste von Kreisen im Spielstand gehalten (`c.explored`, Einträge `[q, r, Radius]`; ein neuer Eintrag etwa alle 24 Felder Weg). Alte Spielstände beginnen mit dem, was Hügelgrab, eroberte Orte und Armee jetzt sehen.

**Weltkarte der Nonnen (Kevin, 28.12.2026):** Wer Kloster Ebstorf erobert, findet die Ebstorfer Weltkarte: 700 Felder um das Kloster gelten als erkundet, rund 70 % aller Orte (`specials.ebstorf_karte`, Wert `reveal`).

**Folgen fürs Spiel:** Unbekannte Orte stehen nicht mehr als graue „?“ auf der Karte – man findet sie, indem man an den Rand des Bekannten zieht oder erobert. Reisen geht zu jedem bekannten Ort, auch außer Sicht. Der Kampf selbst hat keinen Nebel.

**Technik:** `Fow` in `index.html` (Werte `FOW`). Eine Datentextur in Viertelauflösung (505 × 396) mit weichen Rändern steuert den Geländeshader, Wasser, Vegetation, Siedlungen und Flaggen (`Fow.patch` hängt den Nebel an fertige three.js-Materialien) sowie die Minimap. Debug-Fenster (F3): „Nebel des Krieges an/aus“.

### Doktrinen: Identität der Fraktionen (umgesetzt 15.11.2026)

So wie der Lich sich für Masse, Tempo oder Schleichen entscheidet, neigt jede Fraktion in eine Richtung. Die Doktrin steht in der Ortsinfo (⚔ unter dem Fraktionsnamen, ausführlich unter „Mehr zum Ort“), in der Bedrohungsliste und zu Kampfbeginn im Protokoll. Sie wirkt auf Besatzung, Wache, Werte und Merkmale der Einheiten, Trupps und die Zielwahl der Gegner-KI.

| Fraktion | Doktrin | Richtung | Wirkung | Was dagegen hilft |
|-|-|-|-|-|
| Welfen | Ritterheer | Sturmangriff | Ritter ×1,5, +15 % LP, Sturmangriff; Bauern ×0,8; Ritter suchen Lich und Kommandeure; Trupps +20 % | Bollwerk, Anführer hinten halten |
| Askanier | Landwehr | Masse | Bauern ×1,3 als ein Haufen (Schwarm); Trupps +30 % größer, ziehen 20 % öfter aus | Flächenschaden, Klasse |
| Grafen | Burgmannen | Bollwerk | Stadtwachen ×1,4, +15 % LP, Schildwache; alle −15 % erlittener Schaden; mehr Posten; Trupps selten (×0,6) | Belagerung, Magie, Geduld |
| Mecklenburg | Schnelle Reiter | Beweglich | alle +1 Bewegung; Ritter ×1,3 mit +1 Initiative und „Zuschlagen und weg“, jagen Schützen und Angeschlagene; Trupps 60 % schneller, 40 % öfter | Schützen decken, Orte besetzen |
| Wettiner | Söldner | Klasse | alle +20 % LP, +15 % Schaden; Besatzung ×0,85 | Masse, Überraschungsschläge |
| Hanse | Nachtwache | Wachsam, Fernkampf | mehr Posten (+20 %-Punkte), eine Streife mehr, 60 % der Ruhenden bleiben nachts wach, Sicht und Gehör +1; Armbrust +1 Reichweite, Balliste +15 % Schaden | nicht schleichen: schnell heran oder Nebel |
| Klerus | Segen | Heilung und Schutz | Heilung +30 %, alle +2 Magieresistenz, +2 Energie | Heiler zuerst, körperlicher Schaden |
| Hexen und Haine | Flüche | Schwächen | Treffer von Hexen verfluchen (50 %, Brockenhexe 75 %); nachts +20 % Schaden; schlafen nie | am Tag angreifen, Fernkampf |
| Wodan-Kult | Wilde Jagd | Sturm in der Nacht | alle +1 Bewegung, Sachsenkrieger und Wilde Jäger mit Sturmangriff; nachts +20 % Schaden; schlafen nie; Trupps 80 % schneller | am Tag angreifen, Engstellen |
| Spreewald | Gewimmel | Schwarm | Lutki ×1,25 als ein Schwarm; Wassermann und Rusalka heilen jeden Zug | Schwarm früh ausdünnen |
| Wattenmeer | Die Flut | Zäh | alle +25 % LP; Ertrunkene ×1,3 und heilen jeden Zug | hoher Einzelschaden |
| Heidegeister | Hinterhalt | Trug | alle +1 Initiative; sobald sie die Toten bemerkt haben (frühestens Runde 2), tauchen weitere Irrlichter und Schwarze Hunde (25 % der Besatzung) im Rücken auf | Nachhut lassen, lautlos bleiben |

Daten: `factions[*].doctrine` in `data/world_data.js` (Felder dort im Kommentar erklärt). Code: `Doctrine` (`garrison`, `apply`, `applyTo`, `ambush`, `raid`), dazu `Campaign.garrisonFor`, `Alarm.assign` (Wache), `Abilities.damageMul`/`heal`/`afterHit`, `Raids.speed`, `EnemyAI` (Zielwahl, Ausweichen nach dem Schlag). Schwärme der Gegner bleiben ein Stapel (`splitStacks(groups, whole)`).

### Wie die Lebenden kämpfen (28.12.2026, vorher „Schwierigkeitsstufen“)

Es gibt keine Stufen mehr (Kevin, 28.12.2026: „Mit den Heimsuchungen brauchen wir die Schwierigkeitsstufen nicht mehr. Mach Schwer zum Standard“). Es gelten immer die Regeln der alten Stufe Schwer, alte Spielstände werden umgestellt. Wer es härter will, nimmt Heimsuchungen.

- **Gegner:** suchen den Todesstoß und den Lich, bündeln Angriffe auf Angeschlagene; Schützen nutzen Reichweite und Deckung und weichen vor Nahkämpfern zurück. +20 % LP, +15 % Schaden, Doktrinen voll.
- **Wachen:** Argwohn ×1,15, sinkt um 12 je ruhiger Runde; jeder, der wach ist, ruft sofort; ein Totenfund bedeutet Alarm; 10 %-Punkte mehr Posten, eine Streife mehr. Zwei Runden nach der Glocke kommt Entsatz (40 % der größten Truppe).
- **Weltkarte:** Trupps 30 % häufiger und 15 % größer, Bedrohung steigt ×1,25, Rückzug kostet 35 % jeder Truppe.

Daten: `living` in `data/world_data.js` (`automatic` = die eigenen Untoten, wenn das Spiel sie nach dem Tod des Lichs führt). Code: `LIVING()`, `Relief`.

### Rüstung nach Bedrohung (28.12.2026)

Besatzungen wachsen nicht von allein (Kevin, 28.12.2026). Je höher die **Bedrohung der Fraktion**, desto mehr Bauern werden durch besser Bewaffnete ersetzt, die Zahl der Männer bleibt dabei gleich. Sinkt die Bedrohung, rüsten sie wieder ab. Lautlose Siege erhöhen die Bedrohung nicht und halten die Gegner schwach.

- **Leichter Schritt** (ab 0 %, bei 80 % vollständig): Bauer → Stadtwache, Kleriker und Heideschwester → Mönch, Druide → Hexe, Wodansrabe → Sachsenkrieger, Lutki → Wassermann, Ertrunkener → Klabautermann. 1471: Bauer → Spießknecht, Armbrust → Büchse, beim Orden Bauer → Grabbruder.
- **Schwerer Schritt** (ab 30 %, bei 100 % höchstens 70 %): Stadtwache → Ritter, Mönch → Ophan, Hexe → Druidin, Irrlicht → Moorgeist, Sachsenkrieger → Wilder Jäger, Wassermann → Mittagsfrau, Klabautermann → Wattjungfrau. 1471: Spießknecht → Ritter, Balliste → Feldschlange, Grabbruder → Grabritter.
- **Verstärkung** wie bisher: je volle 25 % Bedrohung vier Mann, aber keine Bauern mehr.
- Trupps ziehen mit denselben Waffen aus. Der eigene Angriff rüstet den angegriffenen Ort nicht mehr sofort auf: Es kämpft die Besatzung, die das Ortsfenster zeigt.

Daten: `arms` in `data/world_data.js` und `tools/eras/1471.js`. Code: `Arms`. Ortsfenster: Zeile „Rüstung“.

### Story-Bilder (umgesetzt 18.11.2026)

Was die Spielgrafik nicht zeigen kann, erzählen **Vollbild-Bilder mit Erzähltext** (Dürer-Stil, Chronisten-Ton). Die Bilder sind 21:9 und erscheinen wie im Kino mit schwarzen Balken; das Bild zoomt langsam, der Text steht unten; Klick, Leertaste oder Enter blättert, Esc überspringt. Die Zeit (Reisen, Trupps) steht still, solange ein Bild offen ist. Jede Szene erscheint einmal pro Feldzug; Menü → „Bilder der Chronik“ zeigt die gesehenen noch einmal und schaltet die Bilder ab. Fehlt eine Bilddatei, zeigt das Spiel einen gezeichneten Platzhalter mit dem Titel.

| Szene | Wann | Bilder |
|-|-|-|
| Das Erwachen | Spielstart („Erwachen“) | Kalkberg 1371, Hügelgrab bricht auf, der Lich steigt heraus |
| Die erste Ernte | erste Eroberung | 1 |
| Heiliger Boden | erster Angriff auf ein Kloster oder eine Kirche | Seraph schmettert Licht auf einen Zombie |
| Vor den Mauern | erster Angriff auf eine Stadt ab Größe 32 | Sturmleitern aus Gebein |
| Jeder Ort (192, Kevins Wunsch 18.11.) | erster Angriff auf diesen Ort | je ein Bild; Hamburg, Lüneburg, Magdeburg, Rungholt, Kyffhäuser, Spreewald, Brocken mit Wahrzeichen-Bild, die übrigen 185 (`ort_<id>`) folgen |
| Jedes Artefakt (12) | beim Fund | `artefakt_<id>` |
| Jeder Kommandeur (7) | 4 Ahnen beim Erwecken, Nachtvogt/Seuchenvogt/Gruftfürst beim ersten Rekrutieren | `kommandeur_<id>` |
| Das Phylakterium | der Lich fällt zum ersten Mal | 1 |
| Die Lebenden | erster Trupp der Lebenden | 1 |
| Das Bündnis | Bündnis der Lebenden | 1 |
| Die alten Mächte | erstes Pantheon fällt | 1 |
| Erinnerungen (3) | nach 4, 10 und 18 eroberten Orten, Rest vor dem Endkampf | `erinnerung_fuerst`, `erinnerung_sieben`, `erinnerung_bann` |
| Der Gipfel | Brocken erobert | 1 |
| Die letzte Glut | Ende „Schweigen“ | 2 |
| Der Fürst der Heide | Ende „Den Namen aussprechen“ | 1 |
| Sein Name (fünf Szenen) | Orte der Bruchstücke erobert | je 1 |

Vor einem Kampf spielt erst das Bild des Orts, danach – falls noch nicht gesehen – die passende Regel-Szene (Heiliger Boden, Vor den Mauern). Die Galerie zeigt nur gesehene Bilder und zählt mit („7 von 220“).

Daten: `story` in `data/world_data.js` (Auslöser `on`: Ereignis, `battle` mit `at` = Ort oder Regel `type`/`minSize`/`faction`, `artifact`/`commander` mit `at` = Schlüssel). Code: `Story` in `index.html` (`play`, `on`, `beforeBattle`, `gain`, `gallery`). Bilder: `assets/story/`, Prompts in `design/ui_bilder.md` Abschnitt 0.

---

## Mythologie-Wissen als Belohnung

- Besiegte Mythologie-Gegner liefern **Wissen/Erkenntnisse**, die in die Basis zurückgebracht werden
- Wissen schaltet neue Gebäude, Einheitentypen oder Upgrades frei
- Das Phylakterium "lernt" die Mythologie – deine Skelette lernen neue Tricks
- Bleibt thematisch kohärent: Deine Armee ist und bleibt untot, aber bereichert durch gelernte Magien/Techniken

### Gestaffelte Freischaltung

| Stufe | Anforderung | Belohnung |
|-|-|-|
| Grund | 1 Exemplar getötet | Schwache untote Version der Einheit produzierbar |
| Voll | 5–10 Exemplare getötet | Voll-Version + Spezialfähigkeit |
| Elite | Boss/Anführer besiegt | Elite-Variante oder Gebäude-Freischaltung |
| Pantheon | Komplettes Mythen-Set besiegt | Synergien, Spezialgebäude (z.B. "Nordische Halle") |

**Visuell:** Untote Versionen nutzen das Original-Mesh mit Undead-Palette (siehe Fraktions-Paletten). Stufen sichtbar machen: Grund = stark verwest, Voll = vollständig, Elite = zusätzliche Knochen-Rüstung / Krone. Spart Modellierungsaufwand und erzählt die Eroberung.

### Magien als Einheiten-Fähigkeiten

- **Passive Fähigkeiten:** Grundeigenschaften (Bewegung, Angriff, HP, Schadenstyp)
- **Aktive Fähigkeiten:** Einmal pro Kampf, mit Cooldown oder Mana-Kosten
- **Pantheon-Magien:** Globale Effekte, wenn Einheiten einer Mythologie zusammen kämpfen

Beispiele:
- *Nöck (aktiv):* "Sog ins Moor" – feindliche Einheit wird auf Wasserfeld gezogen, verliert HP
- *Irrlicht (passiv):* Feinde auf Nachbarfeldern bewegen sich in zufällige Richtung
- *Valkyre (aktiv):* "Letzter Atemzug" – gefallene eigene Einheit gibt noch einen Angriff ab

Die untoten Versionen **erben die Magien**, werden aber kälter/böser in der Ausführung.

### Uhrzeit auf der Karte (umgesetzt 04.11.2026)

- Die Kampagne hat eine Uhrzeit. Reisen laufen stundengenau (rund um die Uhr marschiert); die Ortsinfo nennt Dauer und **Ankunft mit Uhrzeit und Tageszeit** („3 Tage 8 Std. · Ankunft 4. Mai 1371, 16 Uhr (Abend)“). Kopfzeile und Reiseanzeige zeigen die Uhrzeit.
- Tageszeiten: Nacht 22–4 Uhr, Morgen 4–10, Tag 10–16, Abend 16–22. **Kämpfe beginnen zur aktuellen Tageszeit** (die Wilde Jagd weiterhin nachts); Kampfrunden (2 Std.) laufen auf der Uhr weiter.
- **Rasten** (Knopf unten rechts): bis Nacht, Morgen, Tag oder Abend bzw. 6 Stunden warten – so lässt sich ein Angriff in der Nacht planen.
- Mehrere Armeen mit „Los“ ziehen weiterhin in ganzen Tagen.

### Besatzungen, Kosten, Orte auf der Karte, Armee-Ansicht, Runden (umgesetzt 04.11.2026)

- **Besatzung zurücklassen:** An einem eroberten Ort (Lich vor Ort) können Untote zurückbleiben (Platz: Dorf 8, Ort 12, Stadt 20, große Stadt 32). Sie zählen nicht zum Kommando des Lichs. Erreicht ein Trupp den Ort, kämpft die Besatzung automatisch (Verteidiger +25 % Schaden durch die Mauern); hält sie, bleibt der Ort untot. Trupps meiden Orte, deren Besatzung deutlich stärker ist als sie selbst. Karte: 🛡 und Anzahl am Ortsnamen.
- **Seltene Einheiten stärker:** Untote, die Wissen brauchen, bekommen +5 % Lebenspunkte, Schaden und Seelenschild je Wissenspunkt (höchstens +60 %), Pantheon-Einheiten weitere +10 % (Knochenschleuderer +10 % … Knochendrache +70 %). Angewendet beim Export in `gen_data.py` (`rarityBonus`), die CSV behält die Grundwerte.
- **Verbesserungen in Gebäuden:** Jedes Gebäude bietet einmalig kaufbare, dauerhafte Verstärkungen für eine Gruppe von Untoten (ab der jeweiligen Gebäudestufe): Knochenwerkstatt (Knochen-Untote Schaden/LP, Fernkämpfer), Leichengrube (Fleisch-Untote LP/Schaden/Seelenschild), Seelenzwinger (Geister Schild, Initiative), Totenhalle (Anführer, alle +1 Magieresistenz), Wissensaltar (alle +5 % Schaden), Phylakterium (Lich LP, Schaden, Schild). 13 Stück, Werte `upgrades` und `unitGroups` in `world_data.js`. Wirken im Kampf und in der Armee-Ansicht.
- **Kosten:** Leichen ×3, Knochen ×2,5 gegenüber vorher (Ghul 3 Leichen, Skelett 300 Knochen); mit dem Startvorrat liegt das Kommando nicht mehr sofort am Limit.
- **Orte als Bild:** Häuser, Mauern, Türme und Kirchen je nach Größe; Klöster als Kirche mit Häusern (große mit Mauer), mythische Orte als Steinkreis mit Dolmen, das Hügelgrab als Hügel mit Steinen. Flagge in der Farbe des Besitzers, eroberte Orte grau. Alle Orte in zwei zusammengefassten Meshes (lebend / tot) für die Leistung.
- **Armee-Ansicht:** Karten mit Portrait, Anzahl, Lebensbalken und Werten je Kreatur (❤ LP, ⚔ Schaden, Reichweite, 👣 Bewegung, ⚡ Initiative, ⛨ Seelenschild). Der Lich zeigt seine Kampfwerte mit allen Boni und seine **Stufe** (1 + eroberte Orte).
- **Runden:** Die Initiative-Leiste zeigt 12 Züge voraus mit Trennern „Runde N“; zu Beginn jeder Runde erscheint groß „Runde N“ mit der Tageszeit; die Rundenzeile nennt, in wie vielen Zügen die nächste eigene Einheit dran ist.

### Animationen und Zeitskala (umgesetzt 04.11.2026)

- **Animationen** (prozedural, die Figuren haben kein Skelett): leichtes Atmen bzw. Schweben im Stand, schwer angeschlagene Stapel schwanken und sacken ab; Ausholen vor jedem Angriff (zurücklehnen, dann zustoßen), Zurückzucken bei Treffern, Umkippen und Versinken beim Tod; Fähigkeiten zeigen einen Ring in der Farbe der Schadensart.
- **Zeitskala:** Eine Kampfrunde dauert 2 Stunden (3 Runden = eine Tageszeit). Volle 24 Stunden Kampf kosten einen Tag auf der Karte; das Ergebnisfenster nennt die Dauer.

### Oberfläche, Klang, Spielstände (umgesetzt 04.11.2026)

- **Initiative-Leiste** mit Portraits: aktive Einheit groß, Rahmenform wie der Sockel (Sechseck = Untote, Stern = Gegner), Anzahl, Zustands-Symbole, Energie der aktiven Einheit, Verblassen nach hinten. Maus über ein Portrait hebt die Einheit auf dem Feld hervor, Klick schwenkt die Kamera hin.
- **Dialog-Leiste:** Chronist (Buch, kursive Serifenschrift, Bordeaux-Linie) und Figuren (Portrait im Fraktionsrahmen, Name in Kapitälchen). Der Lich spricht beim Erwachen und nach dem Fall eines Bosses; Bosse sprechen beim ersten Kampf gegen sie (Heidekönigin, Wode, Zwergenkönig, Brockenhexe, Rattenfänger, Schlangenkönig, Blanker Hans, Hackelberg). Zeilen warten in einer Schlange, Klick blättert weiter.
- **Erste Schritte:** Kurze Hinweise beim Start, bei der ersten Ankunft, im ersten Kampf, nach dem ersten Sieg und beim ersten Wissen; lassen sich in der Leiste ausschalten.
- **Klang:** Alles mit WebAudio erzeugt (keine Dateien): Treffer je Schadensart, Tod, Fähigkeiten, Wind auf der Karte, tiefer Ton im Kampf. Taste M oder 🔊 schaltet stumm.
- **Spielstände:** Neben dem automatischen Stand 5 feste Plätze sowie Sichern und Laden als Datei (für andere Browser oder Rechner). Knopf „Spielstände“ oben und im Startfenster.

### Restpunkte aus „Offene Fragen“ und TODO (umgesetzt 04.11.2026)

- **Eigene Tote recyceln:** Nach einem Sieg geben eigene Gefallene 50 % ihrer Leichen- und Knochenkosten zurück (nicht Geister, Maschinen, Beschworene).
- **Führerlos:** Fällt ein Kommandeur und die Armee liegt über dem Kommando-Limit, werden die zuletzt aufgestellten Stapel führerlos (⚑): −2 Initiative, kein Konter, verlieren 2 LP je Kreatur pro Zug.
- **Masse:** Felder neben einem gegnerischen Riesen (Größe 4) kosten 1 Bewegung mehr.
- **Sockel:** Untote stehen auf glatten Sechsecken, Gegner auf gezackten Sternen (Freund/Feind auch ohne Farbe lesbar).
- **Zustands-Symbole** über den Einheiten (☣ ♨ ✚ ✶ ⇣ ⇡ ⛨ ▲ ▼ ♥ ◎ ? ⚑).
- **Treffer-Effekte** in der Farbe der Schadensart; **Leichen** bleiben als Knochenhaufen auf dem Feld liegen (verschwinden, wenn sie gefressen oder erhoben werden).
- **Kamera am Bildschirmrand:** Maus an den Rand des 3D-Bilds bewegt die Kamera.

### Lich gestärkt (04.11.2026)

- Grundwerte: 60 LP, 12 Seelenschaden, 20 Seelenschild (vorher 40 / 8 / 10).
- Pro belegtem Kommando-Punkt: +4 LP, +0,5 Schaden, +1 Seelenschild (vorher 2 / 0,25 / 0,25). Neu pro erobertem Ort: +4 LP, +0,5 Schaden, +1 Seelenschild – der Lich wächst mit dem Feldzug.
- Seelenentzug trifft mit dem 1,5-fachen Schaden des Lichs (statt fest 8) und heilt ihn um den Schaden.
- Startarmee (32 Kommando): 188 LP, 28 Schaden, 52 Seelenschild.

### Ahnen, Portale, Marsch-Hinterhalte, Gelände-Fähigkeiten (umgesetzt 04.11.2026)

- **Ahnen:** Vier einzigartige untote Anführer erheben sich, wenn ihr Grab erobert wird, und schließen sich der siegreichen Armee an: Bronzezeitlicher Reiterfürst (Pestruper Gräberfeld), Hünenkönig (Sieben Steinhäuser), Widukinds Schatten (Externsteine), Ratsherr von Rungholt (Rungholt). Nicht rekrutierbar, geben Kommando, können auch ohne Totenhalle einen eigenen Zug führen. Werte: Zeilen `BronzeRider`, `BarrowKing`, `WidukindShade`, `RungholtAlderman` in `gen_data.py`; Gräber in `ancestors` (`world_data.js`).
- **Portalbau:** Nach dem Sturz eines Pantheons wird sein Sitz erst zum Ley-Knoten, wenn der Lich dort ein Portal errichtet (20 Leichen, 10 Seelen, 3 Tage).
- **Lichtsäulen:** Über jedem Pantheon-Sitz steht eine violette Lichtsäule pro lebendem Mitglied; sie erlöschen, wenn Mitglieder fallen.
- **Heimvorteil:** Am Sitz eines Pantheons erhalten die Verteidiger +2 Seelenschild je Kreatur (zusätzlich zum Ley-Bund).
- **Gemeinsamer Marsch:** Bei „Los“ kann jede Armee unterwegs in einen Hinterhalt geraten; alle halten an, der Kampf wird geschlagen, danach geht der Marsch weiter („Weiterziehen“ setzt auch nach dem Laden fort). Fällt eine Armee, scheidet sie aus dem Marsch aus.
- **Gelände-Fähigkeiten** verändern den Boden für ihre Dauer: Geweihter Boden (Heideschwester) macht Felder zu geweihtem Boden, Erdbindung und Dornenkrone zu Schlamm.

### Kampfsystem-Tiefe (umgesetzt 04.11.2026)

- **Fähigkeiten** aus `DT_Abilities` wirken im Kampf (`DATA.abilities`, erzeugt von `gen_data.py`): aktive Fähigkeiten mit Energie (+1 pro eigenem Zug) und Abklingzeit (Knöpfe über „Zug beenden“, Tasten 1–4, Ziel anklicken, Esc bricht ab), Auslöser zu Zugbeginn, bei Treffer, bei erlittenem Schaden und beim Tod (Skelette setzen sich einmal neu zusammen, Irrlichter hinterlassen falsches Licht), Auren (Verwirrung). Die Gegner-KI nutzt sie ebenfalls. Werte skalieren mit der Stapelgröße. Die neuen Mythen-Einheiten nutzen den vorhandenen Fähigkeiten-Satz.
- **Zustände:** Vergiftet, Brennt, Blutet (Schaden zu Zugbeginn), Betäubt (Zug fällt aus), Verlangsamt/Beschleunigt (±2 Bewegung), Geschützt (Seelenschild), Gestärkt (+25 %), Verflucht (−25 %), Gezeichnet (+25 % erlittener Schaden), Verwirrt (−50 %), Regeneration. Dauer in eigenen Zügen der Einheit.
- **Leichen** bleiben auf dem Feld (Totenruf des Nekromanten, Leichenfresser des Ghuls).
- **Schadensvorschau** beim Überfahren eines Ziels: erwarteter Schaden, Schild, wie viele fallen, Wirksamkeit laut Schadensmatrix, Konter.
- **Tageszeit** (Nacht, Morgen, Tag, Abend; Wechsel alle 3 Runden): Nacht Untote +15 %, Gegner −2 Sicht; Tag Lebende +15 %; Morgen Nebel (Sicht −3, Fernkampf −1 Reichweite). Licht und Nebel der Szene folgen der Tageszeit. Die Wilde Jagd kämpft immer nachts.
- **Wind:** Gegner riechen die Untoten mit dem Wind 1,5× so weit, gegen den Wind nur halb so weit.
- **Ankunft:** Hinterhalt (Begegnung unterwegs: Gegner zuerst, eigene Einheiten im ersten Zug verlangsamt), Vorwarnung (Bedrohung ≥ 50 %, Trupps derselben Fraktion unterwegs, oder Gegner, die Tote spüren: Hexen, Druidinnen, Priester, Zwergenkönig), Überraschung (unbemerkt; leise Armee bei Nacht oder Nebel bleibt immer unbemerkt), sonst entdeckt.
- **Token-Modus:** Taste K (automatisch / an / aus); automatisch ab weitem Zoom. Scheiben in Einheitenfarbe mit Namen statt Figuren. Pappfiguren bleiben im automatischen Modus stehen und wachsen ab Entfernung 90 leicht mit.

### Expeditionen und Kommandeure (umgesetzt 04.11.2026)

- Mit der **Totenhalle** kann ein Nekromant oder Todesritter aus der Lich-Armee einen eigenen Zug führen (bis 150 Kommando): „Expedition aufstellen“ an einem Rekrutierungsort.
- **Befehlsphase:** Sobald es mehr als eine Armee gibt, wählt man die Armee in der Liste unten rechts, gibt ihr per Ortsinfo ein Ziel und startet mit **„Los“** (Taste G). Dann läuft die Zeit für alle gleichzeitig; Angriffe danach über die Ortsinfo („Angreifen (Nekromant-Zug)“).
- Fällt der Kommandeur, ist der Zug verloren (der Lich lebt weiter). Rückzug: der Kommandeur flieht ins Hügelgrab. „Vereinen“ führt einen Zug zurück in die Lich-Armee.
- Trupps meiden auch die Orte, an denen Expeditionen stehen; Expeditionen decken die Karte auf.
- Noch offen: Begegnungen unterwegs für Expeditionen, einzigartige Ahnen aus Gräbern, Führerlos-Regel.

### Kampagne: Späher, Gefahr, Bedrohung, verbrannte Erde (umgesetzt 04.11.2026)

- **Späher:** Leichenhunde in der Armee decken 40 Felder weiter auf, Geister oder Totenlichter 60 Felder – und sehen durch die Verhüllung der Klöster.
- **Gefahrenfarbe** an den Ortsnamen (links): grün = die Armee ist mindestens 1,3-mal so stark wie die Besatzung, gelb = ebenbürtig bis 1,3-mal, rot = schwächer; verhüllte Klöster ohne Farbe. Stärke eines Wesens (`Campaign.unitStrength`, seit 16.11.2026 an 420 Automatik-Kämpfen ausgerichtet): Zähigkeit = (HP + Seelenschild) × Rüstung (ohne 1, leicht 1,05, mittel 1,15, schwer 1,3, befestigt 1,5), Geisterwesen × 3; Schlagkraft = Schaden × 3 × Initiative / 5, Fernkampf × 1,2; Heiler (HP + Seelenschild) × 1,5 + 20. Der Lich zählt mit seinen gewachsenen Werten.
- **Bedrohung:** Der Tod eines Anführers (Unique) hebt die Bedrohung seiner Fraktion um 15, aller anderen um 5. Bei 90 % schließen die Lebenden ein **Bündnis**: doppelt so viele Trupps (bis 5 gleichzeitig), 1,5× so stark.
- **Verbrannte Erde:** Jede weitere Eroberung desselben Orts bringt nur die halbe feste Beute der vorigen.
- **Chronist:** kurze Erzählzeilen bei ersten Eroberungen, Trupps, Bündnis und Pantheon-Fall.

### Reisen auf der Karte (umgesetzt 04.11.2026)

- Reisen laufen Tag für Tag: 1,6 Sekunden pro Reisetag (Leertaste halten: 4× schneller). Ein großes Datum mit Tageszähler zeigt, wie die Zeit vergeht; Trupps ziehen, Bauten wachsen, Bedrohung sinkt währenddessen.
- **Reisetempo nach der langsamsten marschierenden Einheit** (Lich, Kommandeure und Anführer zählen nicht): Felder pro Tag = 39 × (2 + Bewegung) / 5. Bewegung 3 = normal, Balliste (1) = 60 %, schnelle Armeen bis 160 %.
- **Geplant für mehrere Kommandeure:** Befehlsphase – jedem Kommandeur ein Ziel geben, dann „Los“; erst dann läuft die Zeit für alle gleichzeitig (Ereignisse unterwegs unterbrechen für alle).

### Wissen und Gebäude (umgesetzt 04.11.2026)

- **Wissen** wird nicht verbraucht. Einheiten sind entweder nur an eine Wissensmenge gebunden oder zusätzlich an den Sturz eines Pantheons. **Unbekannte Einheiten bleiben verborgen** – Rekrutieren und Bauen zeigen nur „Nächste Erkenntnis bei X Wissen“ und ob noch Geheimnisse bei ungestürzten Pantheons liegen. Erreicht man die Schwelle, meldet das Spiel die neue Einheit.
- Nur Wissen: Schleuderer 2, Geist 3, Knochenschütze 4, Fleischriese 5, Gefallene Schwester 6, Todesritter 7, Nekromant 9, Knochenballiste 10.
- Pantheon + Wissen: Moorleiche (Heide, 3), Totenlicht (Heide, 5), Grabdruidin (Heide, 8), Wasserleiche (Versunkene Städte, 6), Totenjäger (Wilde Jagd, 10), Knochendrache (Wendische Geister, 16). Diese brauchen zusätzlich den **Wissensaltar**.
- **Gebäude im Hügelgrab** (`buildings` in `world_data.js`, aus `DT_Buildings` auf die Spielwirtschaft umgerechnet): Phylakterium (kürzere Rückkehr nach dem Tod), Knochenwerkstatt, Leichengrube, Seelenzwinger (+60 Kommando je Stufe), Totenhalle, Wissensaltar, Knochenschmiede (nach Eroberung Iberg: Todesritter +2 Seelenschild), Heidealtar (nach Sturz des Heide-Pantheons: Heilung auf Heide). Jede Einheit braucht die Gebäudestufe, die sie erhebt. Ein Bau zur Zeit, er läuft während der Reise weiter.

### Pantheons, Ley-Knoten und Trupps (umgesetzt 04.11.2026)

Erste spielbare Fassung von „Einfluss auf Regionen“, Ley-Linien-Teleportation und Pantheon-Fall:

| Pantheon | Sitz (Ley-Knoten) | Mitglieder |
|-|-|-|
| Heide-Pantheon | Oldendorfer Totenstatt | + Pestruper Gräberfeld, Sieben Steinhäuser (04.11. von 7 auf 3 Mitglieder verkleinert) |
| Wilde Jagd | Kyffhäuser | + Hackelbergs Grab, Externsteine |
| Wendische Geister | Spreewald | + Kap Arkona |
| Versunkene Städte | Rungholt | + Vineta |
| Walpurgis-Zirkel | Brocken | + Hexentanzplatz, Teufelsmauer, Hameln |

- **Region:** jeder Ort gehört zum Pantheon mit dem nächsten Mitglied (höchstens 260 Felder).
- **Eroberte Mitglieder bleiben erobert:** Trupps holen sich nie ein Pantheon-Mitglied zurück, nur die Orte drumherum.
- **Halb erobert:** Lebende Mitglieder schicken Trupps in ihre eigene Region (0,8 % pro Tag und Mitglied) und stärken den Sitz (Ley-Bund: +4 Einheiten pro lebendem Mitglied).
- **Assimiliert** (alle Mitglieder erobert): Trupps erobern in der Region nichts mehr zurück; der Sitz wird Ley-Knoten. Zwischen aktiven Ley-Knoten und dem Hügelgrab: **Ley-Sprung** (1 Tag, 4 Seelen). Minimap zeigt die Ley-Linien violett, Karte markiert Knoten mit ✦.
- **Pantheon-Fall:** Die Fraktionen des Pantheons schicken keine Trupps mehr, ihre übrigen Orte haben nur noch 60 % Besatzung (Anführer bleiben).
- Noch offen: Portalbau als eigener Schritt, Lichtsäulen am Sitz, Heimvorteil im Kampf.
- Werte: `pantheons`, `ley`, `raids.mythicChance` in `data/world_data.js`.

### Gegnertrupps (umgesetzt 04.11.2026)

Die Lebenden schlagen zurück, aber nur dort, wo der Lich nicht ist:

- **Auszug:** Ab Tag 20 schicken Städte und große Klöster (Größe ≥ 32, noch in eigener Hand) Trupps aus. Chance pro Ort und Tag 0,2 % + 0,02 % je Prozent Bedrohung der Fraktion; höchstens 2 Trupps gleichzeitig, auf der ganzen Karte höchstens ein neuer Trupp alle 10 Tage, dieselbe Fraktion höchstens alle 25 Tage (angepasst 04.11.: vorher viel zu schnell). Stärke: die Hälfte der Besatzung des Ausgangsorts (ohne Anführer), mindestens 6 Einheiten.
- **Ziel:** der nächste eroberte Ort im Umkreis von 450 Feldern, den die Armee nicht deckt. Marsch: 14 Felder pro Tag (die Armee schafft 39).
- **Kartenseite:** Steht die Armee höchstens 250 Felder vom Trupp oder von dessen Ziel entfernt, wartet der Trupp. So fallen Orte nur, wenn der Lich anderswo unterwegs ist.
- **Rückeroberung:** Erreicht ein Trupp sein Ziel, gehört der Ort wieder seiner alten Fraktion; das tote Land dort verschwindet.
- **Ausgezogene Trupps fehlen daheim:** Schickt ein Ort einen Trupp los, hat er danach nur noch die Hälfte seiner Besatzung und füllt sich in 60 % der Erholungszeit wieder auf. Nur Orte mit voller Stärke schicken Trupps; findet ein Trupp kein Ziel mehr, kehrt er heim (Ort sofort wieder voll).
- **Erholung:** Ein zurückeroberter Ort startet mit 25 % seiner Besatzung und wächst in 20 + 1,5 × Größe Tagen wieder auf volle Stärke (Dorf ~6 Wochen, große Stadt ~4 Monate; `recovery` in `world_data.js`). **Anführer (Bosse) kehren nie zurück**, sobald ihr Ort einmal gefallen ist.
- **Abfangen:** Trupps erscheinen auf Karte und Minimap (Dreieck, gestrichelte Linie zum Ziel). Anklicken → „Abfangen“: Kampf gegen den Trupp, danach steht die Armee wieder an ihrem Ort.
- Werte: `raids` in `data/world_data.js`.

### Totes Land (umgesetzt 04.11.2026)

Um das Hügelgrab und um jeden eroberten Ort stirbt die Landschaft – sichtbare Spur des Raubzugs:

- **Ausbreitung:** Das Hügelgrab beginnt mit ~8 Feldern Radius und wächst mit jedem eroberten Ort (+1,6) und langsam mit der Zeit. Jeder eroberte Ort wächst ab der Eroberung um 0,35 Felder pro Tag bis zu einem Höchstradius nach Ortsgröße (4 + 2,6 · √Größe).
- **Alter:** Je länger ein Feld tot ist, desto stärker der Effekt (voll nach ~30 Tagen). Boden: trockene graue Erde, schwarze Moorflecken, schwache grünliche „unheilige Adern“.
- **Pflanzen:** Bäume werden zu grauen, kahlen Stämmen und fallen mit der Zeit um (liegende Stämme), Heide und Gras verdorren, im Kern stehen schiefe Grabsteine. Die Minimap zeigt das tote Land als graue Schicht.
- Werte: `BLIGHT` in `index.html`. Spielmechanische Folgen (z. B. „verbrannte Erde“, keine Beute mehr) sind noch offen.

## Ressourcen – "Verbrannte Erde"-Prinzip

Klassische RTS-Ressourcen (Gold, Holz, Eisen, Nahrung) passen nicht zur untoten Fantasie. Das Spiel ist **kein Aufbauspiel**, sondern ein **Raubzug**. Der Lich pflegt nichts – er verschlingt.

Zwei Arten von Ressourcen-Quellen:

### Permanente Quellen (nach Assimilation dauerhaft)

- **Heidnische Kultstätten** – entweiht = dauerhafte Ley-Line-Anzapfung (nekrotische Energie)
- **Mystische Orte (Steinkreise, Hünengräber, Opferstätten)** – permanente Mana-Quelle
- **Klöster** (entweiht) – *entfernt eine Blockade* (siehe unten), kein direkter Ressourcen-Ertrag

### Endliche Quellen (Raubgut, dann tot)

- **Dörfer/Bauernhöfe** – Leichen, bis alles geschlachtet ist, dann verbrannte Erde
- **Friedhöfe/Gräberfelder** – Knochen + **Rekrutierungs-Chance für besondere Untote** → potentielle Anführer (siehe unten)
- **Alte Schlachtfelder** – einmalige Ausbeute erfahrener Kriegerleichen
- **Heidnische Artefakte** – einmaliger Fund an Kultstätten; verbrauchbar für mächtige Effekte

### Ressourcen-Typen

- **Leichen** – Grundmaterial (Qualität abhängig von Todesart, siehe Schadenstyp-Tabelle)
- **Seelen** – Sonderressource durch Geist-Kills
- **Knochen / Rohmaterialien** – aus Friedhöfen, Beinhäusern
- **Nekrotische Energie / Ley-Line-Kraft** – treibt aktive Fähigkeiten an
- **Wissen (Mythologie)** – schaltet Einheiten, Gebäude, Upgrades frei

### Design-Konsequenz

- **Druck nach vorne:** Ausgebeutete Gebiete sind tot, der Lich *muss* weiter
- **Kein passives Farmen:** Keine langweiligen Warterunden, jede Expansion ist Entscheidung
- **Finite Kampagne:** Eine Region (z.B. Norddeutschland) wird irgendwann leer. Das ist OK – Kampagne endet am Brocken, nächste Kampagne = neue Region.
- **Tempo-Balancing als Schlüssel:** Zu schnell = Nachschub fehlt später; zu langsam = Pantheons regenerieren. Push-Dilemma.

---

## Gräber als Rekrutierung von Kommandeuren

In alten Gräbern ruhen besondere Untote, die der Lich erweckt. Diese werden zu seinen **Anführer-Einheiten** (siehe Armee-Limit-Sektion).

- Nicht aus Leichen *gebaut*, sondern **erweckt** – sind "Seinesgleichen" aus früheren Zeiten
- Benannte Individuen mit Geschichte – emotionales Gewicht, anders als austauschbare Masseneinheiten
- Regional unterschiedliche Pools:
  - Heide → bronzezeitliche Kriegerhäuptlinge, Hügelgrab-Druidinnen
  - Harz → bergmännische Urahnen, alte Berggeister
  - Küste → Meerleute-Schamanen, ertrunkene Anführer
- Mögliche Archetypen:
  - **Bronzezeit-Krieger-Häuptling** – militärisch, buffs Nahkampf
  - **Eisenzeit-Druide/Schamanin** – Magie-Anführer, nekrotische Energie-Regen
  - **Vergessener Priesterkönig** – Allrounder, besonders stark gegen christliche Einheiten
  - **Wikingerzeit-Seher** – Stealth-Bonus, prophetische Fähigkeiten

**Visuell:** Ahnen tragen **epochen-typische Grabbeigaben** als Erkennungsmerkmal (Bronzezeit: Bronzehelm, Spiralfibeln; Eisenzeit: Torques, Mistelkranz; Wikingerzeit: Kettenhemd, Runenamulett). Das unterscheidet sie sofort von mittelalterlichen Gegnern und von generischen Kommandeuren.

### Zwei Klassen von Kommandeuren

**Produzierbare Kommandeure (generisch):**
- Aus Basis-Gebäuden rekrutierbar (Todesritter, Nekromant, Geisterfürst)
- Kosten Leichen, Knochen, nekrotische Energie
- Standard-Statistiken, Standard-Fähigkeiten
- Ersetzbar – fällt einer, produziert man einen neuen
- Idealer Kanonenfutter-Kommandeur für Aufklärungs-Trupps in unbekannte Regionen

**Einzigartige Kommandeure (Ahnen):**
- Aus Gräbern erweckt, nicht reproduzierbar (Brunhild, Theobald der Stumme, Wulf die Kralle)
- Bessere/ungewöhnlichere Stats, eigene Spezialfähigkeiten
- Benannt, mit minimaler Hintergrundgeschichte
- **Unersetzbar** – sollen für wichtige Kämpfe aufgespart werden

**Design-Konsequenz:**
- Spieler hat echte taktische Wahl: Generische als Kanonenfutter, Uniques für Endkämpfe
- Mechanik bleibt einsteigerfreundlich (Uniques nicht Voraussetzung, sondern Upgrade)
- Erzählerisch entsteht Hierarchie: Lich → Ahnen → produzierte Offiziere → Massen-Einheiten

**Verbindung der Klassen:**
Einzigartige Ahnen können Vorbilder für generische Varianten werden. Beispiel: Eine bronzezeitliche Kriegerin wird erweckt → ab dann ist "Bronzezeit-Kriegerin" als generischer Todesritter-Typ produzierbar (schwächer, namenlos). Uniques lehren den Lich ihre Art. Passt zum Mythologie-Wissen-System.

### Sterblichkeit von Kommandeuren – unterschiedlich für beide Klassen

**Generische Kommandeure:** Sterben dauerhaft (Option A). Kein Drama, neuer wird produziert.

**Einzigartige Kommandeure:** Hier sind Optionen B oder C sinnvoller (Teleportation zurück ins Phylakterium oder Wiedererweckung mit Kosten), weil dauerhafter Verlust durch Zufall zu frustrierend wäre.

**Verbleibende Optionen für Uniques (Entscheidung beim Spieltest):**

- **Option B:** Teleport zurück ins Phylakterium bei "Tod", einfache Rückkehr nach Zeit/Runden
- **Option C (Mittelweg):** Wiedererweckbar mit Kosten (Leichen, nekrotische Energie, Kampagnen-Zeit, Artefakte). Kann Narben-Debuffs oder Nahtod-Boni geben → narrative Charakterentwicklung. Narben werden am Modell sichtbar (Material-Layer).

---

## Leichen-Ressourcen & Schadenstypen

| Schadenstyp | PowerType | Verursacher | Leichen-Qualität | Notiz |
|-|-|-|-|-|
| Sauber (Stich, Schnitt) | Pierce | Skelett-Speerträger, Valkyre | ~100% | Idealzustand |
| Stumpf (Keule, Faust) | Blunt | Zombie, Knochenriese | ~70% | Zerschmettert |
| Zerfleischend (Biss, Klaue) | Rend | Ghul, Wolfsbestie | ~40% | Zerrissen |
| Belagerung | Siege | Balliste, Katapult | ~30% | Zertrümmert |
| Feuer | Fire | Feuerdämon | ~20% | Verkohlt |
| Seelenschaden | Soul | Geist, Banshee | ~100% Körper + **Seelen-Ressource** | Besonderer Bonus |
| Gift / Säure | Poison | Kultist, Giftkröte | ~50% (verdorben) | *Verdorben ≠ schlecht: Gift-Zombies möglich (Spätgame-Feature)* |
| Arkan / Chaos | Arcane, Chaos | Magier-Einheiten | ~80% | Kaum Körperschaden |
| Heilig | Holy | (nur Gegner) | – | Eigene Untote zerfallen zu Staub, keine Leiche |

**Design-Konsequenz:** Taktische Entscheidungen bekommen eine ökonomische Ebene. Einheit X killt schnell, aber zerstückelt; Einheit Y ist langsamer, aber erhält den Wert des Kadavers. **Sichtbar gemacht** über Leichen-Look und Schadensvorschau (siehe Einheiten-Visualisierung).

**Keine Ressourcen aus verlorener Schlacht:** Wenn der Lich fällt, ist der Teleportzauber weg – Leichen und Einheiten bleiben auf dem Schlachtfeld.

**Geordneter Rückzug möglich:** Wenn eigene Einheiten übrig sind, können Ressourcen auch bei Nicht-Gewinn gesichert werden.

**Offene Frage:** Werden eigene gefallene Einheiten auch als Leichen "geerntet"? (Thematisch: ein Lich wirft nichts weg. Mechanisch: mildert Verlust-Schmerz.)

---

## Armee-Limit

Ohne Limit würde die Armee unaufhaltsam wachsen und das Spiel zerfallen. Mechanik: **Kombination aus Kommandopunkten, Basis-Upgrades, Anführer-Einheiten und parallelen Expeditionen.**

### Grundsystem
- Jede Einheit hat Kommando-Kosten (schwaches Skelett = 5, Elite = 15–20, Fleischriese = 30)
- Armee-Budget fest pro Expedition (im Spiel 300 Punkte Grund-Limit) – das ist das Budget des Lichs selbst; er kostet keine und gibt keine zusätzlichen Punkte (`CommandPoints = 0`)
- Basis-Gebäude können das Limit erweitern ("Seelenzwinger" Stufe 1 → 2 → 3)
- **Rechtfertigt große Einheiten mechanisch:** Fleischriese kostet 15 Leichen zum Bau *und* 30 Kommandopunkte im Feld → echte Investition (ursprünglich umgerechnet 75 KP; die Balancing-Rechnung zeigte, dass er dann klar schlechter als jede Alternative wäre)

### Anführer-Einheiten

Anführer sind selbst Kampfeinheiten, die aber **das Kommando-Limit ihrer Gruppe erweitern**.

- Anführer kostet z.B. 20 Kommandopunkte, erhöht Limit um 40 → netto +20 Budget
- Je höher die Anführer-Stufe, desto größere Erweiterung
- **Solange der Anführer lebt.** Fällt er, schrumpft das Budget, übrige Einheiten werden "führerlos" (Debuff? Moralverlust? Desertion?)
- **Sichtbar:** Befehls-Aura am Boden; Einheiten, die am Anführer hängen, haben eine feine Linie zum Banner bei Hover über den Anführer

Mögliche Anführer-Arten:
- **Totenfürst / Death Knight** – Skelett-Krieger, +Angriff für Gruppe
- **Nekromant** – Zombies/Beschwörungen, kann in Schlacht nachbeschwören
- **Geisterkönig** – Geister/Wraiths, bessere Bewegung durch Hindernisse
- **Valkyren-Königin** (nach Pantheon-Assimilation) – untote Einheiten mit nordischen Magien

Taktische Konsequenz: Gegner priorisiert Anführer, große Armeen sind durch wenige Stützen verletzlicher.

### Parallele Expeditionen (Spätgame)

- Jede Expedition braucht einen **Kommandanten** an der Spitze
- Am Anfang immer der Lich selbst
- Sobald ein Anführer stark genug entwickelt ist, kann er eine Expedition selbstständig führen
- Ermöglicht 2 (oder später mehr) gleichzeitige Kreuzzüge → Anführer sind Voraussetzung fürs Endgame

---

## Kampagnen-Struktur (Idee)

- Mauern/Befestigungen blockieren frühen Zugriff → brauchen Belagerung
- Belagerungseinheiten mitzunehmen kostet Kommandopunkte → schwächt andere Kämpfe
- Spieler erschafft seine eigene Schwierigkeitskurve durch Wahl der Mitnahme

## Heide-Kampagne: Basis, Wissen, Begegnungen

Konkreter Inhalt für **Phase 2 (Mini-Kampagne)** und **Phase 6 (Vertical Slice Heide)**. Alle Tabellen sind aus `campaign_data.py` generiert; Quelle der Wahrheit sind die CSVs in `design/data/` (`DT_Buildings`, `DT_Knowledge`, `DT_Encounters`).

### Ressourcen-Kreislauf

- **Leichen (L)** sind die Leitwährung. Kämpfe liefern sie – Menge nach Größe der Getöteten (Size 1–2: 1, Size 3: 2, Size 4: 3), Qualität nach Todesart (siehe Leichen-Tabelle). Spektrale Wesen hinterlassen keine Leiche.
- **Knochen (K)** entstehen durch **Auskochen in der Knochenwerkstatt (1 L → 2 K)** und als Bonus an Orten mit Friedhof oder Grabbeigaben. Grund: Die Simulation zeigte, dass Skelett-Verluste sonst nicht nachproduzierbar sind – Kämpfe liefern keine Knochen.
- **Seelen (S)** entstehen bei Kills durch Seelenschaden (vor allem Lich und Geister) und als Bonus an Kultorten.
- **Nekrotische Energie (E)** erst ab Phase 6 (Ley-Knoten, entweihte Kultstätten) – nur für Stufe-3-Gebäude und Pantheon-Gebäude.
- **Startvorrat:** 10 L, 10 K, 2 S. **Eigene Gefallene** geben nach einem Sieg 50 % ihrer L/K-Kosten zurück (Vorschlag aus den offenen Fragen, in der Rechnung bereits angewendet).

### Basis-Gebäude

Beantwortet die offene Frage „Welche Gebäude-Typen in der Basis konkret?". Start-Gebäude: Phylakterium 1, Knochenwerkstatt 1, Leichengrube 1.

<!--GEN:BUILDINGS:BEGIN-->
| Gebäude | Stufe | Kosten | Bautage | Voraussetzung | Produziert | Wirkung |
|-|-|-|-|-|-|-|
| Phylakterium | 1 | Start | – | – | – | Start. Lager 50 L / 50 K / 10 S. Lich-Rückkehr nach Tod: 3 Tage |
| Phylakterium | 2 | 20L 20K 5S | 3 | Phylakterium 1 | – | Lager 100/100/20. Rückkehr 2 Tage |
| Phylakterium | 3 | 40L 40K 10S 10E | 5 | Phylakterium 2 | – | Lager 200/200/40. Rückkehr 1 Tag. Zweite Expedition möglich |
| Knochenwerkstatt | 1 | Start | – | – | Skelett, Skelett-Bogenschütze, Knochenschleuderer, Knochentrommler, Knochenhexer | Start. Auskochen: 1 Leiche → 2 Knochen. Schleuderer erst mit Spielwissen 2 |
| Knochenwerkstatt | 2 | 10L 10K | 2 | Knochenwerkstatt 1 + Armbrust-Handwerk | Knochenschütze, Knochenreiter | Knochenschützen, Knochenreiter |
| Knochenwerkstatt | 3 | 20L 30K 2S | 4 | Knochenwerkstatt 2 | Balliste, Knochendrache | Belagerung, Knochendrache |
| Leichengrube | 1 | Start | – | – | Zombie, Ghul, Leichenhund, Nachzehrer | Start |
| Leichengrube | 2 | 15L 10K | 2 | Leichengrube 1 + Moorwissen | Moorleiche, Wasserleiche, Gruftwächter | Moorleichen, Wasserleichen, Gruftwächter |
| Leichengrube | 3 | 30L 20K 5S | 4 | Leichengrube 2 | Fleischriese | Fleischriesen |
| Seelenzwinger | 1 | 10L 10K 3S | 2 | – | Geist | Kommando-Limit 75 → 100 |
| Seelenzwinger | 2 | 20L 20K 6S | 3 | Seelenzwinger 1 + Irrlicht-Bann | Totenlicht | Limit 125, Totenlichter |
| Seelenzwinger | 3 | 40L 40K 12S 10E | 5 | Seelenzwinger 2 | – | Limit 150 |
| Totenhalle | 1 | 15L 20K 3S | 3 | – | Todesritter, Nekromant, Nachtvogt, Seuchenvogt | Kommandeure. 1 Ahne pro Expedition |
| Totenhalle | 2 | 25L 30K 6S | 4 | Totenhalle 1 | Gefallene Schwester, Grabdruidin, Totenjäger, Gruftfürst | Untote Heide-Varianten (jeweils mit Wissen). 2 Ahnen pro Expedition |
| Wissensaltar | 1 | 5L 5K | 1 | – | – | Wandelt erbeutetes Wissen in Freischaltungen. Voraussetzung für alle untoten Varianten |
| Zeughaus der Toten | 1 | 20L 30K 4S | 3 | Knochenwerkstatt 1 | Toter Spießknecht | Ab 1471. Erst eine Büchse erbeuten |
| Zeughaus der Toten | 2 | 30L 40K 8S | 4 | Zeughaus der Toten 1 | Knochenbüchser |  |
| Zeughaus der Toten | 3 | 50L 60K 14S | 6 | Zeughaus der Toten 2 | Leichenmörser |  |
| Knochenpresse | 1 | 20L 30K 8S | 3 | Wissensaltar 1 | – | Ab 1471. Eigene Flugblätter: Bedrohung steigt langsamer |
| Beinhaus | 1 | 20L 20K 4S | 3 | – | – | Ab 1471. Knochen und Leichen pro Tag |
| Aschenkeller | 1 | 30L 30K 8S | 3 | Totenhalle 1 | Aschenhexe | Ab 1571. Erst eine Brandstätte erobern |
| Galgenhof | 1 | 30L 25K 3S | 3 | – | Galgenmann | Ab 1571. Erst einen Galgen erobern |
| Minengang | 1 | 40L 35K 6S | 3 | Zeughaus der Toten 1 | Mineur | Ab 1671. Erst eine Grube oder Festung erobern |
| Tross der Toten | 1 | 25L 30K 3S | 3 | – | Marodeur | Ab 1671. Erst ein Schlachtfeld des großen Kriegs erobern |
| Knochenschmiede | 1 | 20L 30K 4S | 3 | Knochenwerkstatt 1 + Zwergenschmiede | – | Todesritter +2 SoulShield dauerhaft |
| Heidealtar | 1 | 30L 20K 10S 10E | 5 | Wissensaltar 1 + Herz der Heide | – | Eigene Untote heilen auf Heather-Feldern 2 HP/Runde. Pantheon-Synergien der Heide |
<!--GEN:BUILDINGS:END-->

**Logik dahinter:** Jedes Produktionsgebäude steht für eine Art Untoter (Knochen, Fleisch, Seele, Kommandeur). Stufe 2 öffnet die untoten Varianten besiegter Gegner – aber nur mit dem passenden Wissen. So entsteht ein Baum, in dem Kampf-Erfolg (Wissen) und Wirtschaft (Ressourcen) beide nötig sind.

### Wissen (Mythologie-Freischaltungen)

Vereinfachung gegenüber der 4-stufigen Freischaltung im Kapitel Mythologie-Wissen: Für den Vertical Slice gibt es nur **eine Stufe pro Gegnertyp** (= „Voll"). Grund- und Elite-Stufe kommen in Phase 7.

<!--GEN:KNOWLEDGE:BEGIN-->
| Wissen | Quelle | Kills nötig | Schaltet frei | Hinweis |
|-|-|-|-|-|
| Armbrust-Handwerk | Lüneburger Armbrustschütze | 8 | Knochenschütze, Knochenwerkstatt | – |
| Moorwissen | Moorgeist | 5 | Moorleiche, Leichengrube | – |
| Irrlicht-Bann | Irrlicht | 8 | Totenlicht, Seelenzwinger | – |
| Verkehrte Weihe | Heideschwester | 5 | Gefallene Schwester | – |
| Grabhüter-Riten | Hügelgrab-Druidin | 5 | Grabdruidin | – |
| Wilde Jagd | Der Wode | 1 | Totenjäger | Legt zusätzlich das Ahnen-Grab eines bronzezeitlichen Reiterfürsten frei |
| Zwergenschmiede | Hügelgrab-Zwergenkönig | 1 | Knochenschmiede | Plus 1 heidnisches Artefakt |
| Herz der Heide | Die Heidekönigin | 1 | Heidealtar | Region assimiliert, Ley-Knoten Wilseder Berg (nach Portalbau) |
<!--GEN:KNOWLEDGE:END-->

### Begegnungen

Phase 2 nutzt die ersten drei als lineare Mini-Kampagne (Hof → Kirche → Moor). Die drei Pantheon-Kämpfe gehören zu Phase 6.

<!--GEN:ENCOUNTERS:BEGIN-->
| Begegnung | Phase | Typ | Karte (km O / km S) | Feld | Gegner | Zeit | Stealth | Bonus-Beute | Besonderheit |
|-|-|-|-|-|-|-|-|-|-|
| Einzelhof bei Wilsede | 2 | Weltlich | 191.1 / 201.1 | 8×8 | 4× Bauer, Lüneburger Armbrustschütze | Nacht | ja | +2L | Tutorial-Kampf. Bauern schlafen: Überraschung fast sicher |
| Alte Kirche Bispingen | 2 | Christlich | 196.5 / 211.7 | 12×10 | 3× Bauer, 2× Lüneburger Armbrustschütze, 2× Heideschwester | Abend | ja | +6K | Feldsteinkirche, erbaut 1353. Kirchhof liefert Bonus-Knochen. Geweihter Boden um die Kirche |
| Pietzmoor bei Schneverdingen | 2 | Mythisch | 185.3 / 207.7 | 10×10 | Moorgeist, 3× Irrlicht, Hügelgrab-Druidin | Morgen | nein | +3L | Morgennebel, Moorboden. Keine Stealth-Phase: Irrlichter sehen alles. Moorleichen im Torf: +3 Leichen |
| Die Wilde Jagd (Pantheon) | 6 | Mythisch | 177.7 / 229.6 | 14×8 | Der Wode, 4× Schwarzer Hund | Nacht | nein | +6L +3S | Pantheon. Immer nachts. Offene Heide ohne Deckung. 4 Hunde = 2 Start + 2 beschworen (Simulation kennt keine Beschwörung). Gefallene Jagdpferde: +6 Leichen |
| Hügelgrab des Zwergenkönigs (Pantheon) | 6 | Mythisch | 186.3 / 222.5 | 10×10 | Hügelgrab-Zwergenkönig, 2× Hügelgrab-Druidin, 3× Irrlicht | Nacht | nein | +15K | Pantheon. Grabkammern, StoneFloor. Keine Stealth-Phase. Grabbeigaben: +15 Knochen |
| Wilseder Berg (Pantheon) | 6 | Mythisch | 192.0 / 202.5 | 12×12 | Die Heidekönigin, 2× Moorgeist, 3× Irrlicht, Hügelgrab-Druidin | Tag | nein | +5S | Pantheon-Finale der Region. Ley-Bund: +10 SoulShield pro lebendem Randmitglied. Phase 2 ab 50 % HP |
<!--GEN:ENCOUNTERS:END-->

### Simulierte Schwierigkeitskurve

`encounter_check.py` lässt drei Armee-Stufen je 300-mal gegen jede Begegnung antreten (Grundangriffe und Konter, Anmarsch nach Feldgröße; **ohne** Fähigkeiten, Gelände, Stealth und Beschwörungen). Dauer geschätzt mit 20 s pro eigenem Zug, 6 s pro Gegnerzug, 2 min Aufstellung.

<!--GEN:ARMIES:BEGIN-->
| Armee | Zusammensetzung | KP / Limit |
|-|-|-|
| Start | Lich, 6× Skelett, 2× Ghul, 3× Zombie | 65 / 75 |
| Ausgebaut | Lich, Nekromant, 2× Todesritter, 2× Geist, 4× Skelett, 2× Knochenschütze | 110 / 120 (Seelenzwinger 1 + Nekromant) |
| Stark | Lich, Nekromant, 3× Todesritter, 2× Geist, 2× Totenjäger, 4× Knochenschütze | 170 / 170 (Seelenzwinger 3 + Nekromant) |
<!--GEN:ARMIES:END-->

<!--GEN:ENC_RESULTS:BEGIN-->
| Begegnung | Armee | Siegchance | Dauer | Verluste | Netto Leichen | Netto Seelen |
|-|-|-|-|-|-|-|
| Einzelhof bei Wilsede | Start | 100% | 10 min | 0.0 | +6.6 | +1.9 |
| Einzelhof bei Wilsede | Ausgebaut | 100% | 9 min | 0.0 | +7.0 | +4.0 |
| Einzelhof bei Wilsede | Stark | 100% | 9 min | 0.0 | +7.0 | +4.2 |
| Alte Kirche Bispingen | Start | 100% | 17 min | 5.4 | +6.6 | +3.3 |
| Alte Kirche Bispingen | Ausgebaut | 100% | 14 min | 1.0 | +9.8 | +3.9 |
| Alte Kirche Bispingen | Stark | 100% | 12 min | 0.5 | +9.9 | +4.1 |
| Pietzmoor bei Schneverdingen | Start | 100% | 12 min | 2.4 | +4.2 | +1.0 |
| Pietzmoor bei Schneverdingen | Ausgebaut | 100% | 11 min | 0.8 | +5.7 | +3.0 |
| Pietzmoor bei Schneverdingen | Stark | 100% | 10 min | 0.4 | +5.8 | +2.6 |
| Die Wilde Jagd | Start | 100% | 15 min | 10.9 | +2.3 | +4.3 |
| Die Wilde Jagd | Ausgebaut | 100% | 14 min | 7.7 | +4.6 | +2.1 |
| Die Wilde Jagd | Stark | 100% | 14 min | 4.8 | +3.9 | +0.6 |
| Hügelgrab des Zwergenkönigs | Start | 100% | 19 min | 10.7 | +4.7 | +1.5 |
| Hügelgrab des Zwergenkönigs | Ausgebaut | 100% | 17 min | 6.2 | +8.4 | +0.2 |
| Hügelgrab des Zwergenkönigs | Stark | 100% | 16 min | 4.6 | +6.0 | -3.1 |
| Wilseder Berg | Start | 95% | 24 min | 11.0 | +0.9 | +7.5 |
| Wilseder Berg | Ausgebaut | 100% | 21 min | 8.2 | +3.2 | +4.3 |
| Wilseder Berg | Stark | 100% | 20 min | 6.4 | +1.3 | +2.1 |
| Wilseder Berg **mit vollem Ley-Bund** | Start | 0% | 25 min | alle | – (Niederlage) | – |
| Wilseder Berg **mit vollem Ley-Bund** | Ausgebaut | 100% | 23 min | 9.6 | +1.5 | +3.0 |
| Wilseder Berg **mit vollem Ley-Bund** | Stark | 100% | 21 min | 6.7 | +0.9 | +2.2 |
<!--GEN:ENC_RESULTS:END-->

**Was die Zahlen sagen:**
- **Phase 2 trägt:** Alle drei Knoten sind mit der Startarmee in 10–18 Minuten schaffbar und bringen netto Leichen. Die Kirche ist der Kostentreiber (Heilig gegen Skelette) – sie lehrt früh, warum geweihte Orte gefährlich sind.
- **Kampfdauer-Ziel 15–20 min** wird von normalen Knoten eingehalten oder leicht unterschritten. Pantheon-Kämpfe liegen bei 14–26 min – für Bosskämpfe akzeptabel.
- **Pantheon-Randmitglieder** sind mit der Startarmee Pyrrhussiege (fast alle Einheiten verloren) – gewollt, Gothic-Prinzip.
- **Ley-Bund wirkt:** Gegen die Heidekönigin mit beiden lebenden Randmitgliedern sinkt die Siegchance einer ausgebauten Armee spürbar und die Verluste steigen. Erst die Randmitglieder zu schlagen lohnt sich – genau die gewünschte Entscheidung.
- **Pantheon-Kämpfe bringen kaum Beute.** Ihr Lohn ist Wissen – passt zum Knotentyp-Profil („Mythisch: wenig Ressourcen, viel Forschung"). Ohne Bonus-Beute war die Wilde Jagd sogar ein Verlustgeschäft (Geisterhunde hinterlassen keine Leichen); deshalb +6 Leichen durch gefallene Jagdpferde.
- **Grenzen:** Fähigkeiten fehlen (Heilung der Gegner, Flächenschaden des Fleischriesen, Beschwörungen). Echte Kämpfe gegen Heilerinnen werden länger; die Zahlen sind ein Vergleichsmaß, kein Ersatz für den Spieltest.

---

## Startort der ersten Kampagne

**Lüneburger Heide** – ein vergessenes bronzezeitliches Hügelgrab.

- Der Lich erwacht darin, das Phylakterium bleibt zurück als Basis
- **Geografisch zentral** – Hub-and-Spoke-Karte: Wege in alle Richtungen
- Thematisch: Moore und Hügelgräber sind Untoten-Heimat schlechthin
- Erste Gegner: Bauern, Dorfpriester, Moorgeister, Irrlichter – "niedrige" Mythologie zum Aufbauen
- **Politisch leichtes Gebiet:** klassisches Patchwork aus rivalisierenden kleinen Fraktionen (siehe Fraktionsdynamik)

**Entschieden (02.11.2026): Das Phylakterium liegt im Hügelgrab in der Heide**, nicht am Kalkberg.

**Kalkberg als Erzählmotiv (optional):** 1371 haben die Lüneburger Bürger die Welfenburg auf dem Kalkberg zerstört. Darunter lag ein alter Ley-Knoten, der dadurch freigelegt wurde – die Erschütterung reicht bis ins Hügelgrab und weckt den Lich. Der Kalkberg ist damit Auslöser, nicht Ort der Basis.

### Kartengrenzen der ersten Kampagne

- **West:** Ems (Ostfriesland/Emsland liegt noch drin)
- **Nord:** Nordsee
- **Ost:** Spree/Oder-Linie (Spreewald als östlichster Knoten)
- **Süd:** Harz-Südrand (dahinter beginnen andere Regionen → spätere Kampagnen)

### Knoten auf der Karte

**Mythologische Knoten (an Ley-Linien):**
- Wilseder Berg (Heide-Zentrum, nah am Phylakterium)
- Teufelsmoor (Moorgeister, westlich)
- Externsteine (Teutoburger Wald, westlich vom Harz)
- Wodan-Kult in Mecklenburg (Fru Gode, nördlich)
- Harz-Mitte (Teufelsmauer, Ilsetal, Thale)
- **Brocken** (mächtigster Ley-Knoten, Finale der Kampagne)
- Kyffhäuser (Barbarossa, südlich am Harzrand)
- Spreewald (Irrlichter, Schlangenkönig, östlich)

**Christliche Knoten (an Ley-Linien):**
- Kloster Ebstorf (Heide, mit Ebstorfer Weltkarte)

**Weltliche Knoten (an Flüssen):**
- Lüneburg (Ilmenau/Elbe – erste Menschenhauptstadt, mechanisch geschwächt)
- Hamburg (Elbe – reiche Hansestadt)
- Bremen (Weser – Erzbistum, Handelsstadt)
- Hameln (Weser – Rattenfänger-Sage)
- Magdeburg (Elbe – Erzbistum)
- Berlin (Spree – Mark Brandenburg)

**Küsten-Knoten (Nordsee):**
- Rungholt (versunkene Stadt)
- Klabautermann (Ostfriesische Küste)

### Kartenkoordinaten der Orte

Quelle der Wahrheit sind **Breite/Länge** (`PLACES` in `campaign_data.py`). Kartenposition und Pixel der neuen Höhenkarte werden daraus berechnet (`geo.py`, `worldmap.py`) – nie von Hand eintragen. Generierte Tabelle:

<!--GEN:PLACES:BEGIN-->
| Ort | Breite | Länge | Karte km O / km S | Kartenposition (Höhenpunkte) | Bedeutung |
|-|-|-|-|-|-|
| Hamburg | 53.5523 | 9.9946 | 195.5 / 159.4 | (791, 645) | Hansestadt, Elbe |
| Lüneburg | 53.2523 | 10.4154 | 224.1 / 192.3 | (907, 778) | Erste Menschenhauptstadt |
| Teufelsmoor | 53.2315 | 8.9321 | 125.1 / 195.5 | (506, 791) | Moorgeister |
| Wilseder Berg | 53.1648 | 9.9321 | 192.0 / 202.5 | (777, 819) | Ley-Knoten Heide, Pantheon-Finale der Region |
| Kloster Medingen | 53.0898 | 10.5321 | 232.2 / 210.2 | (940, 850) | Heidekloster |
| Bremen | 53.0773 | 8.8029 | 116.4 / 212.6 | (471, 860) | Erzbistum, Weser |
| Kloster Ebstorf | 53.0315 | 10.4196 | 224.8 / 216.8 | (910, 877) | Heidekloster |
| Soltau | 52.9857 | 9.8446 | 186.3 / 222.5 | (754, 900) | Heide-Dorf |
| Uelzen | 52.9648 | 10.5571 | 234.2 / 224.0 | (948, 907) | Hansestadt |
| Verden | 52.9232 | 9.2362 | 145.5 / 229.8 | (589, 930) | Bistum |
| Kloster Walsrode | 52.8607 | 9.5946 | 169.7 / 236.6 | (687, 957) | Heidekloster |
| Celle | 52.6232 | 10.0821 | 202.9 / 262.6 | (821, 1063) | Welfen-Residenz |
| Berlin | 52.5190 | 13.4071 | 428.6 / 265.6 | (1734, 1075) | Mark Brandenburg |
| Hannover | 52.3773 | 9.7321 | 179.5 / 290.3 | (726, 1175) | – |
| Braunschweig | 52.2690 | 10.5279 | 233.9 / 301.5 | (946, 1220) | Welfen |
| Magdeburg | 52.1190 | 11.6279 | 309.6 / 316.0 | (1253, 1279) | Erzbistum, Elbe |
| Hameln | 52.1023 | 9.3571 | 154.1 / 321.1 | (624, 1299) | Rattenfänger, Weser |
| Wittenberg | 51.8648 | 12.6487 | 380.8 / 341.2 | (1541, 1381) | Askanier |
| Brocken | 51.7982 | 10.6154 | 241.0 / 353.7 | (975, 1431) | Finale, Walpurgisnacht |
<!--GEN:PLACES:END-->

*Km O / km S* = Abstand von der Nordwest-Ecke der Karte. *Kartenposition* = Welt-Koordinate im Browser in Höhenpunkten (X nach Osten, Z nach Süden, Ursprung in der NW-Ecke).

**Herkunft der Werte:** Aus den am 31.10.2026 kalibrierten Tiles der alten Pixelkarte zurückgerechnet (`lat = 54,8190 − R/240`, `lon = 7,1529 + Q/240`; Restfehler der Kalibrierung ≤ 6 Tiles ≈ 1–2 km). Die alte Karte (`output_SRTM15Plus.png`, 1704 × 920, 8 Bit, ab 450 m gekappt) wird nicht mehr verwendet.

### Nordseeküste
- Klabautermann (Schiffskobold)
- Wattenmeer-Sagen, Rungholt (untergegangene Stadt)
- Der Blanke Hans (personifizierte Sturmflut)
- Wattjungfrauen (verführen Wanderer ins Watt)

### Norddeutsche Tiefebene / Heide
- Moorleichen, Moorgeister
- Irrlichter / Dwersknarren
- Hügelgräber, Heidnische Kultplätze
- Teufelsstein, Hexentanzplätze
- **Wode / Wilde Jagd** (geisterhafte Schar mit schwarzen Hunden)
- **Heidekönigin** (heidnische Priesterinnen-Figur)
- **Zwerge** in Hügelgräbern (klassisch germanisch: Schmiede, Schatzhüter, unterirdisch)

### Weserbergland
- Rattenfänger von Hameln (130 Kinder, 1284)
- Sachsenherzog-Sagen, Widukind-Motive
- Lindwurm-Sagen (Drache-Echos)
- Münchhausen-Region (Bodenwerder)

### Teutoburger Wald
- Externsteine (vorchristlicher Kultort, Sonnwende-Markierung)
- Irminsul (heiliger Pfahl der Sachsen, von Karl dem Großen zerstört)
- Widukind-Widerstand (heidnische Bastion)

### Mecklenburg / Vorpommern
- **Wode / Wod / Fru Gode** (auch weibliche Form als Anführerin der Wilden Jagd)
- **Vineta** (versunkene Hafenstadt, slawisches Atlantis-Pendant)
- Hexen-Sagen (Wismar, Schwerin)
- Herrgottsfuß (Felsspuren als Heiligen-Eindrücke)

### Spreewald / Lausitz (slawisch geprägt)
- **Schlangenkönig** mit goldener Krone
- **Mittagsfrau / Pšezpólnica** (Rätselgeist, gefährlich auf Feldern)
- **Wassermann / Vodnik** (lockt ins Wasser, grüner Anzug)
- **Lutka** (Hauskobolde)
- Irrlichter (Seelen Ertrunkener)
- **Rusalka** (Wassergeister junger Frauen)

### Harz (thematisches Finale)
- **Brocken:** Hexen, Walpurgisnacht
- Wilde Jagd (Wodan / Hackelberg)
- Teufelsmauer (Teufel als Baumeister)
- Roßtrappe und Hexentanzplatz (Brunhilde, Bodo)
- Frau Holle / Holda (Winter, Spinnerinnen)
- Bergmännchen, Berggeister (Bergbau-Folklore)
- Zwerge, Schatzhüter
- Roland-Sagen

### Wassergeister an Flüssen (regionsübergreifend)

Nixen und verwandte Wassergeister können an allen größeren Flüssen vorkommen:
- **Nixen** (germanisch) – Wassergeister in Frauengestalt, locken Menschen ins Wasser
- An Elbe, Weser, Spree, Aller etc.
- **Rusalka** speziell im slawischen Spreewald-Raum
- Nicht zu verwechseln mit **Sirenen** (griechisch, kulturell fremd – nicht im Spiel)
- Atmosphärisch: Schiffer-Sagen, ertrunkene Frauen kehren als Wassergeister zurück
- Mechanisch könnten sie als Knoten-Wesen oder als Gefahrenfeld an Flussüberquerungen funktionieren

---

## New Game+ (1471, 1571 und 1671 eingebaut, spätere Epochen Entwurf)

*Entwurf vom 18.11.2026, 1471 eingebaut am 27.12.2026 auf Kevins Wunsch.*

### Eingebaut: 1471

Start: nach dem Sieg am Brocken „Hundert Jahre schlafen (1471)“, zum Testen F3 → „Zeitsprung“. Daten: `tools/eras/1471.js` und Texte daneben → `python tools/build_era.py` → `data/era_1471.js`; Code: `Era` und `Hunter` in `index.html`; Einheiten mit `era=1471` in `tools/gen_data.py`. Test: `tools/test/era.js`.

- **Vermächtnis (fest, keine Auswahl):** Forschungen und Pfade bleiben, dazu bis zu 16 Wissen, die erkundete Karte, die getragenen Artefakte (bis 3) und die Gebäude, eine Stufe niedriger. Armee, Vorräte und Orte beginnen neu.
- **Orte:** 208 statt 193. 35 bestehende sind verändert (Name, Besatzung, Fraktion, Zustand). **15 sind neu:** Kapelle am Totengrund, Lüneburger Landwehr, Schlachtfeld von Winsen, Richtstätte am Grasbrook, Schleuse der Stecknitzfahrt, Kartause Ahrensbök, Heide, Meldorf, Mitteldorp vor Büsum, Wilsnack, Burgruine Friesack, Kremmer Damm, Ordensburg Süpplingenburg, Wüstung Königshagen, Marienhafe.
- **Fraktionen:** Dänemark, Dithmarschen und der Orden vom Grabe sind neu, aus den Askaniern wird Brandenburg.
- **Orden vom Grabe:** Ein Jagdzug sucht die Armee des Lichs. Ausweichen kostet eine Nachhut. Fällt Süpplingenburg, endet die Jagd.
- **Druckstädte:** Bedrohung wächst schneller, solange Städte mit Druckerpresse frei sind.
- **Waffen:** Büchsen und Geschütze (Schadensart Kugel, müssen nachladen), lange Spieße (schlagen gegen Angreifer zuerst). Zehn neue Einheiten.
- **Gebäude:** Zeughaus der Toten, Knochenpresse, Beinhaus; Hügelgrab Stufe 4, Totenhalle Stufe 3.
- **Forschung:** 9 neue Fragen mit 18 Antworten.
- **Pfade:** Pulver, Legende, Alter; jeder der sechs alten Pfade bekommt eine fünfte Stufe.
- **Heimsuchungen (28.12.2026, in jeder Epoche):** Beim Start eines neuen Spiels wählbar, Daten `afflictions`, Code `Affliction`: Volle Rüstkammern 3 (Bewaffnung wie bei 25 Punkten mehr Bedrohung), Wache Glocken 2 (schneller Läufer, Entsatz nach einer Runde), Geweihte Erde 2, Magere Ernte 3, Kurze Nächte 1, Rachsüchtige Trupps 3, Kaltes Grab 2, Brüchiges Phylakterium 4, Eiliger Orden 2 (nur ab 1471). Die Zahl ist der zusätzliche Ruhm beim Sieg.
- **Ruhm (28.12.2026):** gilt über alle Feldzüge (`localStorage` `harmbringer_meta`, wird mit „Als Datei sichern“ mitgegeben), Daten `glory`, Code `Glory`, Fenster im Menü. Sieg 15, je Runde New Game+ 5, dazu die Heimsuchungen; Pantheon 2, Orden 4, vollständiger Name 2. Jede Tat zählt je Feldzug einmal. Ränge ab 6, 15, 30, 50, 80 schalten ein anderes Startgefolge frei (Moor, Schützen, Schatten, Reiter, Altes Gefolge), gleich stark wie das übliche: mehr Abwechslung, kein Vorteil.
- **Noch nicht gebaut:** andere Startgräber, Lich-Ursprünge, Auswahl beim Vermächtnis.
- **Balance (gemessen 27.12.2026, `design/balance_bericht.md` Abschnitt 8):** Die Lebenden erinnern sich. Je mitgebrachter Forschung und Pfadstufe haben sie 2,2 % mehr Lebenspunkte und Schaden (`veterans`), im Ortsfenster als „Gewarnt“ sichtbar. So ist 1471 mit und ohne Vermächtnis etwa so schwer wie 1371.

### Eingebaut: 1571 (30.12.2026, Vorschlag von Claude, Kevin hat ihn noch nicht gesehen)

Start: nach einem Sieg in 1471 oder F3 → „Zeitsprung“. Daten: `tools/eras/1571.js`, Texte daneben → `python tools/build_era.py 1571`. **Epochen liegen übereinander:** 1571 = 1371 + 1471 + 1571 (`Era.layers`), jede Datei enthält nur, was sich ändert. Test: `tools/test/later_eras.js 1571`.

- **Die Zeit:** Hungerjahre 1570–72, Allerheiligenflut (1. November 1570), zwei Kirchen, die ersten großen Hexenprozesse, Ende des Dreikronenkriegs. Dörfer sind kleiner, der Lich beginnt mit mehr Leichen.
- **Der Dreh:** Das Feuer auf dem Brocken haben diesmal nicht die Hexen angezündet, sondern die Hexenjäger. Der Lich wacht auf und stellt fest, dass andere mit seiner Rache schneller waren. Am Brocken stehen Hexenkönigin und Hexenjäger zum ersten Mal auf derselben Seite. Die Hebamme der Bronzezeit (erste Erinnerung) zeigt: Das Bannlied war einmal ein Wiegenlied.
- **Orte:** 218. Zehn neu: Vahler Heide (letzte Ritterschlacht 1519, zwei Stunden vom Hügelgrab), Sievershausen, Dusenddüwelswarf, Torum im Dollart, Kohlhasenbrück, Altona, Clausthal, Galgenberg vor Hildesheim, Brandstätte im Elm, Drakenburg. Rund 45 veränderte, darunter Wittenberg mit Fausts Studierstube, Wolfenbüttel mit der Alchemistin Anna Zieglerin, Spandau als Zitadelle, die Täuferkörbe von Münster, der „Adler von Lübeck“.
- **Fraktionen:** Klerus wird „Beide Kirchen“ (Prädikanten statt Engel), der Orden vom Grabe wird zu den **Hexenjägern** (früher unterwegs, schneller, kämpfen mit Feuer), die Hanse bezahlt Söldner, Dänemark ist kriegserprobt, Dithmarschen hält nur noch Heide.
- **Einheiten:** Musketier, Hexenjäger, Prädikant, der Hexenrichter; untot: **Aschenhexe** (wirft Feuer, verflucht) und **Galgenmann** (lautloser Meuchler).
- **Gebäude:** Aschenkeller (nach einer Brandstätte), Galgenhof (nach einem Galgen), Zeughaus Stufe 4. **Forschung:** 6 Fragen, 12 Antworten. **Pfade:** Glut, Galgenfrist.
- **Offen:** Balance über einen ganzen Feldzug messen; Bündnis mit den verfolgten Hexen als echte Wahl (die Erbinnen verschonen oder nicht) – braucht Kevins Entscheidung.

Der Rest dieses Kapitels ist der ursprüngliche Entwurf; wo er abweicht, gilt die Liste oben.

**Idee in einem Satz:** Nach dem Sieg am Brocken beginnt ein neuer Feldzug auf derselben Karte, **hundert Jahre später** (Abschnitt 7). Der Lich verliert fast alles, nimmt aber ein **Vermächtnis** mit. Die Lebenden **erinnern sich** und sind besser vorbereitet. Wer will, legt sich freiwillig **Heimsuchungen** auf, für mehr Ruhm.

### Erzählung

### Eingebaut: 1671 (30.12.2026, Vorschlag von Claude, Kevin hat ihn noch nicht gesehen)

Start: nach einem Sieg in 1571 oder F3 → „Zeitsprung“. Daten: `tools/eras/1671.js` und Texte daneben → `python tools/build_era.py 1671`, liegt über 1371 + 1471 + 1571. Test: `tools/test/later_eras.js 1671`.

- **Die Zeit:** 23 Jahre nach dem Dreißigjährigen Krieg. Leere Dörfer (Besatzung −20 %), volle Festungen, stehende Heere, Schweden an der Küste, die Herzöge liegen vor Braunschweig (historisch: Mai und Juni 1671).
- **Der Dreh:** Aus den Hexenjägern ist eine Behörde geworden, die **Seuchenkommission**. Die Verordnung: Tote werden sofort verbrannt. **Neue Regel** (`burnt` in den Epochen-Daten, `Battle.victoryLoot`): Städte und Kirchen geben 45 %, Dörfer 20 % weniger Leichen, dafür bleibt je 12 bzw. 20 Gefallene eine Seele. Leichen kommen jetzt vor allem von den Schlachtfeldern des Kriegs und aus dem Meer.
- **Das Ende:** Die Hexenkönigin hat das Lied halb vergessen, der Lich summt ihr, was fehlt. Der nächste, der die Glut anbläst, ist ein frierender Schreiber.
- **Orte:** 228. Zehn neu: Lützen, Breitenfeld, Massengrab von Wittstock, Lutter am Barenberge, Dessauer Brücke, Elbufer unterhalb von Magdeburg, Alt-Nordstrand (Burchardiflut 1634), Glückstadt, Quarantäne am Zollenspieker, Kalkgruben im Elm. Rund 65 veränderte, darunter Magdeburg (Guerickes Halbkugeln), Hamburg (Hennig Brands Phosphor, 1669), Wolfenbüttel (Bibliothek), Osnabrück (Friedenssaal), Münster (Bischof von Galen), Rinteln (Hexengutachten), Stralsund, Wismar, Altona, Kiel.
- **Fraktionen:** Schweden neu (Wappen drei Kronen), Fürstbischöfe, Seuchenkommission, Kurbrandenburg; Lüneburg und Uelzen gehören den Welfen, Oldenburg Dänemark, Magdeburg, Halberstadt und Minden Brandenburg.
- **Einheiten:** Marodeur und Mineur (Untote), Grenadier, Kürassier, Pestarzt, Oberst der Seuchenkommission. Neue Fähigkeiten: Handgranate, Pulverfass (einmal je Schlacht), Theriak.
- **Gebäude:** Minengang (Mineur, erst eine Grube oder Festung erobern), Tross der Toten (Marodeur, erst ein Schlachtfeld erobern), Beinhaus Stufe 3. **Forschung:** 6 Fragen, 12 Antworten. **Pfade:** Dreißig Jahre, Das Nichts.
- **Balance** (Bot, gemischt, 100 Tage): volles Vermächtnis 30 Orte, ohne Vermächtnis 15 (1571: 37 und 12).

Das Ende des ersten Feldzugs deutet es schon an: Der Lich schläft, weil seine Rache erfüllt ist, aber auf dem Brocken bläst ein Mädchen in die letzte Glut. Hundert Jahre später (1471, 1571, 1671) tanzen dort wieder Hexen, Erbinnen dieses Mädchens. Ihr Feuer weckt seinen Hass, und er steht geschwächt wieder auf, um erneut Rache zu nehmen. Der Kreislauf trägt jedes weitere New Game+. Die Lebenden haben aus dem ersten Zug gelernt: Kirche, Hanse und Fürsten halten zusammen, und ein neuer Gegenspieler ist unterwegs. Neue Story-Bilder für Erwachen und Ende, der Chronist zitiert aus „dem ersten Buch“.

### 1. Vermächtnis: was der Lich mitnimmt

Am Endbildschirm wählt der Spieler eine kleine Auswahl, zum Beispiel **3 aus 6**. Alles andere beginnt neu: Armee, Vorräte, Gebäude, Orte.

| Vermächtnis | Wirkung im neuen Feldzug |
|-|-|
| Ein Artefakt | Ein gewähltes Artefakt liegt von Beginn an im Inventar |
| Ein Ahne | Ein erweckter Ahne (Reiterfürst, Hünenkönig, Widukind, Ratsherr) steht von Beginn an bereit |
| Erinnerung der Pfade | +2 Skillpunkte zu Beginn; ein gelernter Pfad bleibt bis Stufe 1 bestehen |
| Altes Wissen | Die Hälfte des Wissens; bekannte Einheiten bleiben bekannt, ihre Gebäude müssen neu gebaut werden |
| Die Karte | Das erkundete Land bleibt aufgedeckt (`c.explored`), die Orte aber nicht erobert |
| Ein Ley-Knoten | Ein assimilierter Pantheon-Sitz bleibt Ley-Knoten (Sprungziel), das Pantheon selbst steht wieder |

### 2. Die Lebenden erinnern sich

Das ist der Kern: Nicht nur mehr Lebenspunkte, die Welt reagiert anders.

- **Bedrohung startet nicht bei 0:** Jede Fraktion beginnt bei 20 % („Latente Erinnerung“). Fraktionen, die im ersten Zug ausgelöscht wurden, beginnen bei 40 %.
- **Doktrinen Stufe 2:** Jede Fraktion verschärft ihre Richtung. Welfen-Ritter zusätzlich mit „Zuschlagen und weg“, die Hanse mit Glocken in jedem Ort ab Größe 16, der Klerus weiht Boden um jede Kirche schon vor dem Kampf. Daten wie heute in `factions[*].doctrine`, dazu ein Block `ngPlus`.
- **Der Gegenspieler – „Orden vom Grabe“:** Ein neuer, wandernder Trupp aus Hexenjägern, Priestern und Rittern, der die Armee des Lichs **sucht**, statt Orte zurückzuerobern. Er folgt Spuren (totes Land, Kämpfe) und wird mit jeder Begegnung stärker, wenn er entkommt. Besiegt man seinen Großmeister, bringt das ein eigenes Artefakt. Er macht die Weltkarte gefährlich, ohne dass es nur um Zahlen geht.
- **Neue Pantheon-Mitglieder:** Jedes Pantheon bekommt ein viertes Mitglied (z. B. Frau Holle im Harz, Fru Gode in Mecklenburg, der Blanke Hans selbst als wandernder Sturm im Wattenmeer). Der Ley-Bund wird stärker.
- **Bündnis früher:** Die Lebenden schließen sich schon ab 75 % Bedrohung zusammen statt ab 90 %.

### 3. Heimsuchungen: freiwillige Erschwernisse

Vor dem Start schaltet der Spieler Heimsuchungen ein, wie die „Hitze“ in Hades oder die „Aufstiege“ in Slay the Spire. Jede bringt **Ruhm** (Punkte am Ende, Freischaltungen). Schwierigkeitsstufen gibt es seit dem 28.12.2026 nicht mehr.

| Heimsuchung | Wirkung | Ruhm |
|-|-|-|
| Wache Glocken | Jede Wache ruft sofort, Glöckner laufen doppelt so schnell | 2 |
| Geweihte Erde | Um jede Kirche und jedes Kloster liegt heiliger Boden | 2 |
| Magere Ernte | −25 % Leichen aus Kämpfen | 3 |
| Kurze Nächte | Die Nacht dauert nur noch 4 statt 6 Stunden | 1 |
| Rachsüchtige Trupps | Trupps ziehen auch los, wenn die Armee in der Nähe ist | 3 |
| Eiliger Orden | Der Gegenspieler ist von Tag 1 an unterwegs | 2 |
| Brüchiges Phylakterium | Der Lich steht nach dem Kampf nicht mehr wieder auf | 4 |
| Kein Hügelgrab-Heilen | Heilung nur noch nach Siegen | 2 |

### 4. Was man freischalten kann (Ruhm)

- **Andere Startgräber:** Externsteine (Westen, Wodan-Kult als Nachbar), Rungholt (Küste, Start bei Ebbe), Kyffhäuser (Süden, nah am Harz – schwer). Jedes Grab mit eigenem Start-Ahnen und eigener Startarmee.
- **Lich-Ursprünge:** Der Lich kann ein anderer sein, z. B. ein ertrunkener Ratsherr (Wasser-Untote billiger, Feuer schadet doppelt) oder ein Bronzezeitkönig (Reiter und Ahnen stärker, keine Geister). Jeder Ursprung mit einer eigenen Aura statt „Herrschaft“.
- **Einheiten-Varianten** in den Gebäuden, z. B. „Brandgerippe“ als Knochenwerkstatt Stufe 4.
- **Chronik-Seiten:** Kurze Texte und Story-Bilder, die im ersten Zug nicht vorkommen.

### 5. Ziel des neuen Feldzugs

Damit der zweite Zug nicht nur den ersten wiederholt, ändert sich das Ziel. Zur Wahl beim Start:

- **Die Krone der Heide:** alle fünf Pantheons assimilieren (kein Brocken nötig).
- **Der Großmeister:** den Orden vom Grabe vernichten, bevor er das Hügelgrab erreicht. Der Orden greift dann das Hügelgrab an, siehe offene Frage „Hügelgrab angreifbar“.
- **Der Brocken, aber anders:** Die Hexenkönigin ist wiedergeboren und verbündet mit dem Orden. Der Endkampf hat mehrere Phasen.

### 6. Technik (Skizze)

- **Meta-Profil getrennt vom Spielstand:** `localStorage` `harmbringer_meta` mit Ruhm, Freischaltungen und gespeichertem Vermächtnis. Spielstände bleiben, wie sie sind. Beim Sichern als Datei wird das Profil mitgegeben.
- Im Spielstand: `c.ngPlus = { level, legacy: [...], afflictions: [...], goal }`. Stufe 2, 3 … verschärfen die Werte weiter (wie `DIFF()`, nur aufsteigend).
- Daten in `world_data.js`: `newGamePlus: { legacies, afflictions, doctrines2, order, goals }`. Die Werte wirken über die bestehenden Wege: `Doctrine.mods`, `DIFF()`, `Raids`, `Story`.
- Der Endbildschirm (`UI.showEndModal`) bekommt „Neuer Feldzug+“ mit der Vermächtnis-Wahl.
- Testen: Der Kampagnen-Bot (`tools/test/campaign.js`) bekommt einen Parameter `ngplus`, damit sich Stufe 1–3 messen lassen.

### 7. Epochen: jedes New Game+ hundert Jahre später (Kevin, 18.11.2026: „finde das super“)

Jedes New Game+ springt **100 Jahre in die Zukunft**. Der Lich ist unsterblich, die Lebenden nicht: Sie kennen ihn nur noch als Legende, haben sich aber mit den Mitteln ihrer Zeit auf seine Rückkehr vorbereitet. Die Karte bleibt, die Welt darauf verändert sich.

**Keine feste Zahl an Epochen** (Kevin, 18.11.2026): Sie kommen nach und nach dazu, vielleicht werden es mehr, vielleicht nicht. Jede Epoche ist für sich spielbar, sobald sie fertig ist; das New Game+ endet bei der jüngsten vorhandenen (danach Durchgänge in derselben Epoche mit höherer Stufe). Hinweis für spätere Epochen: Ab etwa 1800 (Eisenbahn, Telegraf, Maschinengewehr) ändert sich der Ton stark – dann bewusst entscheiden, wie weit die Dürer-Totentanz-Welt tragen soll.

| Epoche | Zeitbild Norddeutschland | Die Lebenden gegen die Untoten | Mythen | Bildstil |
|-|-|-|-|-|
| **1371** Spätmittelalter (Grundspiel) | Hanse wächst, Lüneburger Erbfolgekrieg, Klöster überall | Ritter, Armbrust, Glocken, Weihwasser | voll lebendig, alle Pantheons | Holzschnitt (Dürer) |
| **1471** Hanse auf dem Höhepunkt | reiche Hansestädte, Buchdruck, Landsknechte | erste Handbüchsen und Feldschlangen, Landsknecht-Haufen mit Pike; **Flugblätter** tragen den Alarm schneller (Bedrohungswellen schneller) | etwas schwächer, Wilde Jagd noch stark | handkolorierter Holzschnitt (Schedelsche Weltchronik, Schongauer) |
| **1571** Reformation und Hexenverfolgung | Klöster aufgelöst (werden Güter, Schulen, Spitäler), Hexenprozesse auf dem Höhepunkt | **Hexenjäger** als eigentliche Untoten-Jäger, Pike und Muskete, Brandmunition; Hexen sind jetzt Verfolgte – möglicher Bündnispartner? | geschwächt, manche Mitglieder verschwunden | handkolorierter Kupferstich (Bruegel, Braun & Hogenberg) |
| **1671** nach dem Dreißigjährigen Krieg | entvölkertes Land, stehende Heere, Festungen mit Bastionen, Moorkolonisierung beginnt | Musketiere in Linie, Festungsartillerie, Kartätschen; Garnisonen statt Bürgerwehr | fast verblasst; Moore schrumpfen, Moorgeister verlieren Land | Radierung (Merian, Callot) |
| *1771* (Idee) | Aufklärung, Universitäten, Trockenlegung der Moore | Kanonen, Feuerwehr, Pockenimpfung, erste Gedanken an Feuerbestattung | Mythen gelten als Aberglaube | Radierung mit Aquatinta (Chodowiecki, Goya) |

**Was sich je Epoche ändert (alles als Daten):**

- **Einheiten der Lebenden:** pro Epoche und Fraktion eine Ersatz-Tabelle (`eras[era].units`), z. B. `armbrust` → `handbuechse` (1471) → `musketier` (1571/1671), `ritter` → `landsknecht` → `kuerassier`. Grob 10–15 neue gegnerische Einheiten pro Epoche.
- **Doktrinen:** Jede Fraktion bekommt eine Epochen-Doktrin (ersetzt „Doktrin Stufe 2“ aus Abschnitt 2). Der **Orden vom Grabe** wechselt die Gestalt: 1471 Bruderschaft mit Reliquien, 1571 Hexenjäger, 1671 Festungskommandant mit Garnison.
- **Orte:** wachsen oder ändern ihre Art. Hamburg und Lübeck werden größer und bekommen Bastionen, Klöster werden 1571 weltliche Orte (keine Engel mehr, aber Spitäler mit Heilern), Moore schrumpfen ab 1671 und werden Dörfer. Rungholt bleibt versunken, Vineta auch.
- **Schadens-Tabelle:** neuer Schadenstyp **Schießpulver** (Kugel). Gegen Knochen schwach, gegen Fleisch stark, ignoriert schwere Rüstung teilweise. Schwere Rüstung verliert mit den Epochen an Wert.
- **Schleichen:** Laternen an den Toren, später Nachtwächter mit festen Runden. Die Nacht schützt weniger. Dafür hören Musketiere schlechter (Lärm der eigenen Waffen).
- **Leichen-Wirtschaft:** Ab 1671 verbrennen die Lebenden ihre Toten in befallenen Gegenden – solche Orte geben kaum Leichen. Das greift den Engpass des Spiels direkt an und zwingt zu neuen Wegen (Seelen, Knochen, Schlachtfelder des Dreißigjährigen Kriegs als große Leichenfelder).
- **Wissen:** Mit verblassenden Mythen gibt es weniger Wissen aus mythischen Orten, dafür mehr aus **Bibliotheken und Universitäten** (Rostock 1419, Helmstedt 1576, Kiel 1665 …).

**Auch die Meute modernisiert sich unfreiwillig:** Gefallene Musketiere werden untote Musketiere, gefallene Landsknechte untote Pikeniere. Der Lich lernt die Waffen seiner Feinde, indem er ihre Toten erhebt – wie heute die untoten Fassungen besiegter Gegner über Wissen.

**Umsetzung (Skizze):**

- Eine **Datenschicht pro Epoche** über der unveränderten Karte: `eras` in `world_data.js` mit Einheiten-Ersatz, Doktrinen, Ortsänderungen, Schadensregeln, Erzähltexten. `c.era` im Spielstand.
- **Figuren-Baukasten** (`tools/build_units.py`) um Ausrüstung erweitern: Muskete, Pike, Bandelier, breitkrempige Hüte, Morion-Helm, Kürass. So entstehen neue Figuren aus vorhandenen Teilen.
- **Bildstil je Epoche festgelegt** (18.11.2026, Stilteile der Prompts in `design/ui_bilder.md`, „Stil je Epoche“): 1371 Dürer-Holzschnitt; 1471 handkolorierter Holzschnitt nach der Schedelschen Weltchronik und Schongauer; 1571 handkolorierter Kupferstich nach Bruegel und Braun & Hogenberg; 1671 Barock-Radierung nach Merian und Callot; 1771 Radierung mit Aquatinta nach Chodowiecki und Goya; 1871 Holzstich nach Doré und Menzel. Dazu neue Story-Bilder für Erwachen und Ende jeder Epoche, Papier und Rahmen des UI je Epoche.
- **Reihenfolge beim Bauen:** erst 1471 vollständig (wenige Feuerwaffen, viel vom Bestehenden nutzbar), daran die Balance mit dem Kampagnen-Bot messen, dann die nächste Epoche.

### Offene Fragen an Kevin

1. ~~Gleiche Karte oder neue Region?~~ Entschieden (18.11.2026): gleiche Karte, jedes New Game+ 100 Jahre später (Abschnitt 7). Eine neue Region bleibt für eine spätere zweite Kampagne denkbar.
2. Soll das Vermächtnis eine **Auswahl** sein oder fest (alles ein bisschen)?
3. Gefällt der **Orden vom Grabe** als Gegenspieler, oder lieber eine bekannte Gestalt (z. B. ein Inquisitor mit Namen)?
4. Ruhm und Freischaltungen über mehrere Feldzüge hinweg – oder jedes New Game+ für sich?

## Offene Fragen / Später entscheiden

- **Basis-Bedrohung:** Kann die Basis angegriffen werden? (In Heroes-Kampagnen war sie auch nicht sicher) – noch offen
- Mana/Ressourcen-System im Kampf: Wie werden aktive Fähigkeiten ausgelöst?
- ~~Welche Gebäude-Typen in der Basis konkret?~~ → Vorschlag im Kapitel Heide-Kampagne
- ~~Ort des Phylakteriums~~ → **entschieden 02.11.2026: Hügelgrab in der Lüneburger Heide.** Der Kalkberg bleibt nur Erzählmotiv (siehe Startort)
- Wie wird eine Armee zwischen Expeditionen rekonfiguriert?
- Wände einreißbar / durch große Einheiten überwindbar? *(Erstmal: nein)*
- Werden eigene Tote als Ressource recycled?
- Wie genau verhalten sich "führerlose" Einheiten, wenn ein Anführer fällt?
- **Size 4 auf dem Hex-Grid:** Belegt ein Fleischriese ein Feld oder mehrere? (Visuell ragt er über Nachbarfelder; Regel muss das klar zeigen)
- **Werte von `Rend`** in der Power-Defense-Matrix sind ein erster Vorschlag – im Spieltest prüfen
- **Token-Modus:** automatisch per Zoom oder nur per Taste?
- **HeathSpirits als eigene Fraktion** oder Teil von `Witches`? (Aktuell eigene: Naturgeister haben keinen Zirkel und rivalisieren mit den Druidinnen – passt zum Patchwork der Heide)
- Werte der Heide-Gegner sind erste Vorschläge – im Phase-3-Prototyp gegen Ghul/Skelett testen

**Vorschläge zu offenen Fragen (01.11.2026 – zur Bestätigung):**

| Frage | Vorschlag | Begründung |
|-|-|-|
| Size 4 auf dem Grid | Belegt **1 Feld**, aber **Nachbarfelder kosten Gegner +1 Bewegung** („Masse"). Sockel ragt sichtbar über die Nachbarfelder | Keine Sonderregeln fürs Pathfinding, trotzdem fühlt sich der Riese groß an – und die Optik passt zur Regel |
| Führerlose Einheiten | Fällt ein Anführer und das Budget wird überschritten, erhalten die **zuletzt rekrutierten** Einheiten über dem Limit `Leaderless`: −2 Initiative, kein Konter, verlieren 2 HP/Zug („Zerfall") bis Budget wieder passt oder Kampfende | Spürbar, aber kein sofortiger Verlust; sichtbar über gebrochenes Banner |
| Eigene Tote recyceln | **Ja, bei Sieg**: eigene Gefallene liefern 50 % ihrer Leichen-/Knochenkosten zurück. Geister und Maschinen nichts | Thematisch („ein Lich wirft nichts weg"), mildert Permadeath ohne ihn aufzuheben |
| Token-Modus | **Automatisch** ab Zoom-Schwelle, zusätzlich Taste **T** zum Umschalten | Übersicht ohne Pflicht-Taste, Profis behalten Kontrolle |
| HeathSpirits eigene Fraktion | **Ja, bleibt eigen** | Zwergenkönig und Wode gehören dazu; Witches bleiben die menschlichen Zirkel |

**Bereits entschieden (war ursprünglich offen):**
- Initiative-System → tick-basiert (Wildfrost-artig), `nächster_Zug += 10 - Initiative` (siehe Einheiten-Datenstruktur)
- Sichtberechnung in Stealth-Phase → Raycast statt Höhenmathematik, 90°-Kegel (siehe Sicht- und Sinne-System)
- Freund/Feind-Kennung → über Sockel-Form (glatt/gezackt), nicht nur Farbe

---

## TODO (Implementierung)

**Kamera:**
- Maus-Drehung mit gehaltener Taste
- Maus am Bildschirmrand für Bewegung
- Pivot ans Spielfeld klemmen (kann nicht aus der Welt rausfahren)
- Bewegungsgeschwindigkeit von Zoom-Stufe abhängig machen (rausgezoomt = schneller bewegen)
- Zoom-Schwelle für Token-Modus festlegen

**Weltkarte (Browser):**
- ✅ Prototyp `prototypes/worldmap/index.html`: Gitter folgt Kamera, Zoom-abhängiger Vertex-Abstand, Bodentypen mit weichen Übergängen, Wasser, Orte
- Echtes Höhenmodell (GeoTIFF) → `worldmap.py` → `build_webmap.py --dem`
- Landbedeckung statt Heuristik (`--landcover`), Waldtextur
- Wege-Graph, Reise, anklickbare Knoten
- Fog-of-War- und Gefahren-Maske im Shader
- Flüsse als Linien + Flussnetz als Daten

**Schlachtfeld-Tiles:**
- 28 FloorType-Materialien (eines pro Typ)
- Instanziertes Mesh pro FloorType
- Per-Tile zufällige Y-Rotation in 60°-Schritten (Variation gegen Kachel-Look)
- Tile-Mesh nach unten verlängern, damit zwischen Höhenstufen keine Lücken klaffen
- Optional später: verschiedene Meshes pro FloorType statt nur Material-Varianten

**Gebäude / Objekte:**
- Prozedurale Karten-Generierung mit Footprints (Häuser, Türme, Ruinen)
- Validierung beim Platzieren (Tile frei? Türen zeigen auf begehbares Tile?)
- Zerstörte Wände temporär speichern (Dictionary mit Zerstörungstag, lazy Heilung nach n Tagen)

**Einheiten-Visualisierung (neu):**
- ~~`world_data.js` aus den CSVs erzeugen~~ erledigt (Einheiten, Schadensmatrix, Leichenqualität, Regeln). Offen: Fähigkeiten und Paletten im Spiel nutzen
- `DT_UnitVisuals` anlegen (Modell, Icons, Animationen je Einheit)
- Einheiten-Material mit Primär/Akzent/Leucht-Parametern aus `DT_FactionPalettes`
- Sockel-Mesh (glatt / gezackt / gestrichelt) + Sockel-Zustände (aktiv, ausgewählt, gezogen)
- Lesbare Platzhalter nach Rollen-Grundform, Höhe nach Size
- Overhead-Widget: HP-Segmente, SoulShield-Überlagerung, Status-Icons (max 3), Rang-Abzeichen
- Schadensvorschau: Ghost-Segmente + Effektivitäts-Pfeil aus Power-Defense-Matrix
- Standard-Treffereffekt pro PowerType (11 Stück, zuerst als farbige Platzhalter-Partikel)
- Leichen-Objekt pro Todesart + Hover-Info

**Interaktion:**
- Klick-Detection auf Tiles (über unsichtbares Collision-Mesh, da instanzierte Meshes keine einzelnen Objekte haben)
- Wand-Platzhalter spawnen (rote Rechtecke = Wall, gelbe Dreiecke = Cover, etc.)
- Mouse-Over-Anzeige der Wandtypen bei Tastendruck/Haken
- Alt halten = alle Overheads einblenden

**Wahrnehmung (Stealth-Phase):**
- Sicht/Hören/Geruch an der Einheit speichern (nicht am Tile)
- Sichtkegel 90°, Geruch/Gehör 360° als berechnete Reichweite
- Sichtkegel als Bodendecal, „?" / „!"-Indikatoren über Gegnern

**VR (langfristig):**
- Weltkarte als Tischmodell (Kriegsrat-Fantasie); Streaming entfällt durch die Landschaftskarte

---

## Sicht- und Sinne-System

### Phasen-Aufteilung

- **Stealth-Phase (vor Kampf):** Sicht relevant, Sinne werden geprüft (Sicht 90° Kegel, Geruch/Gehör 360°)
- **Kampf-Phase:** Alle Einheiten gegenseitig sichtbar. Nur Reichweite und Höhe relevant für Angriffe

Sichtberechnung läuft also nur in der Stealth-Phase. Im Kampf entfällt der Aufwand komplett.

### Sichtberechnung

**Berechnungsmodell:** Option 2 (in der Diskussion) – nach jedem Zug alle Einheiten neu berechnen. Bei 8x8 bis 16x16 Feldern und 10-20 Einheiten ist das performance-technisch trivial (Mikrosekunden).

**Algorithmus (90° Kegel, SightRange als Reichweite):**

1. **Blickrichtung:** Eine von 6 Hex-Richtungen
2. **Kegel:** 3 von 6 Richtungen (Blickrichtung + je eine links/rechts)
3. **Eingrenzung:** Rechteckiger Bereich Q±SightRange, R±SightRange
4. **Hex-Distanz:** `max(|ΔQ|, |ΔR|, |ΔQ+ΔR|) ≤ SightRange`
5. **Kegelfilter:** Tile im 90° Sektor?
6. **Sichtlinie:** Visueller Raycast (Line Trace) statt Höhenberechnung

**Wichtig:** Raycast statt Höhenmathematik, weil visuelle Darstellung und berechnete Sichtlinie sonst auseinanderlaufen können. Spieler sieht was das System sieht.

Berechnung läuft parallel zur Bewegungsanimation – synchron nach Animation reicht völlig (Berechnung dauert Mikrosekunden, Animation 0.5-1 Sekunde).

**Raycast-Ziel:** Kopfhöhe der Zieleinheit nach `Size`-Tabelle. Dadurch ist ein Fleischriese hinter einer Mauer sichtbar, ein Skelett nicht – exakt so, wie es auf dem Bildschirm aussieht.

### Einheiten sind stationär in Stealth-Phase

Einheiten haben feste Blickrichtung. Keine Patrouillen, kein automatisches Drehen. Spieler bewegt sich um sie herum.

### Geruch und Gehör

- 360° Radius (kein Kegel)
- HearRadius = wie weit eine Einheit hört
- SmellRadius = wie weit eine Einheit riecht
- Entdeckung durch Gehör: `NoiseLevel` des Eindringlings gegen `HearRadius` des Wächters
- Entdeckung durch Geruch: `ScentLevel` des Eindringlings gegen `SmellRadius` des Wächters
- Geruch wahrscheinlich durch Windrichtung modifiziert (noch nicht implementiert)

### Mechanik: Späher verlieren sich

In Gebieten mit Irrlichtern, Moorgeistern können Späher vom Weg abkommen. Mögliche Konsequenzen:
- Späher kommt verspätet zurück
- Späher kommt mit falschen Informationen zurück
- Späher kommt nicht zurück (verloren/tot)

Gebiete: Teufelsmoor, andere Moore, Spreewald, nebelige Heide-Stellen. Höherwertige Späher (z.B. Geisterspäher) sind weniger anfällig.

---

## Technik (Browser)

**Plattform:** Browser, ohne Engine. Repo: `Frozenenenen/Harmbringer_online`, veröffentlicht über GitHub Pages.

| Teil | Ort im Repo | Technik | Start |
|-|-|-|-|
| Spielbares Spiel | `index.html`, `data/world_data.js`, `data/heightmap.js` | Three.js r160, eine Datei, kein Build-Schritt | Doppelklick (file://) oder GitHub Pages |
| Weltkarte (Prototyp) | `prototypes/worldmap/` | WebGL2 direkt, keine Bibliothek | nur über Webserver / GitHub Pages (lädt Daten per `fetch`) |
| Einheitenbuch | `prototypes/einheitenbuch/` | HTML + SVG | Doppelklick oder GitHub Pages |
| Design und Daten | `design/` (dieses Dokument, CSV-Tabellen) | – | – |
| Werkzeuge | `tools/` | Python 3 (numpy, Pillow nur für die Karten-Pipeline) | Kommandozeile |

### Bausteine

Im Spiel als Klassen in `index.html`:

| Baustein | Aufgabe | Nicht zuständig für |
|-|-|-|
| `WorldData` | Spielwerte aus `world_data.js` bereitstellen | – |
| `Battlefield` | Hex-Gitter des Kampfes: Tiles, `hexToWorld`, Nachbarn, Distanz | Spielregeln, Einheiten |
| `TerrainRenderer` | Weltkarte als Landschaft: Gitter folgt der Kamera, Höhen und Bodentypen aus Datentexturen, Bodentexturen mit weichen Übergängen | – |
| `VegetationRenderer` | Bäume, Büsche, Steine, Gras, Schilf auf der Weltkarte: Low-Poly, instanziert, nach Bodentyp (`VEG_RULES`), 6 % der Felder nehmen den Bodentyp eines Nachbarn für natürliche Ränder | – |
| `TileRenderer` | Hex-Tiles im Kampf zeichnen, ein instanziertes Mesh pro FloorType | – |
| `CameraController` | Bewegen, Drehen, Zoomen | – |

Globale Werte (z. B. Hex-Größe) liegen an einer Stelle. Breite und Höhe des Schlachtfelds gehören dagegen zum jeweiligen Kampf, nicht in die globale Konfiguration.

### Spielwerte

Die CSV-Tabellen in `design/data/` sind die Quelle der Wahrheit. Das Spiel liest `data/world_data.js`; `gen_data.py` schreibt dort die Bereiche zwischen `// <GEN:UNITS>` und `// <GEN:RULES>`:

- **Einheiten:** Die Liste `GAME_UNITS` ordnet jeder Spiel-Kennung (`ghul`, `ritter` …) eine Design-Zeile zu und ergänzt Platzhalter-Form, Farbe und Wissens-Voraussetzung. Knochenkosten zählt das Spiel 60-fach.
- **Regeln:** Schadensmatrix (inkl. Reißen), Leichenqualität je Schadensart, Initiative `2520 / Ini` (eine Runde = 1008 Ticks), MagicResist prozentual, SoulShield als Pool, der jeden Schaden zuerst schluckt und sich im Kampf nicht erneuert.
- **Stapel (wie Heroes of Might and Magic):** Gleiche Einheiten einer Seite stehen im Kampf als *eine* Figur mit Anzahl (×3). Schaden des Stapels = Einzelschaden × Anzahl (Konter ebenso). Erlittener Schaden wird vom Gesamt-LP abgezogen; es sterben so viele, wie der Schaden hergibt, nur die vorderste Einheit ist angeschlagen (3 × 8 LP, 12 Schaden → 1 tot, 1 mit 4 LP, 1 unversehrt). Heilung flickt nur die vorderste, erweckt keine Toten. SoulShield-Pool = Wert × Anzahl. Jede gefallene Einheit bringt Beute. Auf der Weltkarte bleibt die Armee eine Liste einzelner Untoter (Rekrutierung, Kommando-Punkte).
- **Mengen ×4 (Stapel-System):** Startarmee Lich + 12 Ghule + 8 Skelette, Besatzungen ×4 (Unikate bleiben einzeln), Startressourcen und Eroberungsbeute ×4 (Wissen unverändert), Kommando-Limit 60 (+12 je mythischem Ort; seit 28.12.2026 ×5: 300 und +60), Bedrohung +4 Einheiten je 25 %. Beute pro Kill bleibt gleich – bei viermal so vielen Gegnern ergibt das von selbst ×4.
- **Gegner-Stapel aufteilen:** Eine Einheitenart darf auf bis zu 3 Stapel verteilt werden, jeder Teil behält mindestens 4 Einheiten. Höchstens 8 Stapel, und die nur ab 4 verschiedenen Einheitentypen; darunter höchstens 2 Stapel pro Typ (Dorf: 2 × 8 Bauern statt 1 × 16). Regeln in `world_data.js` → `stacks`. Spieler-Stapel teilen kommt später.
- **Ziehen und Angreifen in beliebiger Reihenfolge:** Jede Einheit darf pro Zug einmal ziehen und einmal angreifen. Greift sie zuerst an, bleiben danach nur 2/3 ihrer Bewegung (abgerundet, mindestens 1 Feld) – Fernkämpfer können so zurückweichen, aber nicht weit.
- **Lich wächst mit der Armee:** Zu Kampfbeginn pro belegtem Kommando-Punkt +2 LP, +0,25 Schaden, +0,25 Seelenschild (Startarmee mit 32 Punkten: 104 LP, 16 Schaden, 18 Seelenschild). Der Bonus gilt nur im Kampf; Wunden werden anteilig auf die Kampagnen-LP umgerechnet.
- **Weitere Orte (Nov. 2026):** 126 neue Orte füllen die ganze Karte – Holstein, Lübeck und Schleswig im Norden, Mecklenburg und Pommern mit Rügen, Uckermark, Havelland und Lausitz im Osten, Anhalt, Saale und Leipzig im Südosten, der Harzrand mit Goslar, Halberstadt und Quedlinburg, Weserbergland und Westfalen, Oldenburg und Ostfriesland im Westen. Neue Fraktionen: **Grafen** (Holstein, Oldenburg, Hoya, Mansfeld, Hessen), **Mecklenburg**, **Wettiner**. Mythische Orte nutzen die Heide- und Druiden-Einheiten aus den Design-Daten (Kleriker, Heideschwester, Druide, Hügelgrab-Druidin, Schwarzer Hund, Wode, Zwergenkönig, Heidekönigin).
- **Besondere Orte (★):** 26 Orte bringen etwas Besonderes (`world_data.js` → `specials`):
  - *Einkommen pro Tag*, solange sie den Untoten gehören: Salinen Lüneburg und Halle (Leichen), Rammelsberg, Kalkberg Segeberg, Mansfelder Kupfer (Knochen), Vineta und Externsteine (Seelen), Dümmer-Moor (Leichen).
  - *Dauerhafte Vorteile:* Kontor in Lübeck und Hexentanzplatz (Reisetempo), Teufelsmauer (Schaden), Pestruper Gräberfeld und Arendsee (Beute), Kloster Doberan (Heilung), Externsteine (Magieresistenz).
  - *Artefakte* beim Erobern: Reichsschwert (Kyffhäuser), Glocke von Rungholt, Trinkhorn des Svantevit (Arkona), Krone des Schlangenkönigs (Spreewald), Lehniner Weissagung, Merseburger Zaubersprüche, Reliquienkasten (Quedlinburg), Zwergenhammer (Iberg), Horn der Wilden Jagd (Hackelbergs Grab), Codex von Corvey, Hünenknochen (Sieben Steinhäuser), Herz der Heide (Oldendorfer Totenstatt).
- **Zufallsbegegnungen unterwegs:** Jeder unbesiegte Ort, an dem die Reise vorbeiführt (bis 30 Felder neben dem Weg), erhöht die Gefahr: Dorf 0,5, kleiner Ort 1, mittlerer 2, großer 3. Pro Reisetag wird gewürfelt: 3 % + 4 % je Gefahrenpunkt (höchstens 60 %), höchstens ein Hinterhalt pro Reise. Die Gegner stammen aus dem gefährlichsten passierten Ort (ohne Unikate), ihre Zahl wächst mit der Gefahr (8 + 6 je Punkt, höchstens 64) plus Bedrohungs-Verstärkung der Fraktion. Gekämpft wird auf einem 16er-Feld am Weg; nach einem Sieg geht die Reise weiter, es gibt nur die Beute der Gefallenen (kein Ort, keine Bedrohung). Die Ortsinfo zeigt vor der Reise die Zahl der Orte am Weg und die Hinterhalt-Wahrscheinlichkeit. Werte: `world_data.js` → `encounters`.
- **Rekrutieren in eroberten Orten:** Im Hügelgrab alle Einheiten. In eroberten Städten Ghul, Zombie, Leichenhund, Skelett, Bogenschütze, Knochenschleuderer; in Klöstern Zombie und Knochen-Einheiten (Friedhof); an mythischen Orten Ghul, Leichenhund und Geist. Dörfer nicht. Heilen weiterhin nur im Hügelgrab. Tabelle `RECRUIT_AT` in `index.html`. Seit Nov. 2026 zusätzlich die fortgeschrittenen Untoten aus den Design-Daten, freigeschaltet über Wissen: Knochenschütze und Moorleiche (4), Todesritter und Totenlicht (5), Gefallene Schwester, Grabdruidin und Nekromant (6, Anführer: +4 Kommando), Fleischriese (3), Knochenballiste (7), Totenjäger und Knochendrache (10). Der **Knochendrache** (neu): 120 LP, fliegt, Bewegung 6, Totenhauch (Seele, Reichweite 2, 18 Schaden), schwere Knochenrüstung, 16 Kommando, 1800 Knochen und 6 Seelen; im Hügelgrab und an mythischen Orten. Fleischriese zusätzlich in Klöstern. Städte: Knochenschütze, Todesritter, Knochenballiste, Fleischriese; Klöster: Knochenschütze, Gefallene Schwester, Nekromant; mythische Orte: Moorleiche, Totenlicht, Grabdruidin, Nekromant, Totenjäger.
- **Inventar:** Taste I oder Knopf „Inventar“. Artefakte sammeln sich dort; **3 Plätze** zum Anlegen, nur angelegte wirken. Das Inventar zeigt auch die eroberten besonderen Orte, die Summe aller Vorteile und das Tageseinkommen. Vorteile für Untote gelten nur im Kampf (kopierte Werte), nach dem Kampf werden die LP auf die normalen Werte zurückgerechnet.

Fraktionen, Orte, Gebäude und Wirtschaft in `world_data.js` sind weiterhin von Hand gepflegt. Die zehn Einheiten, die es bisher nur im Spiel gab (z. B. Ritter, Stadtwache, Priester, Hexenkönigin), stehen jetzt mit ihren bisherigen Werten in den CSVs.

| Datei | Inhalt |
|-|-|
| `DT_Units.csv` | 28 Einheiten |
| `DT_Abilities.csv` | 36 Fähigkeiten |
| `DT_FactionPalettes.csv` | 9 Fraktionen; Farben als Hex und in Linear-Space |
| `DT_DamageMatrix.csv` | Power-Defense-Matrix, Zeile = PowerType |
| `DT_Buildings.csv` | 17 Gebäude-Stufen |
| `DT_Knowledge.csv` | 8 Wissens-Freischaltungen |
| `DT_Encounters.csv` | 6 Begegnungen der Heide (NodeType: Mythic, Secular, Christian; TimeOfDay: Night, Morning, Day, Evening) |

Erste Spalte `Name` = Zeilenname, über den Tabellen aufeinander verweisen (z. B. `Abilities` in `DT_Units`). Enum-Werte stehen als Namen (`Rend`, `Warrior`).

**Werkzeuge** in `tools/`:
- `gen_data.py` – Quelle der Wahrheit für Einheiten und Fähigkeiten; schreibt alle CSVs und erneuert die generierten Tabellen in diesem Dokument (inkl. Inhaltsverzeichnis)
- `campaign_data.py` – Gebäude, Wissen, Begegnungen, Orte
- `rules.py` – Schadensformel, Matrix, Initiative
- `sim.py` / `encounter_check.py` – Balancing- und Schlacht-Simulation
- `geo.py`, `worldmap.py`, `build_webmap.py` – Projektion und Daten der Weltkarte
- `build_gallery.py` – baut das Einheitenbuch aus den CSVs
- `build_game_map.py` – rechnet die alte Höhenkarte ins UTM-Kampagnenraster des Spiels um (`data/heightmap.js`, 2017 × 1583 Hex-Felder, gleich groß in beide Richtungen, 16 Bit in Metern). Die alte Karte endet bei 450 m; darüber wird der Harz aus bekannten Gipfel- und Ortshöhen genähert (Thin-Plate-Spline plus Rauschen), bis ein echtes Höhenmodell vorliegt; `--tile <lat> <lon>` gibt das Feld eines Orts
- `build_units.py` – baut **alle Einheiten** als eigene Low-Poly-Figuren in einheitlichem Stil (Bauteile: Beine, Rumpf, Robe, Skelett, Geisterkörper, Irrlicht; Ausrüstung: Speer, Schwert, Schild, Bogen, Armbrust, Stab, Hammer, Kronen, Hüte, Geweihe). Echte Größen: Mensch 1,8, Zwerg kleiner, Fleischriese größer, Hunde und Irrlichter klein. Diese Figuren nutzt das Spiel; die Godot-Figuren bleiben als Vorlage
- `slim_figures.py` – (nicht mehr in Gebrauch, Ergebnis am 30.12.2026 aus dem Repo genommen) verkleinert die Figuren aus dem Godot-Projekt (`models/Figures`, nur lesend) für den Browser: Geometrie quantisiert, nur Farbtextur 512 px; 90 Figuren von 1,08 GB auf 42 MB (`assets/figures/`, Betrachter `prototypes/figuren/`)
- `build_game_textures.py` – bettet die Bodentexturen als Data-URIs in `data/ground_textures.js` ein (nötig für file://)

Generierte Bereiche sind mit `<!--GEN:…:BEGIN/END-->` markiert – dort nicht von Hand editieren. **Workflow:** Werte im Generator ändern, `python tools/gen_data.py` ausführen, dann sind CSV, Dokument und `data/world_data.js` synchron.

### Ereignisse (geplant)

Ein zentraler Ereignis-Verteiler (`on` / `emit`) mit:
- `unitDied`, `unitTookDamage`, `unitMoved`
- `turnStarted`, `turnEnded`
- `damageDealt` (für Trigger wie Gift bei Treffer)

Jede Einheit mit Trigger-Fähigkeit meldet sich beim Erzeugen für die passenden Ereignisse an (OnDeath, OnAllyDeath usw.). Die Darstellung hängt sich an dieselben Ereignisse – keine eigene Logik in der Darstellung.

### Einheiten-Darstellung

- **Modell:** Platzhalter-Grundform nach Rolle, später glTF-Modell; Material mit Fraktionsfarben aus `DT_FactionPalettes`
- **Sockel-Ring:** Form nach Seite, Farbe nach Fraktion
- **Anzeige über der Einheit:** HP-Segmente, Status, Rang (HTML-Overlay oder Sprite)
- **Blickrichtungs-Pfeil** und **Sichtkegel** als Boden-Overlay, nur in der Stealth-Phase
- `setVisualState(state)` – eine zentrale Funktion schaltet Material-Werte, Overlays und Idle-Animation um. Aufgerufen über Ereignisse (`unitTookDamage` → Wounded/Dying prüfen)

### Assets bei Bedarf laden

Effekte, Sounds und Animationen werden erst geladen, wenn sie gebraucht werden. Ausnahme: Beim Kampfstart werden die Treffer-Effekte der PowerTypes vorgeladen, die auf dem Feld vorkommen – keine Verzögerung beim ersten Treffer.

### Modelle (Blender / Meshy)

1. Als glTF (`.glb`) exportieren
2. Eine zweite, vereinfachte Stufe mit ca. 15 % der Dreiecke für weite Zoomstufen
3. Gegen die Lesbarkeits-Checkliste prüfen. Häufige Korrektur: Rollen-Merkmal (Stab, Banner) vergrößern, Fraktionsfarben über das Einheiten-Material statt über die Original-Textur

---

## Story- und UI-Konzept

### Bildschirmaufbau (umgesetzt 04.11.2026)

Vorbild: Heroes of Might and Magic (Seitenleiste, Ressourcenleiste unten, Kampfkonsole) und Aufbauspiele. Grundsatz: Ständig sichtbar ist nur, was man jede Minute braucht. Alles andere kommt mit der Auswahl oder auf Klick.

| Bereich | Ständig | Auf Abruf |
|-|-|-|
| Seitenleiste rechts | Minimap, Aktionen (Hügelgrab, Rekrutieren, Bauen mit Zähler/Bauzeit, Rasten, Inventar, Menü), Armeen als Zeilen (Anführer, Ort, Befehl), Karten der gewählten Armee | „Los“ erst mit Befehlen |
| Leiste unten | Ressourcen (Symbol + Zahl, Erklärung im Tooltip), Bedrohung als ein Chip (Mini-Balken, „gewarnt“ ab 50 %), Zeit: Tageszeit-Uhr, **Tag N seit dem Erwachen**, Uhrzeit, nächste Tageszeit, Datum klein | Bedrohung aller Fraktionen (Klick), verstrichene Zeit einer Aktion („+1 T. 5 Std.“) |
| Ortsinfo | – | nur mit Auswahl: Name, Fraktion, Aktionen oben, dann Ankunft, Hinterhalt, Besatzung, Beute, Besonderheit, Pantheon; Kampffeld, Bedrohung, Beschreibung unter „Mehr zum Ort“; × oder Esc schließt |
| Menü | – | Ton, Spielstände, Tastenkürzel, Debug, Neues Spiel |
| Chronik (unten, Taste N) | Knopf mit Zahl ungelesener Meldungen | alle Meldungen, die von selbst verschwinden (Trupps, Rückeroberung, Bündnis, gefallene Pantheons, ausgelöschte Fraktionen, Bauten, Erkenntnisse, Kämpfe, Erzähler), nach Tag gruppiert, filterbar; reine Bedienhinweise werden nicht verzeichnet |
| Kampf | Initiativeleiste oben, Rundenzeile, Konsole unten (Chronik, Fähigkeiten, Zug beenden, Rückzug, Kanten, Token, Hilfe), Einheitenkarte kompakt links | Chronik aufklappen (Klick) |

Die Tastenhilfe-Zeile am unteren Rand entfällt; Tasten stehen in den Tooltips und unter Menü → Tastenkürzel.

### Initiative-Anzeige im Kampf

Horizontale Leiste am unteren Bildschirmrand mit 10-12 Avataren der nächsten Einheiten:
- Aktive Einheit ganz links, **50-100% größer** dargestellt
- Avatar = Portrait der Einheit (Dark Fantasy Oil Painting Stil)
- Fraktionsfarbe als Rahmen; **Rahmenform** wie Sockel (glatt = Spieler, gezackt = Feind)
- Rollen-Icon klein unten links am Portrait
- HP-Balken klein darunter (segmentiert wie Overhead), Energy-Anzeige bei aktiver Einheit
- Status-Icons am Rand (vergiftet, gestärkt etc.)
- Opazitäts-Verlauf nach hinten
- Hover über Portrait hebt die Einheit auf dem Feld hervor (und umgekehrt)

Tick-basiertes System: Nicht jede Einheit hat einen Zug pro Runde, Häufigkeit ergibt sich aus Initiative.

### Dialog-Leiste (Story-Modus)

Untere Dialog-Leiste:
- **Charakter-Dialog:** Avatar links mit Fraktionsfarben-Rahmen, Charaktername in Kapitälchen, Sans-Serif Text
- **Erzähler-Eintrag:** Buch-Icon statt Avatar, pergamentfarbener Akzent (Bordeaux-Linie links), kursiver Serif-Text

Klare visuelle Unterscheidung zwischen Charakter-Dialog und Erzähler-Chronist.

### Vollbild-Untermalung

Für dramatische Story-Momente: Mauer stürzt ein, Haus in Flammen, Lich steigt aus Grab. Mittig im Bildschirm, parallel zum Dialog.

### Erzähler-Konzept

Ein Erzähler als ergänzende Stimme zum Charakter-Dialog. Vorteile:
- Andere Stimme als die hetzerische Lich-Perspektive
- Erklärt Hintergründe, Geschichte, Zusammenhänge
- Märchenhaft-düstere Atmosphäre passend zu deutscher Mythologie
- Tradition der Sagensammlungen (Brüder Grimm)

Beispiel-Ton: "Es war im Jahre des Herrn 1370, als sich die Erde über einem alten Hügelgrab in der Heide regte..."

Eine konsistente Erzählerstimme durchgehend (keine regionalen Dialekte – nicht verfügbar). Wortwahl kann regional färben (sorbische Begriffe im Spreewald-Kapitel).

### KI-Bilder Stil-Konsistenz

Basis-Prompt für alle Einheiten-Portraits:
```
Dark fantasy illustration style, inspired by 1980s fantasy book cover art, oil painting aesthetic, dramatic chiaroscuro lighting, muted earth tones with deep shadows, highly detailed, Germanic medieval setting, gritty and atmospheric, no modern elements
```

Für Spreewald-Fraktion zusätzlich:
```
Slavic folklore creature, Sorbian mythology, swamp dwelling, waterlogged appearance, pale skin, reeds and mist
```

Für Wode/Wodan: Im Prompt **Odin** verwenden (mehr Trainingsdaten), im Spiel selbst **Wode** behalten.

Rollen-Zusätze und Fraktions-Leuchtfarben: siehe Einheiten-Visualisierung → Portrait-Prompts.

### Engel-Konzept (Clergy)

**Umgesetzt (04.11.2026):** Ophan (brennendes Rad voller Augen, Tank, Weihrauch), Cherub (vier Gesichter, vier Flügel, Augen am Körper, Fernkampf 2, Hexenschuss = „sieht alles“), Seraph (sechs Feuerflügel, Fernkampf 3, Geweihter Boden + Weihrauch). Alle fliegen, Rüstung Göttlich, Heilig-Schaden. Stehen in den Bischofsstädten: Ophanim in allen großen Kirchenorten, Cherubim in Halberstadt, Hildesheim und Magdeburg, ein Seraph nur in Magdeburg.

Biblisch-korrekte Engel statt romantisierter Flügelwesen:
- **Seraph:** 6 Flügel, feurig, blendend (Jesaja 6)
- **Cherub:** 4 Gesichter (Mensch/Löwe/Stier/Adler), Körper voller Augen (Ezechiel)
- **Ophanim:** Brennende Räder voller Augen, keine humanoide Form (Ezechiel)

Sehr alien-artig, passt zu düster-mythologischem Setting. **Lesbarkeit:** Engel sind die einzigen Clergy-Einheiten mit starkem Leuchten (Kerzengold) – sofort als übernatürliche Bedrohung erkennbar. Ophanim als `Size 3`, Seraph/Cherub als `Size 3–4`.

---

## Schnittstellen zwischen Systemen

Bewusstes Festlegen früh, weil falsche Interfaces später teuer in der Korrektur sind. Implementierungen unter stabilem Interface können jederzeit ausgetauscht werden.

### Kampf ↔ Kampagne

**Was IN den Kampf reingeht:**
- Region (für Optik/Atmosphäre)
- Knoten-Typ (Dorf, Kloster, Hexenzirkel, Hauptsitz)
- Gegner (Liste von Gegnertypen + Mengen)
- Eigene Einheiten (Liste der mitgenommenen)
- Anführer dabei
- Stealth-Bedingungen (Wind, Tageszeit)
- Schlachtfeld-Layout (Hindernisse, Höhenkarte)

**Was AUS dem Kampf rauskommt – nur zwei Zustände:**

**A) Sieg:**
- Überlebende Einheiten kommen zurück
- Geerntete Leichen mit Qualitätsstufen je Schadenstyp
- Seelen
- Wissen (aus besiegtem Pantheon-Mitglied)
- Eventuell neue Einheiten/Anführer aus Gräbern erweckt
- Welche besonderen Gegner besiegt (Pantheon-Tracking)

**B) Lich-Rückzug oder erzwungene Niederlage:**
- Alle eingesetzten Einheiten verloren
- Keine Ressourcen mit (Teleport-Magie nicht aktivierbar)
- Mana-Strafe (Rückzug billiger als erzwungen)
- Bedrohungsstufe der Fraktion sinkt (sie haben gewonnen)
- Lich braucht Wartezeit zur Rückkehr

### Einheiten-Datenstruktur

**EinheitenTyp** (die Klasse): Skelett-Speerträger als Konzept
- Stats (HP, Angriff, Bewegung, Initiative)
- Stealth-Werte (Größe, Lautstärke, Geruch)
- Schadenstyp
- Aktive Fähigkeiten
- Rolle und Visual-Zeile (`DT_UnitVisuals`)

**EinheitenInstanz** (konkretes Exemplar):
- Nur für Anführer und einzigartige Einheiten
- Massen-Einheiten haben **keine** individuelle Identität – sind nur Mengen pro Typ
- Keine individuelle Erfahrung, kein Leveln pro Einheit
- Verstärkung passiert auf Klassen-Ebene durch Basis-Forschung

### Daten ↔ Visualisierung

- Spiellogik schreibt nur Zustände (HP, Status, VisualState) und sendet Ereignisse
- Visual-Komponenten lesen nur, entscheiden nie über Regeln
- Folge: Platzhalter, finale Modelle und Token-Modus sind austauschbar, ohne Spiellogik anzufassen

### Weitere Schnittstellen (zu definieren)

- Kampagne ↔ Basis: Wechsel zwischen Karte und Basis, Ressourcen-Übergabe
- Basis ↔ Armee-Komposition: Auswahl der Einheiten für nächste Expedition
- Späher ↔ Kampagne: Welche Information liefern Späher?
- Pantheon ↔ Region/Welt: Verbindung von Pantheon-Mitgliedern, Knoten und Regionsstatus

---

## Entwicklungs-Roadmap

**Strategie: Vertikal arbeiten, nicht horizontal.** Erst eine dünne Säule durch alle Systeme bauen (Mini-Versionen), dann jedes System verbreitern. Das hält die Motivation hoch und testet früh, ob das Spielkonzept tatsächlich Spaß macht.

### Phase 1: Kampfsystem-Prototyp

Ziel: Ein einzelner Kampf mit Bewegung, Angriff, Sieg/Niederlage – funktional, hässlich, **aber lesbar**.

- ✅ Hex-Grid generieren
- ✅ Spielfigur platzieren
- Kacheln anklickbar machen
- Figur per Klick bewegen
- Mehrere Einheiten verwalten (Spieler-Truppe vs. Feinde)
- Rundensystem (wer ist dran)
- Initiative-Reihenfolge
- Angriff-Mechanik (Reichweite, Schaden, HP)
- Sieg-/Niederlage-Bedingung
- **Lesbare Platzhalter** (Rollen-Grundform, Höhe nach Size)
- **Hex-Sockel** Freund/Feind + aktive Einheit hervorgehoben
- **HP-Segmente** über den Einheiten

### Phase 2: Mini-Kampagne (Vertical Slice First)

Ziel: Den kompletten Spielloop erstmals schließen, alles auf primitivstem Niveau.

- Mini-Kampagnen-Karte (3 Knoten in einer Linie, Klick = Kampf laden)
- Mini-Basis (ein Raum mit einem Gebäude, das eine Einheit produziert)
- Übergang Kampf → Karte → Basis → Karte → Kampf funktional
- Leichen als einfache Ressource (eine Zahl)
- Sieg über alle 3 Knoten = Spiel "gewonnen"
- **Fraktionsfarben** über `DT_FactionPalettes` + Einheiten-Material
- **Rollen-Icons** und Initiative-Leiste mit Platzhalter-Portraits

**An diesem Punkt ist das Spiel zum ersten Mal SPIELBAR.** Hier kann beurteilt werden, ob der Loop trägt.

### Phase 3: Kampfsystem-Tiefe

Ziel: Aus simplem Kampf wird taktischer Kampf.

- Bewegungsreichweite mit Pathfinding (Dijkstra oder A*)
- Hindernisse auf Kacheln
- Wand-Kanten-System (Deckung)
- Höhenunterschiede
- Sichtlinien
- Schadenstypen (Stich, Stumpf, Zerfleischen, Feuer, etc.)
- Aktive Fähigkeiten (eine erste Beispielfähigkeit)
- Verschiedene Einheitentypen (3–4 verschiedene)
- Stealth-Phase (Annäherung vor Kampfbeginn)
- Überraschungsangriff
- **Schadensvorschau** (Ghost-Segmente, Effektivitäts-Pfeil, Konter-Hinweis)
- **VFX-Farbcode** pro PowerType (Platzhalter-Partikel)
- **Status-Icons** und Rang-Abzeichen
- **Stealth-Darstellung:** Sichtkegel, „?"/„!", Hidden-Look

### Phase 4: Kampagnen-Schicht

Ziel: Mehrere Kämpfe hintereinander, mit echter Verbindung und Tiefe.

- Vollständige Kampagnen-Karte als Landschaft aus der Höhenkarte (Hub-and-Spoke vom Phylakterium)
- Späher-System & Fog of War
- Reise zwischen Knoten
- Verschiedene Kampf-Szenen (nicht jedes Mal dasselbe Brett)
- Pantheon-Konzept als Datenstruktur
- Pantheon-Komplettierung als Region-Sieg
- Erste Bedrohungsstufe-Mechanik

### Phase 5: Basis & Wirtschaft

Ziel: Zwischen den Kämpfen hat der Spieler echte Entscheidungen.

- Basis-Ansicht (Phylakterium im Hügelgrab in der Heide)
- Leichen-Ressource mit Qualitätsstufen
- Mehrere Gebäude (Knochenwerkstatt, Seelenzwinger, Wissensaltar)
- Einheiten-Produktion mit Kosten
- Anführer-System
- Gräber als Rekrutierungsorte für einzigartige Anführer
- Verbrannte-Erde-Logik (endliche Quellen)
- **Leichen-Qualität sichtbar** auf dem Schlachtfeld (Leichen-Set)
- **Befehls-Aura** und Leaderless-Zustand

### Phase 6: Erste vollständige Region

Ziel: **Vertical Slice "Lüneburger Heide"** – diese eine Region komplett ausgespielt.

- Alle Mythen-Knoten der Heide implementieren
- Christliche Knoten (Heideklöster) implementieren
- Weltliche Knoten (Lüneburg) implementieren
- Konkrete Einheiten der Heide-Mythologie
- Konkrete Einheiten der Lich-Armee
- Story-Elemente und Atmosphäre
- Erste Ley-Knoten-Mechanik
- Pantheon-Komplettierung mit Belohnungen
- **Echte Modelle der 10 Steckbrief-Einheiten**, jede durch die Lesbarkeits-Checkliste
- **Untote Versionen** besiegter Heide-Gegner (Palette-Tausch)

### Phase 7: Inhalts-Erweiterung

Ziel: Vom Vertical Slice zum vollen Spiel.

- Nordsee-Region (Klabautermann, Rungholt)
- Weserbergland (Rattenfänger)
- Mecklenburg (Wodan-Kult)
- Spreewald (Irrlichter, Schlangenkönig)
- Teutoburger Wald (Externsteine)
- Harz als Finale (Brocken, Walpurgisnacht)
- Weitere Anführer-Klassen
- Erweiterte Schadens- und Magie-Systeme
- Späher-Stufen
- Parallele Kreuzzüge

### Phase 8: Polish & Veröffentlichung

Ziel: Aus "es funktioniert" wird "es ist gut".

- Echte 3D-Modelle statt Platzhalter (restliche Einheiten und Gebäude)
- UI-Design
- Sound und Musik
- Animationen (Antizipation, Wounded-Idles, Fähigkeits-Einblendungen)
- **Token-Modus** für Strategie-Zoom
- Finale Portraits
- Tutorial / Onboarding
- Hauptmenü, Speichern/Laden
- Lokalisierung
- Bugfixing
- Performance-Optimierung
- Release-Vorbereitung

---

### Strategie-Hinweise zum Vertical-Slice-Ansatz

**Bewusst akzeptieren:** Manche Dinge werden zweimal gebaut, weil die primitive Version später ersetzt wird. Das ist die Bezahlung für frühe Spielbarkeit.

**Klare Schnittstellen:** Mini-Systeme melden Ergebnisse einfach (z.B. "Sieg" oder "Niederlage" an die Kampagne), egal wie sie intern arbeiten. Das macht spätere Austausche einfach.

**Daten-Trennung:** Einheiten-Werte als Tabellen (CSV), nicht fest im Code. Werte können dann ohne Code-Änderung balanciert werden. Visuals in eigener Tabelle (`DT_UnitVisuals`), damit Balancing und Optik unabhängig iterieren.

**Lesbarkeit vor Schönheit:** Ein hässlicher, aber eindeutig lesbarer Platzhalter ist im Prototyp mehr wert als ein schönes Modell, das man nicht einordnen kann.

**Bewusstes Wegwerfen:** Manchmal ist es besser, ein System neu zu schreiben, als ein primitives weiterzuwurschteln. Die erste Version war zum Lernen.

**Phasen-Disziplin:** Eine Phase auf einmal. Während Phase X läuft, keine Features für Phase Y einbauen, auch wenn die Idee gerade kommt – stattdessen in dieses Dokument notieren.
