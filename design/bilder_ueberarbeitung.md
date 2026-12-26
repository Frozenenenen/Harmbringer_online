# Bilder überarbeiten

Durchsicht aller 806 Story-Bilder auf Sinn (26.12.2026, Auftrag von Kevin). **534 Bilder** stehen auf der Liste, noch keins ist neu gerechnet. Erster Durchgang verkleinert über alle Bilder, zweiter Durchgang in voller Größe über die 643 Bilder ohne Eintrag. UI-Symbole, Wappen und Einheitenbilder sind nicht Teil dieser Durchsicht.

| Abschnitt | Bilder | Rechenzeit (Turbo, eine Fassung) |
|-|-|-|
| 1. Falscher Inhalt | 66 | 24 min |
| 2. Falsche Stimmung | 51 | 19 min |
| 3. Zeit- und Logikfehler | 156 | 57 min |
| 4. Untote sehen aus wie Lebende | 46 | 17 min |
| 5. Klein, nur bei Gelegenheit | 215 | 79 min |

**Abarbeiten:** von oben nach unten. Neues Bild unter derselben Nummer und demselben Namen mit `tools/add_picture.py` einbauen (WebP), Prompt in `design/ui_bilder.md` bzw. `design/data/ortsbilder_tageszeit.json` anpassen, Zeile hier löschen. Jedes neue Bild in voller Größe prüfen, bevor es ins Spiel kommt.

**Vorgaben von Kevin (26.12.2026):**

- Am meisten stört, wenn Untote zwischen Lebenden stehen und das niemanden kümmert. Falsche Technik stört wenig.
- Neu gemacht wird nur, was Kevin in `bilder_auswahl.html` auswählt („Neu machen“ oder „Ändern“ mit Text).
- Es muss kein Untoter zu sehen sein. Überrascht: dann hat sie eben niemand bemerkt. Aufruhr: Es reicht, dass die Menschen fliehen, Angst haben oder sich wappnen.
- Gruppen im Prompt örtlich trennen (links/rechts, oben/unten, leerer Raum dazwischen).
- Wenige Menschen, immer mit Zahl. Kein Volksfest: 171 von 549 alten Prompts nennen eine Gruppe ohne Zahl.
- Aufruhr bei Nacht: Fackeln und Feuerkörbe als Zeichen der Verteidigung. Zahl nennen, „a long line of torches“ macht daraus eine Menschenmenge.

**Test Qwen gegen Flux 3 (26.12.2026, 10 Orte):** Qwen 2.1 Turbo mit kurzem Prompt 7 von 10 brauchbar (22 s), mit dem Prompt-Ausbau von Flux 3 9 von 10 (46 s), Flux 3 Klein Base 7 von 10 (150 s). Entscheidung offen, Vorschlag: Qwen mit ausgebautem Prompt.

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
| 16 | `artefakt_jagdhorn.jpg` | Der Lich hat drei Arme | Zwei Arme, beide am Horn |
| 25 | `ort_salzhausen.jpg` | Untote wirken wie Affen, am Brunnen steht eine moderne Pumpe | Skelette am Hang, Ziehbrunnen mit Eimer |
| 406 | `brocken_sabbat.jpg` | Hauptgeschichte: Der Lich ist ein lebender König, die Untoten sind nackte Männer, manche Hexen sind Skelette | Lich und Heer als Skelette von hinten, Hexen als lebende Frauen |
| 531 | `ort_itzehoe_aufruhr.jpg` | Nur eine Rinderherde | wie Nr. 789, Tag |
| 538 | `ort_schwerin_aufruhr.jpg` | Skelette und Lebende rudern gemeinsam | wie Nr. 831, Abend |
| 546 | `ort_vechta_aufruhr.jpg` | Keine Untoten zu erkennen | wie Nr. 853, Abend |
| 550 | `ort_wolfenbuettel_ahnungslos.jpg` | Der Wächter bläst in ein Rohr | wie Nr. 824, Tag |
| 561 | `ort_perleberg_aufruhr.jpg` | In den Fenstern stehen Skelette statt Bürger, dazu ein modernes Denkmal | Lebende Bürger werfen Ziegel und Hocker, Skelette nur unten auf dem Platz |
| 564 | `ort_seesen_ahnungslos.jpg` | Skelette reiten offen, keine Kaufleute | wie Nr. 856, Abend |
| 570 | `ort_northeim_aufruhr.jpg` | Die Toten im Grab sind lebende alte Männer, der Priester steht ruhig da | Skelette in Leichentüchern, Priester und Junge rennen die Treppe hinauf |
| 579 | `ort_ilsenburg_aufruhr.jpg` | Skelette sitzen gemütlich neben den Mönchen auf der Mauer | Skelette klettern außen hoch, Mönche wehren sie ab |
| 594 | `ort_brandenburg_aufruhr.jpg` | Die Verteidiger am Ufer haben fast alle Totenschädel | Lebende Mönche und Soldaten am Ufer, Skelette nur im Fluss |
| 617 | `ort_stralsund_aufruhr.jpg` | Die Fackelwerfer auf der Mauer sind Skelette | Lebende Verteidiger auf der Mauer, Skelette nur in den Booten |
| 620 | `ort_greifswald_aufruhr.jpg` | Kein Lebender zu sehen | wie Nr. 1010, Tag |
| 630 | `ort_koenigswusterhausen_ahnungslos.jpg` | Armbrust zerfällt, der Jäger hält sie wie einen Stift; Hunde fehlen | Saubere Armbrust im Anschlag, Skeletthunde hinter ihm |
| 653 | `ort_moelln_aufruhr.jpg` | Keine Toten zu sehen, der Narr lebt, die Grabsteine sind aus dem 19. Jahrhundert | Skelette steigen zwischen schlichten Holzkreuzen auf, eins mit Narrenkappe |
| 657 | `ort_wittingen_aufruhr.jpg` | Die Verteidiger sind selbst Skelette | wie Nr. 767, Abend |
| 659 | `ort_zerbst_aufruhr.jpg` | Skelette und Bürger stehen gemischt in einer Menge um die Statue | Lebende im Ring um die Kinder, Skelette kommen aus den Gassen |
| 667 | `ort_arkona_aufruhr.jpg` | Der Götze ist ein nackter Mensch mit Turm aus Köpfen | Wankender Holzpfahl mit vier Gesichtern |
| 668 | `ort_duemmer_ahnungslos.jpg` | Die Hände aus dem Torfgraben fehlen | Ledrige Hände greifen direkt hinter den Torfstechern heraus |
| 711 | `ort_munster_aufruhr_nacht.jpg` | Nur eine Menschenmenge, keine Barrikade, keine Untoten | Barrikade aus Karren und Fässern, dahinter Bürger, im Sturm davor Skelette |
| 715 | `ort_visselhoevede_aufruhr_nacht.jpg` | Der gestürzte Totengräber hat einen Totenschädel | Lebendes, entsetztes Gesicht |
| 718 | `ort_fallingbostel_ahnungslos_nacht.jpg` | Müller mit Kerze in der Tür fehlt, jemand sitzt mit Skeletten am Feuer | Müller im Nachthemd in der Tür, Skelette hinter dem Mühlrad |
| 729 | `ort_bergedorf_aufruhr_tag.jpg` | Keine Untoten erkennbar, Soldaten wirken wie 17. Jahrhundert | Wächter auf der Zugbrücke schießen, auf dem Damm kommt die Skelettreihe |
| 731 | `ort_walsrode_aufruhr_tag.jpg` | Nur fliehende Nonnen, keine Untoten | Im Vordergrund auf der Brücke Skelette von hinten, Nonne läuft zum Turm |
| 743 | `ort_lauenburg_aufruhr_tag.jpg` | Untote kaum zu finden, niemand reagiert | Große Skelette steigen vorn aus dem Wasser, Schiffer fliehen die Gassen hinauf |
| 757 | `ort_boizenburg_aufruhr_tag.jpg` | Die Zöllner schweben hoch in der Luft | Sie stehen auf dem Steg und weichen zurück, Fass kippt |
| 762 | `ort_teufelsmoor_ahnungslos_tag.jpg` | Zwei Leute rudern statt der Kräuterfrau mit Stange | Eine Kräuterfrau stakt den Torfkahn und singt |
| 765 | `ort_oldesloe_aufruhr_tag.jpg` | Skelette kochen das Salz, kein Salzsieder zu sehen | Lebende Salzsieder schleudern kochende Sole auf Skelette in der Tür |
| 767 | `ort_wittingen_aufruhr_tag.jpg` | Die Verteidiger auf der Mauer sind selbst Skelette | Lebende Bürger werfen Steine und kippen Wasser, Skelette nur außen an der Mauer |
| 789 | `ort_itzehoe_aufruhr_nacht.jpg` | Nur eine Rinderherde, keine Hirten, keine Skelette | Hirten rennen, Rinder brechen durch eine Skelettreihe, Knochen fliegen |
| 792 | `ort_luebeck_ahnungslos_nacht.jpg` | Untote wirken wie nackte Badende | Knochige Tote mit Lumpen im Schilf |
| 795 | `ort_peine_aufruhr_nacht.jpg` | Die Schützen auf dem Wall sind Skelette | Lebende Armbrustschützen mit Kesselhüten auf dem Wall |
| 803 | `ort_delmenhorst_aufruhr_tag.jpg` | Das Fallgitter ist offen, Wachen recken nur die Arme | Gitter unten, Skelettarme greifen durch die Stäbe |
| 813 | `ort_braunschweig_aufruhr_tag.jpg` | Statt Bürgern stehen Skelette mit Schilden und Fackeln um den Löwen | Lebende Bürger mit Spießen Rücken an Rücken, Skelette von außen |
| 814 | `ort_hildesheim_ahnungslos_tag.jpg` | Der Lich ist ein lebender, bartloser König | Lich mit Totenschädel, Rose verdorrt unter seiner Hand |
| 815 | `ort_hildesheim_aufruhr_tag.jpg` | Kaum ein Skelett zu sehen, die Domherren laufen aufeinander zu | Skelette brechen durch den Rosenstock, Domherren fliehen nach vorn |
| 818 | `ort_ploen_ahnungslos_nacht.jpg` | Die Hände kommen aus dem Boot statt aus dem See | Hände ragen rings um das Boot aus dem Wasser |
| 824 | `ort_wolfenbuettel_ahnungslos_nacht.jpg` | Der Wächter spielt Flöte | Er haucht in die Hände, Schädel unten im Sumpf |
| 826 | `ort_koenigslutter_ahnungslos_nacht.jpg` | Die Mönche sitzen direkt vor dem offenen Grab, in der Kirche scheint der Mond | Grab hinter ihrem Rücken, geschlossener Kirchenraum |
| 831 | `ort_schwerin_aufruhr_tag.jpg` | Skelette und Lebende rudern gemeinsam in einem Boot | Fischer allein im Boot, Skelette greifen von außen nach dem Rand |
| 840 | `ort_kiel_ahnungslos_nacht.jpg` | Die schlafenden Matrosen haben Totenschädel und moderne Matrosenmützen | Lebende Gesichter, Wollkappen oder Gugeln |
| 853 | `ort_vechta_aufruhr_tag.jpg` | Lebende werfen auf Lebende, keine Untoten | Skelette kommen aus dem Rauch, Torfstecher werfen brennenden Torf |
| 856 | `ort_seesen_ahnungslos_tag.jpg` | Skelette reiten offen, keine Kaufleute | Lebende Kaufleute zählen Münzen, nur die letzten drei Führer sind verhüllte Skelette |
| 869 | `ort_perleberg_aufruhr_nacht.jpg` | In den Fenstern stehen Skelette statt Bürger | wie Nr. 561, Nacht |
| 871 | `ort_parchim_aufruhr_nacht.jpg` | Bürger stürmen, ein Gegner fehlt | Vorn Skelette von hinten, ihnen gegenüber die Bürger mit Forken |
| 878 | `ort_haldensleben_ahnungslos_tag.jpg` | Speere stehen auf der Mauer, kein Korn, keine Schädel | Hohes Korn hinter den Soldaten, darin Speerspitzen und Schädel |
| 879 | `ort_haldensleben_aufruhr_tag.jpg` | Die Untoten sind Leute mit Locken von hinten | Dichte Masse von Skeletten von hinten |
| 885 | `ort_ilsenburg_aufruhr_tag.jpg` | Ein Mönch steht allein zwischen steinewerfenden Skeletten | Mehrere Mönche auf der Mauer gießen Suppe, Skelette darunter |
| 886 | `ort_corvey_ahnungslos_tag.jpg` | Alle Schreiber sind Skelette, der Witz geht verloren | Lebende Mönche, nur der letzte in der Reihe ist ein Skelett |
| 895 | `ort_stendal_aufruhr_tag.jpg` | Vor dem Tor stehen normale Bürger statt Untote | Skelette drängen gegen das Tor, oben Händler |
| 907 | `ort_bielefeld_aufruhr_nacht.jpg` | Keine Bleicher zu sehen, nur Skelette am Leinen | Lebende Bleicher fliehen, einer im Tuch verheddert |
| 909 | `ort_havelberg_aufruhr_tag.jpg` | Glocken hängen frei in der Kirchentür, niemand läutet | Zwei Domherren am Glockenseil, andere verrammeln die Tür |
| 916 | `ort_burg_aufruhr_nacht.jpg` | Keine Untoten zwischen den Tüchern | Skelette treten zwischen den Tüchern hervor |
| 925 | `ort_guestrow_ahnungslos_tag.jpg` | Nur die liegende Grabfigur, nichts bewegt sich | Grabplatte verschoben, Knochenhand mit Siegelring greift heraus |
| 926 | `ort_guestrow_aufruhr_tag.jpg` | Der Fürst lebt und trägt Umhang wie im Theater | Skelettfürst steigt aus dem geöffneten Grab |
| 945 | `ort_bernburg_ahnungslos_tag.jpg` | Keine Untoten zu sehen | Skelette deutlich auf dem Felsenpfad |
| 954 | `ort_zerbst_aufruhr_tag.jpg` | Skelette stehen mit Fackeln mitten unter den Bürgern | Lebende im Ring um die Kinder, Skelette kommen aus den Gassen |
| 956 | `ort_sangerhausen_aufruhr_tag.jpg` | Nur Skelette mit Hüten, keine fliehenden Pflüger | Drei lebende Pflüger fliehen vor der Skelettreihe, Pflug und Ochsen bleiben stehen |
| 973 | `ort_lehnin_ahnungslos_tag.jpg` | Zwei Liche: klein im Gang und riesig auf dem Dach | Nur eine dunkle Gestalt am Ende des Gangs |
| 998 | `ort_stralsund_aufruhr_tag.jpg` | Fackelwerfer auf der Hafenmauer sind Skelette | Lebende Verteidiger auf der Mauer, Skelette nur in den Booten |
| 1002 | `ort_templin_aufruhr_nacht.jpg` | Keine Wächter in den Wachhäusern | Lebende Wächter blicken entsetzt auf die Kletternden |
| 1010 | `ort_greifswald_aufruhr_nacht.jpg` | Kein Lebender, nur Skelette in einem Kahn | Treidler springen aus dem Kahn, Skelette ziehen am Seil vom Ufer |
| 1015 | `ort_bergen_ruegen_ahnungslos_tag.jpg` | Keine Skelette zu sehen | Skelette hocken um den Götzen hinter den Nonnen |
| 1016 | `ort_bergen_ruegen_aufruhr_tag.jpg` | Der Götze ist ein laufender Mann mit mehreren Köpfen | Skelette tragen einen Holzpfahl mit geschnitzten Gesichtern auf den Schultern |
| 1023 | `ort_koenigswusterhausen_ahnungslos_nacht.jpg` | Statt Jagdhunden kriechen Menschenskelette, und zwar vor dem Jäger | Skeletthunde im Schilf hinter ihm, er zielt nach vorn auf den Keiler |

## 2. Falsche Stimmung (51)

Das Bild passt nicht zum Zustand des Orts: „überrascht“, obwohl jemand die Untoten bemerkt, oder „in Aufruhr“, obwohl alle ruhig sind.

| Nr. | Datei | Problem | Soll zeigen |
|-|-|-|-|
| 43 | `ort_uelzen.jpg` | Karren halten, ein Pferd scheut: der Ort hat uns bemerkt | Wächter plaudern, Karren rollen arglos ein |
| 60 | `ort_hitzacker.jpg` | Winzer fliehen laut Szene; im Bild nur Skelette | Winzer lesen Trauben, Skelette zwischen den hinteren Reben |
| 63 | `ort_oldesloe.jpg` | Die Siedehütte ist menschenleer | Salzsieder arbeiten mit dem Rücken zur Tür |
| 75 | `ort_gadebusch.jpg` | Aufruhr: die Bauern stehen brav Schlange | Bauern weichen zurück, einer flieht |
| 107 | `ort_gandersheim.jpg` | Die Nonne liest den Skeletten vor, weiß also Bescheid | Zuhörer sind Stiftsdamen, nur die letzte Bankreihe ist tot |
| 108 | `ort_perleberg.jpg` | Die Bürger sind in die Häuser geflohen | Marktleben, Untote erst hinter der Rolandstatue |
| 115 | `ort_tangermuende.jpg` | Der Bootsmann flieht in Panik | Bootsmann angelt mit dem Rücken zu den Watenden |
| 121 | `ort_havelberg.jpg` | Laut Szene läuten die Glocken Sturm | Domherren im Gespräch vor dem Tor, Untote am Hang |
| 147 | `ort_muenden.jpg` | Der Kaufmann protestiert bei den Skeletten | Kaufmann zählt Ballen und merkt nicht, wer sie trägt |
| 158 | `ort_neuruppin.jpg` | Die Gemeinde hört weiter der Predigt zu, dazu ein Teufelsbild an der Kirchenwand | Alle drehen sich entsetzt zum Lich um, Kruzifix an der Wand |
| 174 | `ort_neubrandenburg.jpg` | Offenes Heer vor dem Tor, Wachen schauen zu | Heer noch im Nebel, Wächter spielen Karten |
| 175 | `ort_spandau.jpg` | Wachen liegen erschlagen da, die Burg wird schon geplündert | Wachen schlafen, Skelette schleichen vorbei |
| 489 | `ort_tostedt_aufruhr.jpg` | Aufruhr: Die Gäste sitzen ruhig am Tisch, mehrere Skelette tragen Kronen | Gäste springen auf, Bänke kippen, nur ein gekrönter Lich |
| 516 | `ort_burgdorf_aufruhr.jpg` | Aufruhr: Die Leute schauen gelassen zu, dazu eine Straßenlaterne | Türen und Läden schlagen zu, ein Wächter bläst ins Horn, ohne Laterne |
| 517 | `ort_syke_aufruhr.jpg` | Aufruhr: Die Jäger zielen auf den Boden, die Skelette stehen reglos daneben | Jäger zielen auf die Skelette, die von vorn kommen |
| 566 | `ort_jever_ahnungslos.jpg` | Die Bauern winken den Untoten zu, sie sehen aus wie Lebende | Bauern mit dem Rücken zum Watt, Blick auf die Widder, Skelette dahinter |
| 590 | `ort_rostock_ahnungslos.jpg` | Der Fischer schaut in den Rauch mit den Skeletten | Er steht mit dem Gesicht zu uns, Rauch hinter ihm |
| 601 | `ort_lehnin_aufruhr.jpg` | Aufruhr: Die Mönche gehen ruhig mit gesenktem Blick neben dem Lich, seine Krone fehlt | Mönche rennen auf uns zu, der gekrönte Lich weit hinter ihnen |
| 625 | `ort_merseburg_aufruhr.jpg` | Aufruhr: Der Domherr sitzt ruhig und liest den Skeletten vor | Domherren fliehen, einer liest im Stehen laut, die Skelette halten sich die Schädel |
| 664 | `ort_arendsee_ahnungslos.jpg` | Die Hexe schaut die Schädel direkt an | Schädel tauchen hinter ihrem Rücken auf |
| 744 | `ort_uelzen_ahnungslos_nacht.jpg` | wie Nr. 43 | wie Nr. 43, Nacht |
| 764 | `ort_oldesloe_ahnungslos_nacht.jpg` | Sieder sehen die Untoten; Innenraum und Straße mit Mond vermischt | Geschlossene Hütte, Sieder müde, Untote in der offenen Tür hinter ihnen |
| 769 | `ort_burgdorf_aufruhr_tag.jpg` | Aufruhr: die Dorfleute schauen gelassen zu | Türen und Läden schlagen zu, ein Wächter bläst ins Horn |
| 774 | `ort_hitzacker_ahnungslos_nacht.jpg` | Überrascht, aber im Hintergrund fliehen die Winzer; die Untoten wirken wie alte Bauern | Winzer lesen Trauben, Skelette zwischen den hinteren Reben |
| 775 | `ort_hitzacker_aufruhr_tag.jpg` | Aufruhr: die Winzerin schlendert lächelnd | Sie rennt entsetzt, Körbe fliegen |
| 777 | `ort_ratzeburg_aufruhr_tag.jpg` | Aufruhr: kein einziger Lebender zu sehen | Mönche fliehen auf dem Damm, Skelette hinter ihnen |
| 781 | `ort_hannover_aufruhr_tag.jpg` | Aufruhr: Die Leute auf Mauer und Gerüst stehen ruhig da, die Untoten wirken wie alte Bauern | Bauleute klettern in Panik vom Gerüst, Skelettreihe davor |
| 782 | `ort_syke_ahnungslos_nacht.jpg` | Überrascht, aber der Jäger schaut genau auf die Skelette | Er sitzt mit dem Rücken zu ihnen, nur die Hirsche fliehen |
| 783 | `ort_syke_aufruhr_nacht.jpg` | Aufruhr: Jäger und Skelette stehen friedlich im Halbkreis | Ein Jäger schießt, Hunde zerren, Skelette greifen an |
| 797 | `ort_neumuenster_aufruhr_tag.jpg` | Aufruhr: die Mönche sitzen ruhig da | Mönche springen auf, einer klettert über das Pult |
| 805 | `ort_fallersleben_aufruhr_tag.jpg` | Aufruhr: keine ängstlichen Gesichter hinter den Läden | Gesichter in den Spalten deutlich zeigen |
| 809 | `ort_gadebusch_aufruhr_tag.jpg` | wie Nr. 75 | wie Nr. 75, Tag |
| 828 | `ort_arendsee_ahnungslos_tag.jpg` | wie Nr. 664 | wie Nr. 664, Tag |
| 833 | `ort_minden_aufruhr_tag.jpg` | Aufruhr: keine Verteidiger zu sehen, die Untoten sind lebende Männer mit Stangen | Verteidiger spannen eine Kette am Brückenende, Skelette marschieren heran |
| 845 | `ort_oldenburg_aufruhr_nacht.jpg` | Aufruhr: keine Reaktion zu sehen, Untote wie nackte Männer | Verteidiger auf der Mauer mit Fackeln und Horn, Skelette vorn |
| 847 | `ort_helmstedt_aufruhr_tag.jpg` | Aufruhr: Die Mönche stehen ruhig am Schrein, Untote wie nackte Männer | Mönche weichen entsetzt mit dem Schrein zurück, Skelette versperren den Weg |
| 860 | `ort_gandersheim_ahnungslos_tag.jpg` | wie Nr. 107 | wie Nr. 107, Tag |
| 866 | `ort_osterburg_ahnungslos_tag.jpg` | Überrascht, aber der Müller steht den Untoten direkt gegenüber, sie wirken wie nackte Männer | Verlassener Karren, Skelette in der Mühlentür, kein Lebender |
| 868 | `ort_perleberg_ahnungslos_nacht.jpg` | wie Nr. 108 | wie Nr. 108, Nacht mit Nachtwächter |
| 877 | `ort_harzburg_aufruhr_tag.jpg` | Aufruhr: Die Dorfleute stehen gelassen herum | Sie rennen auf uns zu, ein Mann trägt seine Mutter |
| 908 | `ort_havelberg_ahnungslos_tag.jpg` | wie Nr. 121 | wie Nr. 121, Tag |
| 910 | `ort_tangermuende_ahnungslos_tag.jpg` | wie Nr. 115 | wie Nr. 115, Tag |
| 918 | `ort_quedlinburg_aufruhr_tag.jpg` | Aufruhr: Die Stiftsdamen schreiten ruhig, die Skelette gehen in die andere Richtung | Sie rennen mit gerafften Röcken, Skelette ein paar Stufen dahinter |
| 933 | `ort_muenden_ahnungslos_nacht.jpg` | wie Nr. 147, dazu doppelter Kaufmann | wie Nr. 147, Nacht |
| 935 | `ort_rostock_ahnungslos_tag.jpg` | wie Nr. 590, Skelette direkt vor ihm | wie Nr. 590 |
| 962 | `ort_neuruppin_aufruhr_tag.jpg` | Aufruhr: die Gemeinde hört weiter der Predigt zu; über der Kanzel hängt ein Teufel | Alle drehen sich entsetzt zum Lich um, Kruzifix an der Wand |
| 974 | `ort_lehnin_aufruhr_tag.jpg` | Aufruhr: Die Mönche gehen ruhig mit gesenktem Blick, der Lich geht neben ihnen | Mönche rennen auf uns zu, der Lich weit hinter ihnen |
| 983 | `ort_neubrandenburg_ahnungslos_nacht.jpg` | wie Nr. 174 | wie Nr. 174, Nacht |
| 993 | `ort_spandau_ahnungslos_tag.jpg` | wie Nr. 175 | wie Nr. 175, Tag |
| 994 | `ort_spandau_aufruhr_tag.jpg` | Aufruhr: Das Tor steht offen, alle sind ruhig, die Skelette hängen an den Torflügeln | Wächter stemmen Fässer gegen das geschlossene, splitternde Tor |
| 1000 | `ort_weissenfels_aufruhr_tag.jpg` | Aufruhr: Die Wächter stehen ruhig am Korb voller Skelette | Sie kappen hastig die Seile, der Korb stürzt ab |

## 3. Zeit- und Logikfehler (156)

| Nr. | Datei | Problem | Soll zeigen |
|-|-|-|-|
| 9 | `artefakt_glocken_rungholt.jpg` | Am Horizont ein Dreimaster | Leerer Horizont |
| 26 | `ort_tostedt.jpg` | Glasflaschen und Trinkgläser, der Lich schwebt riesig neben dem Haus | Tonkrüge, Lich klein in der Ferne auf der Straße |
| 28 | `ort_soltau.jpg` | Amerikanisches Windrad auf dem Dach | Wassermühle mit Mühlrad am Fluss |
| 35 | `ort_fallingbostel.jpg` | Müller drückt die Tür von außen zu, die Skelette sind bei ihm | Blick von innen: Müller stemmt sich gegen die Tür |
| 38 | `ort_buxtehude.jpg` | Straßenlaterne am Kai, Untote wie alte Männer | Ohne Laterne, Knochen deutlich |
| 49 | `ort_bleckede.jpg` | Zöllner trägt einen modernen Stahlhelm | Breitkrempiger Eisenhut oder Gugel |
| 53 | `ort_achim.jpg` | Bauern tragen Zauberhüte | Strohhüte und Gugeln |
| 56 | `ort_wittingen.jpg` | Spitze Hüte, und Skelette stehen schon auf der Stadtmauer | Breitkrempige Eisenhüte, Heer nur im Hintergrund |
| 58 | `ort_burgdorf.jpg` | Moderner Briefumschlag | Gefaltetes Pergament mit Wachssiegel |
| 65 | `ort_ratzeburg.jpg` | Harter dunkler Balken über dem unteren Viertel, Untote wie Bürger | Bild bis zum Rand, Skelette |
| 78 | `ort_kloetze.jpg` | Würfel so groß wie Köpfe liegen auf dem Weg | Wächter hocken und würfeln mit kleinen Würfeln |
| 80 | `ort_schwerin.jpg` | Boot wirkt wie eine moderne Barkasse mit Reifen | Ruderboot mit Banner |
| 89 | `ort_gardelegen.jpg` | Braukessel mit Kupferhauben wie im 19. Jahrhundert | Offene runde Kessel über Holzfeuer |
| 98 | `ort_minden.jpg` | Untote schweben riesig über der Menge auf der Brücke | Untote zu Fuß auf der Brücke, Verteidiger am anderen Ende |
| 100 | `ort_hameln.jpg` | Der Pfeifer geht vom Berg weg, die Kinder gehen ohne ihn hinein | Pfeifer vorn am Eingang, Kinder folgen ihm |
| 105 | `ort_parchim.jpg` | Skelette laufen mitten unter den Bürgern mit | Skelette vorn von hinten, Bürger ihnen gegenüber |
| 110 | `ort_stendal.jpg` | Eiserne Laternen am Tor, ein Schiff steht an Land | Fackeln, kein Schiff |
| 114 | `ort_goslar.jpg` | Schienen vor dem Stollen | Karrenweg ohne Schienen |
| 123 | `ort_iberg.jpg` | Zwerge tragen Grubenhelme, dazu eine Petroleumlaterne | Gugeln, offene Öllampen |
| 133 | `ort_doberan.jpg` | Mönche tragen moderne Gießkannen und schauen kaum erschrocken | Holzeimer, entsetzte Gesichter |
| 136 | `ort_goettingen.jpg` | Bürger sind so groß wie die Türme, einer hockt darauf | Bürger in passender Größe auf dem Wehrgang |
| 140 | `ort_aurich.jpg` | Krummsäbel, fehlerhafte Armbrust, rechts Untote wie nackte Männer | Gerades Schwert, saubere Armbrust, Skelette |
| 144 | `ort_wittstock.jpg` | Der Bischof trägt einen Totenschädel, seine Begleiter sind Skelette | Bischof und lebende Begleiter, Skelette dahinter |
| 153 | `ort_zerbst.jpg` | Die Lebenden haben Skelettbeine | Lebende mit ganzen Körpern |
| 166 | `ort_muehlhausen.jpg` | Verteidiger tragen Hexenhüte, Skelette schweben vor der Mauer | Breitkrempige Eisenhüte, Skelette klettern oder fallen |
| 169 | `ort_eisleben.jpg` | Lampe wie eine Petroleumlampe | Offene Tonlampe |
| 172 | `ort_jueterbog.jpg` | Hexenhüte, die Männer sind halb so hoch wie das Tor | Breitkrempige Eisenhüte, passende Größen |
| 176 | `ort_greifswald.jpg` | Kahn mit moderner Kajüte und Reifen | Flacher offener Holzkahn |
| 180 | `ort_templin.jpg` | Skelette sitzen gemütlich auf der Mauer statt zu klettern | Skelette klettern außen hoch, Wächter beugen sich entsetzt heraus |
| 183 | `ort_anklam.jpg` | Moderne Laterne im Fenster | Hornlaterne in der Hand des Wächters |
| 184 | `ort_bernau.jpg` | Schilde sitzen wie Sonnenhüte auf den Schädeln, Bürger mit Spitzhüten | Schilde mit beiden Händen über dem Kopf, Eisenhüte |
| 400 | `hamburg_hafen.jpg` | Moderne Laterne, die Untoten wirken teils wie Lebende | Hornlaterne, Skelette mit Tang |
| 401 | `lueneburg_saline.jpg` | Unten ein leerer brauner Balken, Untote wie Mönche | Bild bis zum Rand, Knochen deutlich |
| 405 | `spreewald.jpg` | Knallgrüner Wassermann passt nicht zum Stich | Schwarze Tinte auf Papier |
| 485 | `ort_schneverdingen_aufruhr.jpg` | Moderne Bienenkästen | Geflochtene Strohkörbe |
| 493 | `ort_visselhoevede_aufruhr.jpg` | Der Totengräber hat ein Skelettbein | Lebender mit zwei ganzen Beinen, eine Knochenhand am Stiefel |
| 498 | `ort_hermannsburg_ahnungslos.jpg` | Moderne Angelruten mit Rollen | Einfache Haselruten mit Schnur |
| 501 | `ort_bergedorf_aufruhr.jpg` | Der Wächter hält die Armbrust wie eine Pistole, Untote wie lebende Bauern | Armbrust an der Schulter, Skelettreihe auf dem Damm |
| 507 | `ort_zeven_ahnungslos.jpg` | Tierschädel statt Untote am Weg | Menschliche Schädel und Knochenhände im Heidekraut |
| 522 | `ort_dannenberg_aufruhr.jpg` | Der Junge steht freihändig auf dem Pferd, Untote wie lebende Bauern | Junge wird aufs Pferd gezogen, Skelette hinter der Herde |
| 523 | `ort_ratzeburg_ahnungslos.jpg` | Skelette laufen auf dem Wasser | Unter der klaren Wasserfläche |
| 524 | `ort_neustadt_aufruhr.jpg` | Der Koch trägt eine moderne Kochmütze | Kopftuch oder Gugel |
| 525 | `ort_hannover_ahnungslos.jpg` | Die Maurer rauchen Zigaretten | Sie pfeifen und setzen Ziegel mit der Kelle |
| 526 | `ort_salzwedel_ahnungslos.jpg` | Ein Ratsherr hat einen Totenschädel, dazu Stielgläser und eine Teekanne | Nur lebende Ratsherren, Zinnbecher und Krug |
| 528 | `ort_segeberg_aufruhr.jpg` | Die Bergleute jagen die Skelette, statt vor ihnen zu fliehen | Bergleute stürzen aus der Höhle, Skelette hinter ihnen im Dunkeln |
| 530 | `ort_delmenhorst_aufruhr.jpg` | Ein Wächter hat einen Totenschädel | Lebende Wächter, Skelette nur hinter dem Gitter |
| 535 | `ort_luebeck_aufruhr.jpg` | wie Nr. 793 | Hölzerner Tretradkran |
| 545 | `ort_gardelegen_ahnungslos.jpg` | Schiebermützen, moderne Schürzenschnallen und Braukessel wie im 19. Jahrhundert | Gugeln, Leinenschürzen, offene Kessel über Holzfeuer |
| 553 | `ort_rendsburg_ahnungslos.jpg` | Wächter tragen Zylinder | Breitkrempige Eisenhüte |
| 554 | `ort_wismar_ahnungslos.jpg` | Dreimaster aus dem 18. Jahrhundert | Einmastige Hansekogge |
| 555 | `ort_rinteln_aufruhr.jpg` | Die Skelette sitzen mit im Boot | Skelette greifen von außen aus treibenden Särgen über den Rand |
| 562 | `ort_einbeck_ahnungslos.jpg` | Glasballon mit Kerze, Bierkrug ohne Krug | Holzfass mit Zapfhahn, Tonkrug, Kerzenhalter |
| 563 | `ort_stendal_ahnungslos.jpg` | Moderne Laterne, vier Wächter statt zwei | Kleine Hornlaterne, zwei schlafende Wächter |
| 567 | `ort_goslar_aufruhr.jpg` | Bergleute tragen Stirnlampen | Offene Öllampen in der Hand |
| 568 | `ort_tangermuende_aufruhr.jpg` | Der Bootsmann hat Skelettbeine, ein loser Knochenarm hält das Ruder | Lebender mit ganzem Körper, das Skelett fällt über Bord |
| 569 | `ort_schleswig_aufruhr.jpg` | Skelette fliegen durch die Luft, einige Fliehende haben Schädel | Skelette springen vom Bug an Land, Fliehende mit Gesichtern |
| 573 | `ort_havelberg_aufruhr.jpg` | Die Knochenarme greifen von der Tür weg nach draußen, ein Domherr hält eine Rolle ohne Sinn | Arme greifen durch den Türspalt nach innen, Bänke vor der Tür |
| 584 | `ort_wernigerode_ahnungslos.jpg` | Das untere Drittel ist ein schwarzer Balken, einige Nachbarn haben Schädel | Bild bis zum Rand, Skelette im Schatten der Gasse, lebende Nachbarn |
| 591 | `ort_wittstock_ahnungslos.jpg` | Skelette stehen offen am Wegrand bei den Kindern | Am Wegrand nur lebende Kinder, tot sind nur die letzten Reiter |
| 595 | `ort_paderborn_ahnungslos.jpg` | Die Frau gießt den Krug aus, statt ihn zu füllen | Krug unter die Quelle halten |
| 597 | `ort_emden_ahnungslos.jpg` | Dreimaster | Einmastige Hansekogge |
| 598 | `ort_belzig_ahnungslos.jpg` | Buchstabensalat an der Mauer, die Untoten tragen Mäntel und Hüte | Nur Kerben, Skelette mit Speeren am Horizont |
| 599 | `ort_nordhausen_ahnungslos.jpg` | Flache Malerpinsel aus dem Baumarkt, Schirmmütze, der Maler trägt Helm | Runde Pinsel, Gugeln, Skelette unter Kapuzen |
| 610 | `ort_muehlhausen_ahnungslos.jpg` | Kesselhüte sind spitze Hexenhüte | Breitkrempige Eisenhüte |
| 613 | `ort_eisleben_ahnungslos.jpg` | Petroleumlampe mit Glaszylinder | Offene Tonlampe |
| 616 | `ort_jueterbog_ahnungslos.jpg` | Gläserner Henkelkrug, Köpfe riesig gegen den Turm | Tonkrug, passende Größen |
| 622 | `ort_berlin_ahnungslos.jpg` | Zylinderhut | Kesselhut, Gugel |
| 623 | `ort_delitzsch_aufruhr.jpg` | Ochsen ziehen den Wagen in beide Richtungen | Nur ein Gespann vorn |
| 626 | `ort_anklam_ahnungslos.jpg` | Die untere Hälfte liegt unter einem harten Schattenbalken | Gleichmäßiges Nachtlicht bis zum Rand |
| 633 | `ort_weissenfels_aufruhr.jpg` | Der liegende Wächter hat eine Skeletthand, Krummsäbel | Menschliche Hand, von einer Knochenhand gepackt; Messer |
| 641 | `ort_fuerstenwalde_ahnungslos.jpg` | Kutsche wie im 18. Jahrhundert mit Glaslaterne | Einfacher offener Kastenwagen |
| 643 | `ort_dresden_aufruhr.jpg` | Schranke mit modernem Streifenmuster, die Zöllner stehen ruhig zwischen den Skeletten | Karren quer über der Brücke, Zöllner dahinter, Skelette mit Abstand |
| 645 | `ort_hameln_aufruhr.jpg` | Mehrere Kinder auf den Armen haben Totenschädel | Lebende Kinder mit Haaren und weinenden Gesichtern |
| 647 | `ort_kassel_aufruhr.jpg` | Etliche Soldaten haben Totengesichter, Krummsäbel, niemand stemmt sich gegen das Tor | Lebende Soldaten drücken mit den Schilden gegen das Tor |
| 654 | `ort_naumburg_ahnungslos.jpg` | Die Statue wirkt lebendig und hält selbst den Meißel, moderne Schirmmütze | Steinerne Figur, der Steinmetz hält Hammer und Meißel, Gugel |
| 656 | `ort_wittingen_ahnungslos.jpg` | wie Nr. 610, der Schädel als Kugel fehlt | Eisenhüte, eine Kugel ist ein Schädel |
| 661 | `ort_bergen_ruegen_aufruhr.jpg` | Auf dem Balken stehen lebende Köpfe, die Nonnen laufen auf ihn zu | Holzpfahl mit geschnitzten Gesichtern, Nonnen laufen weg |
| 662 | `ort_harzburg_ahnungslos.jpg` | Die Frau schneidet mit der Schere an einem Fass | Sie schneidet ihrem Mann die Haare |
| 670 | `ort_externsteine_ahnungslos.jpg` | wie Nr. 900 | wie Nr. 900 |
| 671 | `ort_externsteine_aufruhr.jpg` | wie Nr. 900 | wie Nr. 900 |
| 672 | `ort_hackelberg_ahnungslos.jpg` | Der Jäger bläst zwei Hörner gleichzeitig | Ein Horn am Mund |
| 680 | `ort_pestrup_ahnungslos.jpg` | Petroleumlaternen | Eine kleine Hornlaterne |
| 682 | `ort_schierke_ahnungslos.jpg` | Auf der rechten Straßenseite hängen Skelette die Kräuter auf | Nur lebende Dorfleute, der Lich am Ende der Straße |
| 685 | `ort_sieben_steinhaeuser_aufruhr.jpg` | Das Riesenskelett hat drei Arme | Zwei Arme |
| 686 | `ort_teufelsmauer_ahnungslos.jpg` | Die Hexe ist ein bärtiger Zauberer mit Spitzhut | Junge Frau mit Kopftuch |
| 688 | `ort_teufelsmoor_ahnungslos.jpg` | Straßenlaterne an der Stange | Kleine Hornlaterne am Bug |
| 694 | `ort_bispingen_ahnungslos_nacht.jpg` | Laterne wie eine Petroleumlampe, Bauern sammeln mitten in der Nacht Steine | Hornlaterne, Feld menschenleer |
| 695 | `ort_bispingen_aufruhr_nacht.jpg` | Mehrere fliehende Dorfleute haben Skelettbeine | Lebende mit ganzen Körpern, Skelette greifen aus dem Boden |
| 698 | `ort_schneverdingen_ahnungslos_nacht.jpg` | Moderne Bienenkästen, Imker mitten in der Nacht bei der Arbeit | Strohkörbe, Imker schläft daneben |
| 699 | `ort_schneverdingen_aufruhr_nacht.jpg` | Moderne Bienenkästen | Geflochtene Strohkörbe |
| 708 | `ort_amelinghausen_ahnungslos_nacht.jpg` | Eine Laterne schwebt in der Luft | Nur die Laterne in der Hand |
| 709 | `ort_amelinghausen_aufruhr_tag.jpg` | Skelette mit Hörnern | Normale Schädel |
| 719 | `ort_fallingbostel_aufruhr_nacht.jpg` | wie Nr. 35 | wie Nr. 35, Nacht |
| 722 | `ort_hermannsburg_ahnungslos_nacht.jpg` | Petroleumlaternen aus Glas | Hornlaterne oder Kienspan |
| 726 | `ort_ebstorf_ahnungslos_tag.jpg` | Weltkarte zeigt die heutigen Kontinente | Runde Ebstorfer Karte wie in Nr. 494 |
| 740 | `ort_zeven_ahnungslos_tag.jpg` | wie Nr. 507 | Menschliche Schädel und Knochenhände |
| 745 | `ort_uelzen_aufruhr_nacht.jpg` | Die Pferde haben Menschengesichter, ein Spießträger hat Skelettbeine | Normale Pferdeköpfe, zwei lebende Spießträger |
| 746 | `ort_schwarmstedt_ahnungslos_nacht.jpg` | Laterne schwebt zwischen den Booten | Laterne am Bootsrand |
| 748 | `ort_stade_ahnungslos_tag.jpg` | Moderne Schirmmützen | Gugeln oder breite Filzhüte |
| 752 | `ort_celle_ahnungslos_tag.jpg` | Ein Wächter raucht, 1371 gab es keinen Tabak | Trinkt aus einer Flasche |
| 754 | `ort_bleckede_ahnungslos_nacht.jpg` | Schranke mit modernem Streifenmuster | Einfacher Schlagbaum aus Holz |
| 755 | `ort_bleckede_aufruhr_nacht.jpg` | Rot-weiß gestreifte Schranke, ein zerrissenes Skelett ohne Hals | Einfacher Schlagbaum aus Holz, klare Skelette |
| 761 | `ort_moelln_aufruhr_tag.jpg` | Zehn lebende Narren springen auf dem Friedhof, keine Toten | Skelette steigen zwischen Holzkreuzen auf, eins mit Narrenkappe |
| 768 | `ort_burgdorf_ahnungslos_tag.jpg` | wie Nr. 58, der Bote fehlt | Gefaltetes Pergament, toter Bote am Weg |
| 773 | `ort_neustadt_aufruhr_tag.jpg` | Moderne Kochmützen | Kopftuch oder Gugel |
| 776 | `ort_ratzeburg_ahnungslos_tag.jpg` | wie Nr. 523 | Unter der klaren Wasserfläche |
| 778 | `ort_bremen_ahnungslos_nacht.jpg` | Straßenlaternen am Kai, Untote wie nackte Männer | Ohne Laternen, Skelette mit Tang |
| 779 | `ort_bremen_aufruhr_nacht.jpg` | Moderne Schirmmützen, Denkmal auf hohem Sockel | Gugeln, steinerner Roland mit Schild |
| 780 | `ort_hannover_ahnungslos_nacht.jpg` | Petroleumlaterne | Hornlaterne |
| 791 | `ort_dannenberg_aufruhr_tag.jpg` | Junge sitzt auf den Schultern des Alten, Menschen fliegen durch die Luft | Junge wird aufs Pferd gezogen, Untote hinter der Herde |
| 793 | `ort_luebeck_aufruhr_tag.jpg` | Moderner Kran mit Stahlausleger | Hölzerner Tretradkran |
| 794 | `ort_peine_ahnungslos_tag.jpg` | Bögen wie moderne Sportbögen mit Visier | Einfache Langbögen aus Holz |
| 806 | `ort_otterndorf_ahnungslos_nacht.jpg` | Deichwart läuft in einer Reihe mit den Skeletten | Er unten am Deichfuß, Skelette oben auf der Krone |
| 808 | `ort_gadebusch_ahnungslos_nacht.jpg` | Petroleumlaterne | Hornlaterne |
| 817 | `ort_kloetze_aufruhr_tag.jpg` | Ein Förster hat einen Totenschädel, ein Hund beißt den Förster | Lebende Förster, Hunde beißen in Knochen |
| 820 | `ort_pestrup_ahnungslos_tag.jpg` | Petroleumlaterne bei Tag | Ohne Laterne |
| 844 | `ort_oldenburg_ahnungslos_nacht.jpg` | Laterne schwebt neben der Magd | Laterne in der Hand |
| 848 | `ort_gardelegen_ahnungslos_tag.jpg` | Braukessel und Zapfanlage wie im 19. Jahrhundert, moderne Schürzenschnallen | Offene Kessel über Holzfeuer, Leinenschürzen |
| 854 | `ort_wismar_ahnungslos_tag.jpg` | wie Nr. 554 | Einmastige Hansekogge |
| 865 | `ort_goslar_aufruhr_tag.jpg` | Die Lampen sehen aus wie Glühbirnen | Kleine offene Öllampen |
| 874 | `ort_cloppenburg_ahnungslos_tag.jpg` | Tierschädel | Menschlicher Schädel |
| 876 | `ort_harzburg_ahnungslos_tag.jpg` | Knochenkorb schwebt | Skelett trägt den Korb |
| 894 | `ort_stendal_ahnungslos_tag.jpg` | Laterne wie eine Petroleumlampe, die Skelette kommen aus dem Tor heraus | Hornlaterne, Skelette gehen auf Zehenspitzen hinein |
| 899 | `ort_jever_aufruhr_nacht.jpg` | Moderne Schirmmützen und Helme | Gugeln und Wollkappen |
| 900 | `ort_externsteine_ahnungslos_tag.jpg` | Externsteine sehen aus wie Hinkelsteine | Wenige hohe, zerklüftete Sandsteinfelsen im Wald |
| 901 | `ort_externsteine_aufruhr_tag.jpg` | wie Nr. 900 | wie Nr. 900 |
| 912 | `ort_teufelsmauer_ahnungslos_tag.jpg` | Die Hexe ist ein bärtiger Zauberer mit Spitzhut | Frau mit Kopftuch |
| 919 | `ort_goettingen_ahnungslos_tag.jpg` | Skelett steckt mitten in der Mauer | Knochenhand am Mauerrand |
| 924 | `ort_doberan_aufruhr_tag.jpg` | Straßenlaternen an der Kirchenwand | Weglassen |
| 927 | `ort_paderborn_ahnungslos_nacht.jpg` | wie Nr. 595 | Krug unter die Quelle halten |
| 934 | `ort_muenden_aufruhr_nacht.jpg` | Moderne Schirmmützen, Lebende und Skelette in einer Menge | Gugeln, Skelette steigen aus den Booten |
| 942 | `ort_rathenow_aufruhr_nacht.jpg` | Ein Reifen hängt als Fender am Boot, der Fischer wirkt ruhig, sein Knochen liegt lose im Netz | Ohne Reifen, Knochenarm greift über den Rand, erschrockenes Gesicht |
| 943 | `ort_kassel_ahnungslos_nacht.jpg` | Petroleumlaterne | Hornlaterne |
| 947 | `ort_emden_ahnungslos_tag.jpg` | Moderne Matrosenmützen | Wollkappen und Gugeln |
| 949 | `ort_mansfeld_ahnungslos_tag.jpg` | Fabrikschornsteine | Niedrige Schmelzhütten mit Rauch |
| 952 | `ort_waren_aufruhr_tag.jpg` | Ein Mann schwebt in der Luft, die Fischer sehen aus wie Soldaten mit Helmen | Fischer ziehen Boote an Land, der Mann springt über den Bootsrand |
| 953 | `ort_zerbst_ahnungslos_nacht.jpg` | Straßenlaterne und Stielgläser | Holzbecher, Kerzenlaterne |
| 959 | `ort_muehlhausen_ahnungslos_tag.jpg` | wie Nr. 610 | Breitkrempige Eisenhüte |
| 960 | `ort_muehlhausen_aufruhr_tag.jpg` | wie Nr. 610 | Breitkrempige Eisenhüte |
| 961 | `ort_neuruppin_ahnungslos_nacht.jpg` | Bänke stehen im Freien statt in der Kirche | Geschlossenes Kirchenschiff |
| 969 | `ort_belzig_ahnungslos_tag.jpg` | Buchstabensalat im Stein | Nur Kerben, keine Schrift |
| 971 | `ort_nauen_ahnungslos_nacht.jpg` | Hexenhüte und Petroleumlaterne, die Bauern stehen neben statt im Graben | Gugeln, Hornlaterne, Skelette am Grabenrand hinter ihnen |
| 978 | `ort_barth_aufruhr_nacht.jpg` | Moderne Schirmmützen | Gugeln oder Wollkappen |
| 984 | `ort_neubrandenburg_aufruhr_tag.jpg` | Lange Rohre wie Gewehre, große asiatische Gongs, einer raucht | Armbrüste, kleine Sturmglocke |
| 990 | `ort_merseburg_aufruhr_tag.jpg` | Domherr mit Perücke und Rock wie im 18. Jahrhundert | Tonsur und Chorgewand |
| 992 | `ort_delitzsch_aufruhr_nacht.jpg` | Ein Ochse läuft auch hinter dem Wagen | Nur ein Gespann vorn |
| 995 | `ort_naumburg_ahnungslos_nacht.jpg` | Mond und Sterne im Dom | Mondlicht durch Fenster |
| 1003 | `ort_jueterbog_ahnungslos_tag.jpg` | Köpfe riesig gegen das Tor | Passende Größen |
| 1004 | `ort_jueterbog_aufruhr_nacht.jpg` | wie Nr. 610 | Breitkrempige Eisenhüte |
| 1009 | `ort_greifswald_ahnungslos_nacht.jpg` | Kahn mit Kajüte und Reifen | Flacher offener Holzkahn |
| 1011 | `ort_bernau_ahnungslos_tag.jpg` | Straßenlaterne auf dem Torturm | Weglassen |
| 1013 | `ort_anklam_ahnungslos_tag.jpg` | Wandlaterne aus Glas am Turm | Weglassen |
| 1024 | `ort_koenigswusterhausen_aufruhr_tag.jpg` | Der Edelmann hat ein Tiergesicht | Menschliches Gesicht mit Bart, Hunde nur hinter ihm |
| 1039 | `ort_luckau_ahnungslos_nacht.jpg` | Die Wurst schwebt neben der Gabel, moderne Schirmmütze | Wurst am Holzspieß, Gugel |
| 1041 | `ort_fuerstenwalde_ahnungslos_nacht.jpg` | Prunkkutsche wie im 18. Jahrhundert mit Glaslaterne | Einfacher offener Kastenwagen mit Truhen |
| 1048 | `ort_dresden_aufruhr_nacht.jpg` | Rot-weiße Schranke wie am Bahnübergang, der Zöllner bleibt ruhig | Karren quer über der Brücke, Zöllner läutet entsetzt die Glocke |

## 4. Untote sehen aus wie Lebende (46)

Immer derselbe Fehler, meist bei Prompts mit „undead“. Lässt sich in einem Rutsch beheben: Wort im Prompt ersetzen, neu rechnen.

| Nr. | Datei | Problem | Soll zeigen |
|-|-|-|-|
| 37 | `ort_hermannsburg.jpg` | Untote wie nackte Menschen | Knochen und Lumpen deutlich |
| 40 | `ort_bergedorf.jpg` | Untote wie alte Bauern | Knochen und Lumpen deutlich |
| 51 | `ort_schwarmstedt.jpg` | Untote wie nackte Männer | Knochen und Lumpen deutlich |
| 52 | `ort_celle.jpg` | Untote wie lebende Belagerer, unten ein leerer brauner Streifen | Skelette von hinten, Bild bis zum Rand |
| 62 | `ort_bremen.jpg` | Untote wie Bettler, der Roland steht auf einem Steg | Knochen deutlich, Roland auf dem Markt |
| 64 | `ort_dannenberg.jpg` | Untote wie nackte Menschen, die Kühe laufen auf sie zu | Knochen deutlich, Kühe fliehen |
| 66 | `ort_neustadt.jpg` | Untote wie muskulöse nackte Männer | Knochen und Lumpen deutlich |
| 67 | `ort_hannover.jpg` | Untote wie Spaziergänger | Knochen und Lumpen deutlich |
| 77 | `ort_luebeck.jpg` | Untote wie nackte Männer | Knochen und Lumpen deutlich |
| 84 | `ort_wildeshausen.jpg` | Untote wie nackte, springende Männer | Knochen und Lumpen deutlich |
| 88 | `ort_diepholz.jpg` | Untote wie gehäutete Muskelmänner | Knochen und Lumpen deutlich |
| 93 | `ort_alfeld.jpg` | Untote wie nackte Männer | Knochen und Lumpen deutlich |
| 103 | `ort_osterburg.jpg` | Untote wie nackte Männer | Knochen und Lumpen deutlich |
| 104 | `ort_helmstedt.jpg` | Untote wie nackte Männer, Mönche bleiben ungerührt | Skelette, erschrockene Mönche |
| 135 | `ort_bielefeld.jpg` | Untote wie nackte Männer | Knochen und Lumpen deutlich |
| 138 | `ort_halberstadt.jpg` | Untote wie nackte Männer | Knochen und Lumpen deutlich |
| 139 | `ort_schierke.jpg` | Untote wie nackte Männer, klein im Hintergrund | Skelette näher am Betrachter |
| 156 | `ort_bernburg.jpg` | Untote wie Wanderer und viel zu groß neben der Burg | Skelette in passender Größe |
| 159 | `ort_muenster.jpg` | Untote nur dunkle Umrisse wie Bürger | Skelette deutlich im Vordergrund |
| 160 | `ort_nauen.jpg` | Untote wie nackte Menschen | Knochen und Lumpen deutlich |
| 492 | `ort_munster_aufruhr.jpg` | Untote wie lebende Bauern im Sandsturm | Knochen und Lumpen deutlich |
| 604 | `ort_nauen_ahnungslos.jpg` | Untote am Horizont wie Mönche in Kutten | Dichte Reihe von Skeletten mit Speeren |
| 697 | `ort_egestorf_aufruhr_tag.jpg` | Die Untoten wirken wie zwei barfüßige Frauen | Skelette in Lumpen |
| 702 | `ort_salzhausen_ahnungslos_tag.jpg` | Untote wie nackte Männer | Knochen und Lumpen deutlich |
| 710 | `ort_munster_ahnungslos_nacht.jpg` | Untote sehen aus wie Wanderer | Knochen und Lumpen deutlich |
| 720 | `ort_buxtehude_ahnungslos_tag.jpg` | Untote wie nackte Menschen | Knochen und Lumpen deutlich |
| 723 | `ort_hermannsburg_aufruhr_nacht.jpg` | Untote wie Spaziergänger, Junge mit Angel fehlt | Knochen deutlich, Junge flieht |
| 728 | `ort_bergedorf_ahnungslos_nacht.jpg` | Untote wie nackte Männer | Knochen und Lumpen deutlich |
| 747 | `ort_schwarmstedt_aufruhr_nacht.jpg` | Die Untoten sehen aus wie lebende Bauern | Knochen und Lumpen deutlich |
| 753 | `ort_celle_aufruhr_nacht.jpg` | Untote wie muskulöse nackte Männer | Knochen und Lumpen deutlich |
| 772 | `ort_neustadt_ahnungslos_tag.jpg` | Untote wie nackte Männer | Knochen und Lumpen deutlich |
| 784 | `ort_segeberg_ahnungslos_nacht.jpg` | Untote wie lebende Fackelträger | Knochen und Lumpen deutlich |
| 816 | `ort_kloetze_ahnungslos_tag.jpg` | Untote wie nackte Menschen | Knochen und Lumpen deutlich |
| 822 | `ort_wildeshausen_ahnungslos_tag.jpg` | Untote wie nackte alte Männer | Knochen und Lumpen deutlich |
| 830 | `ort_schwerin_ahnungslos_tag.jpg` | Untote wie nackte Männer | Knochen und Lumpen deutlich |
| 842 | `ort_alfeld_ahnungslos_tag.jpg` | Untote wie nackte alte Männer | Knochen und Lumpen deutlich |
| 852 | `ort_vechta_ahnungslos_tag.jpg` | Untote wie nackte Männer | Knochen und Lumpen deutlich |
| 864 | `ort_goslar_ahnungslos_tag.jpg` | Untote wie nackte Männer | Knochen und Lumpen deutlich |
| 883 | `ort_herford_aufruhr_tag.jpg` | Untote wie nackte Männer | Knochen und Lumpen deutlich |
| 884 | `ort_ilsenburg_ahnungslos_nacht.jpg` | Untote wie Wanderer | Knochen und Lumpen deutlich |
| 892 | `ort_oschersleben_ahnungslos_nacht.jpg` | Untote wie nackte Männer, sie kommen aus der Burg | Skelette von hinten, auf die Burg zu |
| 897 | `ort_wernigerode_aufruhr_tag.jpg` | Untote wie Passanten | Knochen und Lumpen deutlich |
| 904 | `ort_halberstadt_ahnungslos_tag.jpg` | Untote wie nackte Männer, sie salutieren | Skelette halten den Arm vor die Augenhöhlen |
| 906 | `ort_bielefeld_ahnungslos_nacht.jpg` | Untote wie Spaziergänger | Knochen und Lumpen deutlich |
| 930 | `ort_aurich_aufruhr_nacht.jpg` | Die Untoten ringsum sehen aus wie lebende Bauern | Knochen und Lumpen deutlich |
| 964 | `ort_muenster_aufruhr_tag.jpg` | Untote wie lebende Männer, die Ritter sind doppelt so groß und ohne Pferd | Ritter zu Pferd, Skelette vorn von hinten |

## 5. Klein, nur bei Gelegenheit (215)

| Nr. | Datei | Problem | Soll zeigen |
|-|-|-|-|
| 13 | `artefakt_merseburger_sprueche.jpg` | Der Arm hat zu viele Knochen und Gelenke | Ein Oberarm, zwei Unterarmknochen, eine Hand |
| 14 | `artefakt_reliquienkasten.jpg` | Knochenfinger haben Fingernägel | Blanke Fingerknochen |
| 17 | `artefakt_codex_corvey.jpg` | Der Lich hat ein lebendes, bärtiges Gesicht | Totenschädel im Profil |
| 22 | `ort_schneverdingen.jpg` | Fußspuren sind nierenförmige Flecken | Knochenfußspuren mit Zehen |
| 31 | `ort_visselhoevede.jpg` | Torfstecher wirken wie moderne Arbeiter mit Schirmmützen | Gugeln und Kittel |
| 39 | `ort_medingen.jpg` | Skelette sind ein Knochengewirr, eins ohne Kopf | Wenige klare Skelette, Schädel an der Mauer |
| 45 | `ort_unterluess.jpg` | Der Meiler ist ein Ziegelbau mit Tür | Mit Erde bedeckter Holzhaufen ohne Tür |
| 46 | `ort_zeven.jpg` | Der Ritter reitet vom Kloster weg | Ritter von hinten, auf das Kloster zu |
| 50 | `ort_stade.jpg` | Hüte und Haltung wie 17. Jahrhundert | Gugeln und Kittel |
| 54 | `ort_hoya.jpg` | Ein Skelett ohne Kopf, eins verdreht | Klare Skelette |
| 55 | `ort_teufelsmoor.jpg` | Moorleiche wie ein badender Mann mit Haken im Mund | Ledrige, eingefallene Leiche mit Strick |
| 57 | `ort_moelln.jpg` | Der Narr lebt, sollte ein Skelett sein | Skelettnarr oder Text anpassen |
| 69 | `ort_hagenow.jpg` | Helme wie Tropenhelme | Breitkrempige Eisenhüte, Gugeln |
| 72 | `ort_delmenhorst.jpg` | Wächter mit Rock und Hut des 17. Jahrhunderts, die Untoten laufen von ihm weg | Wächter mit Spieß und Hornlaterne, Untote gehen auf ihn zu |
| 85 | `ort_arendsee.jpg` | Ritter wirken lebendig, Waffen wie Hockeyschläger | Schädel unter den Helmen, rostige Schwerter |
| 86 | `ort_stadthagen.jpg` | Jäger und Untote kaum zu unterscheiden | Skelette zwischen den Bäumen |
| 90 | `ort_vechta.jpg` | Untote als schwarze Läufer mit Umhang | Knochen und Lumpen deutlich |
| 91 | `ort_ploen.jpg` | Ein Unterarm hat an beiden Enden eine Hand | Einzelne klare Hände aus dem Netz |
| 97 | `ort_koenigslutter.jpg` | Kaiser liegt mit lebendem Gesicht im Grab | Gekröntes Skelett setzt sich auf |
| 109 | `ort_einbeck.jpg` | Skelett ohne Kopf, unteres Drittel schwarz | Klare Skelette, Bild bis zum Rand |
| 111 | `ort_seesen.jpg` | Kaufleute und Untote kaum zu unterscheiden, ein Ballen schwebt | Skelette als Verfolger, Ballen am Boden |
| 112 | `ort_haldensleben.jpg` | Die Untoten sind behelmte Soldaten von hinten | Skelette von hinten |
| 116 | `ort_hackelberg.jpg` | Der Reiter hält das Horn verkehrt herum weit weg vom Mund | Horn am Mund |
| 120 | `ort_lemgo.jpg` | Eine Gestalt in Kutte steht ruhig zwischen den Skeletten | Nur Skelette auf der Straße |
| 125 | `ort_osnabrueck.jpg` | Unteres Fünftel ganz schwarz | Bild bis zum Rand |
| 126 | `ort_burg.jpg` | Der fliehende Tuchmacher hat eine Knochenhand | Menschliche Hand |
| 128 | `ort_corvey.jpg` | Mönche stecken bis zur Brust im Schlamm, Skelette ragen riesig über dem Ufer | Mönche laufen zum Boot, Skelette stehen auf dem Boden |
| 134 | `ort_wernigerode.jpg` | Untote fleckig und kaum zu erkennen | Knochen und Lumpen deutlich |
| 137 | `ort_externsteine.jpg` | Druiden, Geister und Untote sehen gleich aus | Geister durchscheinend, Untote als Skelette |
| 141 | `ort_rathenow.jpg` | Der Knochenarm wächst aus einem Netzkescher, ein Hut schwebt | Knochenarm greift über den Bootsrand |
| 143 | `ort_teufelsmauer.jpg` | Die Untoten am Fuß der Felsen fehlen, unten leer | Skelette vorn am Fuß der Felsen |
| 149 | `ort_paderborn.jpg` | Die Frau blickt ruhig auf ihren Krug | Erschrockenes Gesicht, zerbrochener Krug |
| 155 | `ort_kassel.jpg` | Der Löwenschild hängt am Lich statt am Ritter | Schild am Arm des Ritters |
| 178 | `ort_berlin.jpg` | Fischer tragen moderne Südwester | Gugeln oder Wollkappen |
| 185 | `ort_wolgast.jpg` | Die Skelette gehen von der Burg weg | Skelette von hinten, auf die Burg zu |
| 193 | `ort_prenzlau.jpg` | Einer der fliehenden Bürger hat ein Skelettbein | Lebende mit ganzen Körpern |
| 195 | `ort_eberswalde.jpg` | Der fliehende Lehrling ist selbst ein Skelett | Lebender Junge mit erschrockenem Gesicht |
| 198 | `ort_pasewalk.jpg` | Köpfe und Knochen schweben lose, Speere wie Wattestäbchen | Ganze Skelette in rostiger Rüstung |
| 204 | `ort_dresden.jpg` | Das Zollhäuschen steht auf dem Geländer, der Weg teilt sich | Häuschen am Brückenende, ein gerader Weg |
| 396 | `intro_erwachen.jpg` | Knochenfinger haben Fingernägel | Blanke Fingerknochen |
| 413 | `erinnerung_fuerst.jpg` | Hauptgeschichte: Nichts verdorrt, das Volk kriecht auf allen vieren | Welkes Korn und kahle Bäume rings um den Fürsten, das Volk sinkt entkräftet auf die Knie |
| 414 | `erinnerung_sieben.jpg` | Eine der sieben Frauen hält selbst den Speer, statt zu singen | Zwei Krieger halten ihn, sieben Frauen singen |
| 419 | `erbin_hameln.jpg` | Die Skelette stehen hinter der Frau und spüren ihren Atem nicht | Skelette vor ihr, vom Wind zurückgedrängt |
| 427 | `name_steinhaeuser.jpg` | Der Lich haucht selbst, statt am Stein zu lauschen | Nebel kommt aus dem Grab, das Ohr liegt am Stein |
| 429 | `name_merseburg.jpg` | Kerzen stehen mitten auf dem aufgeschlagenen Buch | Kerzen auf dem Boden |
| 486 | `ort_bispingen_aufruhr.jpg` | Zwei der fliehenden Dorfleute haben Totenschädel und Skelettbeine | Lebende mit ganzen Körpern, Skelette nur zwischen den Steinen |
| 488 | `ort_salzhausen_aufruhr.jpg` | Das Kind an der Hand hat einen Totenschädel | Lebendes Kind |
| 497 | `ort_bienenbuettel_ahnungslos.jpg` | Skelette schweben unter der Brücke in der Luft | Skelette klammern sich an die Balken |
| 499 | `ort_buxtehude_aufruhr.jpg` | Gewimmel, Skelette fliegen vor den Häusern, Lebende kaum zu finden | Wenige Skelette auf dem Kai, Fischfrau und Hafenleute groß im Vordergrund |
| 505 | `ort_suderburg_aufruhr.jpg` | Die Ertrunkenen sehen aus wie lebende, halbnackte Männer | Knochen, Tang und Lumpen deutlich |
| 506 | `ort_unterluess_aufruhr.jpg` | Köhler tragen Mönchskutten, der Meiler ist gemauert | Rußige Kittel, mit Erde bedeckter Holzhaufen |
| 511 | `ort_stade_ahnungslos.jpg` | Knochenhände wachsen aus den Planken | Hände greifen über die Kante des Kais |
| 512 | `ort_schwarmstedt_ahnungslos.jpg` | Von den Toten sieht man nur Haarbüschel wie Seegras | Schädel ragen aus dem Wasser |
| 519 | `ort_nienburg_ahnungslos.jpg` | Der Ritter wirkt verzweifelt statt beim Waschen, dazu zwei Schwerter | Er schöpft Wasser ins Gesicht, ein Schwert auf dem Steg |
| 520 | `ort_bremen_aufruhr.jpg` | Der Roland steht als modernes Denkmal auf hohem Sockel, Untote kaum zu finden | Steinerner Roland mit Schild und Schwert, Skelette groß am Landesteg |
| 529 | `ort_gifhorn_aufruhr.jpg` | Verworrenes Knäuel, ein Fuhrmann ohne Gesicht, ein Skelett schwingt die Peitsche | Klarer Wagen mit gebrochener Achse, Fuhrleute mit Peitsche und Knüppel |
| 536 | `ort_kloetze_aufruhr.jpg` | Der Axtstiel ist geknickt | Gerade Axt |
| 537 | `ort_otterndorf_ahnungslos.jpg` | Bauern tragen Zwergenmützen | Strohhüte und Gugeln |
| 540 | `ort_hildesheim_aufruhr.jpg` | Mönche knien ruhig neben den Skeletten | Domherren fliehen durch den Kreuzgang |
| 541 | `ort_wildeshausen_aufruhr.jpg` | Unteres Fünftel ganz schwarz | Bild bis zum Rand |
| 543 | `ort_braunschweig_aufruhr.jpg` | Die Bürger halten sich aneinander fest, statt sich zu wehren | Rücken an Rücken mit Spießen nach außen |
| 544 | `ort_diepholz_aufruhr.jpg` | Der Torfstecher ist nicht eingesunken | Bis zur Hüfte im Moor, streckt die Arme aus |
| 547 | `ort_ploen_ahnungslos.jpg` | Hände im See winzig | Zwei, drei Hände nah am Boot |
| 549 | `ort_alfeld_aufruhr.jpg` | Skelett mit verwachsenem Arm, der Speer trifft nicht, Hut des 17. Jahrhunderts, unten schwarz | Klares Skelett am Torspalt, Speer zeigt darauf, Eisenhut |
| 552 | `ort_minden_ahnungslos.jpg` | Gänse so groß wie Menschen, Skelette schweben unter den Bögen | Passende Größe, Skelette klammern sich an die Steine |
| 558 | `ort_parchim_ahnungslos.jpg` | Die Wächter haben knochige Hände | Menschliche Hände |
| 560 | `ort_gandersheim_aufruhr.jpg` | Eine Nonne sitzt ruhig neben den Skeletten in der Bank | Alle Nonnen fliehen |
| 571 | `ort_herford_ahnungslos.jpg` | Auf dem Sticktuch liegen Knochen | Gesticktes Tuch ohne Knochen |
| 572 | `ort_lemgo_aufruhr.jpg` | Das Knochengerüst am Fenster besteht nur aus Arm und Bein, ein Weber arbeitet ruhig weiter | Mehrere Knochenarme durch die Scheibe, beide Weber schieben den Webstuhl vor die Tür |
| 575 | `ort_osnabrueck_aufruhr.jpg` | Gedränge, einige Pilger haben Schädel, über dem Schrein schwebt ein Totenkopf | Lebende Pilger vor einem goldenen Schrein ohne Schädel |
| 577 | `ort_osterode_aufruhr.jpg` | Untote und Lebende gehen ineinander über, die Frau stürzt aus einem Knäuel | Mann zieht Frau durchs Wasser, Skelette mit Abstand dahinter |
| 580 | `ort_genthin_aufruhr.jpg` | Hände wie die von Lebenden | Knochenhände mit Resten von Ärmeln |
| 586 | `ort_goettingen_ahnungslos.jpg` | Die Bürger schauen und zeigen in Richtung des Skeletts, Mützen wirken modern | Sie klopfen stolz auf die Mauer, die Knochenhand greift hinter ihnen über den Rand |
| 587 | `ort_halberstadt_aufruhr.jpg` | Unter den Fliehenden sind Totenschädel, der Diakon trägt Reitstiefel | Lebende Gesichter, Diakon in langem Gewand |
| 588 | `ort_aurich_ahnungslos.jpg` | Krummsäbel statt Schwert | Gerades Schwert und Wetzstein |
| 589 | `ort_rathenow_ahnungslos.jpg` | Einer trägt eine moderne Schirmmütze | Gugel oder Strohhut |
| 592 | `ort_quedlinburg_aufruhr.jpg` | Die Stiftsdamen gehen gemessen, einige haben Schädel | Sie rennen mit gerafften Röcken, Skelette ein paar Stufen dahinter |
| 593 | `ort_muenden_aufruhr.jpg` | Gewimmel, ein Lebender hat Skelettbeine, der Kaufmann ist nackt | Weniger Figuren, dicker Kaufmann in Kleidern fällt in die Tücher |
| 596 | `ort_waren_aufruhr.jpg` | Die Fischer laufen auf das Boot der Skelette zu, der Mann schwebt hoch darüber | Fischer ziehen ihre Boote an Land, der Mann springt ins flache Wasser |
| 600 | `ort_bernburg_aufruhr.jpg` | Verworrenes Knäuel, die Knechte sind kaum von Skeletten zu unterscheiden | Lebende Knechte oben am Pfad, Skelette unten |
| 605 | `ort_treuenbrietzen_ahnungslos.jpg` | Fast alle Musikanten sind Skelette, Geigen wie im 18. Jahrhundert | Lebende Musikanten, ein Skelett mit Fidel |
| 606 | `ort_mansfeld_aufruhr.jpg` | Spitzer Hut wie aus Ostasien, der Schmelzer schaufelt vom Feind weg | Gugel, er schleudert die Schlacke auf die Skelette |
| 607 | `ort_demmin_aufruhr.jpg` | Skelette laufen auf dem Wasser, ein Lebender hat einen Skelettarm | Skelette auf der Brücke, Lebende mit ganzen Körpern |
| 608 | `ort_koethen_ahnungslos.jpg` | Der mittlere Schnitter hält zwei Stiele, das linke Skelett hat keine Sense | Jeder hält genau eine Sense |
| 609 | `ort_dessau_aufruhr.jpg` | Moderne Schirmmütze, niemand klettert wirklich | Zwei Männer in den Ästen, ein dritter am Fuß gepackt |
| 611 | `ort_sangerhausen_aufruhr.jpg` | Ein Beutel oder Kopf schwebt am Rücken, unteres Viertel schwarz | Hut fliegt weg, Bild bis zum Rand |
| 612 | `ort_barth_aufruhr.jpg` | Gekentertes Boot fehlt, das Boot ist eine Kiste | Flacher Kahn, daneben ein umgeschlagenes Boot mit einem Mann daran |
| 614 | `ort_potsdam_aufruhr.jpg` | Der Fischer schwebt, das Netz ist eine Wolke, drei Männer statt zwei | Zwei Fischer, Netz fällt über das Skelett |
| 615 | `ort_wittenberg_ahnungslos.jpg` | Das Floß ist ein Rahmen voller Wasser, der Fährmann steht darin | Festes Floß aus Baumstämmen |
| 618 | `ort_neubrandenburg_aufruhr.jpg` | Vor der Mauer stehen nur Fahnen und verschwommene Menschen, Frauen halten Gewehre | Skelette mit Speeren vor dem Tor, Bögen und Steineimer oben |
| 619 | `ort_spandau_aufruhr.jpg` | Glasflaschen und Laborgerät auf dem Tisch, das Tor steht offen, die Wachen fehlen | Zwei Wächter stemmen Fässer gegen das geschlossene, splitternde Tor |
| 621 | `ort_halle_ahnungslos.jpg` | Hüte wie Tropenhelme, die Skelette stehen frontal da | Kopftücher, zwei Skelette gehen in der Reihe mit |
| 624 | `ort_templin_ahnungslos.jpg` | Die Wurst schwebt über dem Feuerkorb | Wurst am Holzspieß in der Hand |
| 627 | `ort_bernau_ahnungslos.jpg` | Der Kessel ist so groß wie der Turm, ein Städter hat einen Totenschädel | Kleinerer Kessel, nur lebende Städter |
| 628 | `ort_wolgast_aufruhr.jpg` | Die Burgleute stehen unten vor dem Tor statt oben, einer hat einen Schädel | Lebende oben im Turm ziehen die Leiter hoch |
| 632 | `ort_leipzig_ahnungslos.jpg` | Marktleute mit Schädeln und Tropenhelmen, Skelette unverhüllt | Lebende mit Gugeln, wenige Skelette unter Kapuzen |
| 634 | `ort_prenzlau_ahnungslos.jpg` | Ein Bürger im Vordergrund hat ein Totengesicht | Nur lebende Gesichter vorn |
| 637 | `ort_pasewalk_aufruhr.jpg` | Zwei verwachsene Köpfe am Krämer, die toten Ritter wirken lebendig | Krämer mit aufgeplatztem Bündel, Schädel unter den Helmen |
| 638 | `ort_strausberg_aufruhr.jpg` | Der Fischer zeigt in den Himmel, niemand wirkt panisch | Er zeigt aufs Ufer, der andere rudert mit aller Kraft |
| 640 | `ort_luebben_aufruhr.jpg` | Die Skelette sitzen mit im Kahn, die Frauen bleiben ruhig | Skelette greifen von außen, die Frauen schreien und schlagen zu |
| 642 | `ort_meissen_aufruhr.jpg` | Wimmelbild, Winzer und Skelette kaum zu unterscheiden | Näher heran: Mann stößt die Mauer um, Skelette darunter |
| 644 | `ort_hameln_ahnungslos.jpg` | Dudelsack wie ein schottisches Modell, einzelne Schädel in der Menge | Einfache Sackpfeife, nur lebende Tänzer |
| 648 | `ort_koenigslutter_ahnungslos.jpg` | Überzählige Körper und ein kleiner Kopf zwischen den Mönchen, Bürsten wirken modern | Drei klare Mönche mit Reisigbürsten |
| 651 | `ort_luckau_aufruhr.jpg` | Die Leute stehen auf der Brücke und schauen heraus, statt ins Tor zu laufen | Von hinten: Leute rennen ins offene Tor |
| 652 | `ort_moelln_ahnungslos.jpg` | Weitere halbe Totengesichter in der Menge, die Skelette ohne Kapuzen | Zwei, drei Skelette unter Kapuzen, sonst Lebende |
| 655 | `ort_naumburg_aufruhr.jpg` | Domherren wie Soldaten in kurzen Röcken | Lange Gewänder und Tonsur |
| 658 | `ort_zerbst_ahnungslos.jpg` | Skelette stehen offen mitten in der Menge | Nur die Finger im Spundloch und ein Skelett im Schatten der Statue |
| 660 | `ort_bergen_ruegen_ahnungslos.jpg` | Der Götze ist ein sitzender Mann mit drei Köpfen | Geschnitzter Holzpfahl mit Gesichtern |
| 663 | `ort_harzburg_aufruhr.jpg` | Die alte Mutter sitzt vorn und hat einen Bart, die Leute wirken ruhig | Mann trägt eine alte Frau auf dem Rücken, alle rennen |
| 665 | `ort_arendsee_aufruhr.jpg` | Spitzer Märchenhut statt schlichtem Umhang | Kapuze oder Kopftuch |
| 673 | `ort_hackelberg_aufruhr.jpg` | Der Speer hat an beiden Enden eine Spitze | Eine Spitze, nach vorn gerichtet |
| 675 | `ort_hexentanzplatz_aufruhr.jpg` | Auch die Skelette schwingen Fackeln, keine Hexe auf dem Besen | Nur Hexen mit brennenden Scheiten, zwei fliegen auf Besen |
| 678 | `ort_oldendorf_ahnungslos.jpg` | Die Hofdamen haben Bart und Totengesicht, das Skelett spielt offen Harfe | Lebende Frauen und Harfner, Knochenhände zwischen den Steinen |
| 681 | `ort_pestrup_aufruhr.jpg` | Die Hunde fliegen hoch am Himmel, nur ein Druide | Hunde springen zwischen den Hügeln, mehrere Druiden rennen |
| 683 | `ort_schierke_aufruhr.jpg` | Die Dorfleute laufen hinter den Skeletten her | Skelette von hinten, die Leute fliehen vor ihnen in die Häuser |
| 689 | `ort_teufelsmoor_aufruhr.jpg` | Die Skelette sitzen mit im Boot | Skelette ziehen von außen am Rand, sie schlägt mit der Stange |
| 690 | `ort_vineta_ahnungslos.jpg` | Zwei gekrönte Gestalten, Straßenlaterne und große Schaufenster | Nur ein Lich im Tor, offene Verkaufsläden |
| 700 | `ort_hanstedt_ahnungslos_tag.jpg` | Der Axtstiel ist gebrochen und angebunden | Heile Äxte im Baumstumpf |
| 703 | `ort_salzhausen_aufruhr_nacht.jpg` | Einige fliehende Dorfleute haben Totengesichter | Lebende Gesichter |
| 705 | `ort_soltau_aufruhr_tag.jpg` | Windmühlenflügel aus Knochen, Schädel mit Kappen verwachsen | Wassermühle, klare Schädel |
| 707 | `ort_tostedt_aufruhr_tag.jpg` | Mehrere gekrönte Skelette, viele Gäste bleiben ruhig | Nur ein gekrönter Lich, alle Gäste fliehen |
| 712 | `ort_oldendorf_ahnungslos_tag.jpg` | Eine Hofdame hat ein Totengesicht | Nur lebende Frauen |
| 714 | `ort_visselhoevede_ahnungslos_nacht.jpg` | Torfstecher mit Helmen und Kniehosen, bei Nacht an der Arbeit | Kittel und Gugeln, sie gehen mit dem Rücken zum Arm heim |
| 717 | `ort_sieben_steinhaeuser_aufruhr_tag.jpg` | Der Deckstein geht mitten durch das Riesenskelett | Skelett steigt neben dem gekippten Stein heraus |
| 721 | `ort_buxtehude_aufruhr_tag.jpg` | Skelette schweben vor den Hausfassaden | Skelette auf dem Kai und an den Seilen |
| 724 | `ort_bergen_ahnungslos_tag.jpg` | Die Toten sehen aus wie lebende Nonnen, unteres Viertel schwarz | Schädel und Knochenhände in Leichentüchern, Bild bis zum Rand |
| 725 | `ort_bergen_aufruhr_tag.jpg` | Skelette sitzen auf der Mauer, eine Sichel schwebt, die Handglocke fehlt | Skelette klettern herüber, Junge läutet eine Handglocke |
| 732 | `ort_bienenbuettel_ahnungslos_nacht.jpg` | Die Skelette baumeln wie kleine Puppen unter der Brücke | Skelette in passender Größe klammern sich an die Balken |
| 734 | `ort_unterluess_ahnungslos_tag.jpg` | Der Meiler ist gemauert und hat eine Tür | Mit Erde bedeckter Holzhaufen ohne Tür |
| 735 | `ort_unterluess_aufruhr_tag.jpg` | Tagbild wirkt wie Nacht | Heller Himmel zwischen den Bäumen |
| 739 | `ort_suderburg_aufruhr_tag.jpg` | Dorfleute und Ertrunkene sind nicht zu unterscheiden, der Priester ist riesig | Knochen deutlich, Dorfleute fliehen zur Kirche |
| 741 | `ort_zeven_aufruhr_tag.jpg` | Der Ritter reitet vom Kloster weg | Ritter von hinten, auf das Kloster zu |
| 749 | `ort_stade_aufruhr_tag.jpg` | Die Zöllner laufen auf die Skelette zu | Sie rennen mit Entsetzen von ihnen weg |
| 760 | `ort_moelln_ahnungslos_nacht.jpg` | Der Narr trägt eine Schirmmütze | Narrenkappe mit Glöckchen |
| 763 | `ort_teufelsmoor_aufruhr_tag.jpg` | Die Skelette sitzen mit im Boot | Skelette ziehen von außen am Rand, sie schlägt mit der Stange |
| 766 | `ort_wittingen_ahnungslos_nacht.jpg` | Die Bürger schlafen nicht, ihre Helme sind Zipfelmützen | Geschlossene Augen, breitkrempige Eisenhüte |
| 770 | `ort_nienburg_ahnungslos_nacht.jpg` | Der Ritter hat zwei Schwerter | Nur das Schwert auf dem Steg |
| 771 | `ort_nienburg_aufruhr_nacht.jpg` | Zwei Skelette schweben in der Luft | Alle Skelette auf dem Steg oder im Wasser |
| 786 | `ort_gifhorn_ahnungslos_nacht.jpg` | Die Karren haben keine Ochsen, die Skelette hängen dazwischen | Ochsen vor jedem Karren, Skelette gehen daneben |
| 790 | `ort_dannenberg_ahnungslos_tag.jpg` | Untote nur als schwarze Männchen | Näher heran, Knochen deutlich |
| 799 | `ort_salzwedel_aufruhr_tag.jpg` | Mehrere Ratsherren wirken müde statt erschrocken, Totenschädel als Wandbilder | Alle springen auf, leere Wände |
| 800 | `ort_hagenow_ahnungslos_tag.jpg` | Die Dorfleute fegen, statt zu dreschen | Dreschflegel über Garben |
| 801 | `ort_hagenow_aufruhr_tag.jpg` | Die Verteidiger schauen von den Skeletten weg, ein Kind ist ein Skelett | Alle Gesichter zu den Skeletten, lebende Kinder am Tor |
| 802 | `ort_delmenhorst_ahnungslos_tag.jpg` | Untote kaum erkennbar | Skelette auf der Brücke deutlich |
| 807 | `ort_otterndorf_aufruhr_nacht.jpg` | Die Skelette stehen nur herum, der Deich hat keinen Bruch | Skelette graben am Deich, Wasser schießt durch die Lücke |
| 810 | `ort_stadthagen_ahnungslos_tag.jpg` | Schädel im Wald kaum zu sehen | Schädel zwischen den Stämmen |
| 811 | `ort_stadthagen_aufruhr_tag.jpg` | Verfolger kaum zu unterscheiden | Skelette zwischen den Bäumen heller |
| 819 | `ort_ploen_aufruhr_nacht.jpg` | Die Hände sehen aus wie die von Lebenden und wachsen aus dem Boot | Knochige Hände greifen aus dem Wasser über den Rand |
| 823 | `ort_wildeshausen_aufruhr_tag.jpg` | Skelette und Bürger bilden eine gemischte Menge, das Kreuz ist riesig | Bürger laufen nach vorn weg, Skelette hinter ihnen zwischen den Steinen |
| 827 | `ort_koenigslutter_aufruhr_tag.jpg` | Der tote Kaiser hat ein lebendes, bärtiges Gesicht, ein Löwe hat ein Menschengesicht | Schädel unter der Krone, zwei steinerne Löwen |
| 832 | `ort_minden_ahnungslos_nacht.jpg` | Die Skelette unter der Brücke sind ein Knochengewirr | Wenige klare Skelette klammern sich an die Steine |
| 834 | `ort_hameln_ahnungslos_tag.jpg` | Sechs schottische Dudelsackspieler statt einem Spielmann | Ein Spielmann mit einfacher Sackpfeife |
| 835 | `ort_hameln_aufruhr_tag.jpg` | Die Eltern gehen ruhig, die Skelette laufen in ihrer Reihe mit | Eltern rennen auf uns zu, Skelette mit Abstand hinter ihnen |
| 837 | `ort_rinteln_aufruhr_nacht.jpg` | Die Lebenden haben Rippen und Totengesichter, die Skelette sitzen im Boot | Lebende mit ganzen Körpern, Skelette greifen von außen über den Rand |
| 843 | `ort_alfeld_aufruhr_tag.jpg` | Der Wächter sticht in Richtung der Frau, das Tor steht offen | Speer zeigt auf die Skelette, Bürger drücken das Tor zu |
| 849 | `ort_gardelegen_aufruhr_tag.jpg` | Geschlossene Kupferkessel mit Rohren wie im 19. Jahrhundert | Offene runde Kessel über Holzfeuer |
| 851 | `ort_diepholz_aufruhr_nacht.jpg` | Der Torfstecher ist nicht eingesunken und läuft mit den Skeletten mit | Bis zur Hüfte im Moor, streckt die Arme aus |
| 855 | `ort_wismar_aufruhr_tag.jpg` | Die Hafenleute stehen ruhig da, das Schiff hat zwei Masten | Sie weichen zurück, einmastige Kogge |
| 857 | `ort_seesen_aufruhr_tag.jpg` | Die Verfolger sehen aus wie lebende alte Männer | Skelette in Lumpen |
| 861 | `ort_gandersheim_aufruhr_tag.jpg` | Skelette sitzen ruhig in den Kirchenbänken | Skelette nur an der Tür, alle Nonnen fliehen |
| 862 | `ort_hackelberg_ahnungslos_tag.jpg` | Ein zweites Pferd steht ohne Reiter dicht hinter dem ersten | Nur ein Pferd |
| 867 | `ort_osterburg_aufruhr_tag.jpg` | Die Helfer unten arbeiten ruhig neben den Skeletten | Nur der Müller oben und ein Helfer, der die Leiter umstößt |
| 870 | `ort_parchim_ahnungslos_tag.jpg` | Helm mit Spitze und Federkamm | Schlichter Eisenhut |
| 872 | `ort_lemgo_ahnungslos_tag.jpg` | Vor den Fenstern stehen normale Leute, keine Untoten zu erkennen | Schädel und Knochen deutlich vor dem Fenster |
| 875 | `ort_cloppenburg_aufruhr_nacht.jpg` | Der Reiter reitet auf die Mauer zu, Untote wie nackte Männer | Reiter prescht auf uns zu, Skelette versperren den Weg |
| 881 | `ort_schleswig_aufruhr_tag.jpg` | Die Fliehenden laufen auf das Schiff der Skelette zu und tragen Waffen | Fischfrauen und Mönche rennen vom Ufer weg zur Kirche |
| 889 | `ort_husum_aufruhr_tag.jpg` | Flüchtende und Ertrunkene verschmelzen | Lücke zwischen beiden Gruppen |
| 890 | `ort_osterode_ahnungslos_nacht.jpg` | Der Fluss ist nicht gefroren, die Untoten sind kaum zu erkennen | Eisfläche, Skelette darauf näher am Betrachter |
| 891 | `ort_osterode_aufruhr_nacht.jpg` | Die Verfolger sehen aus wie lebende Bettler | Skelette in tropfenden Lumpen |
| 893 | `ort_oschersleben_aufruhr_tag.jpg` | Die Bauern schleichen mit gesenktem Kopf und gehen von der Burg weg | Sie rennen auf die Burg zu, Skelette aus dem Schilf |
| 902 | `ort_schierke_ahnungslos_tag.jpg` | Der Lich schwebt riesig über der Straße, Skelette stehen offen neben den Leuten | Lich und Skelette klein am Ende der Straße |
| 905 | `ort_halberstadt_aufruhr_tag.jpg` | Skelette und Bürger drängen als gemischte Menge zur Tür | Skelette bleiben mit Abstand am Rand des Lichts stehen |
| 911 | `ort_tangermuende_aufruhr_tag.jpg` | Das untere Fünftel ist fast schwarz, die Verfolger wirken halb lebendig | Bild bis zum Rand, klare Skelette |
| 913 | `ort_teufelsmauer_aufruhr_tag.jpg` | Märchenhafte Hexenhüte, die Skelette laufen in der Reihe mit | Kopftücher, Skelette springen vom Fels |
| 914 | `ort_osnabrueck_aufruhr_tag.jpg` | Fast keine Skelette | Skelette aus den Bögen der Krypta |
| 915 | `ort_burg_ahnungslos_tag.jpg` | Die Tuchmacher schauen auf die Schatten, ein Skelett steht offen vor dem Tuch | Sie kehren den Tüchern den Rücken, nur Schatten |
| 920 | `ort_goettingen_aufruhr_nacht.jpg` | Hüte wie im 17. Jahrhundert, die Skelette stehen schon auf der Mauer | Eisenhüte, der Knochenhang lehnt außen an der Mauer |
| 922 | `ort_hexentanzplatz_aufruhr_tag.jpg` | Wimmelbild, auch Skelette fliegen und werfen Feuer | Wenige Hexen auf Besen, Skelette nur am Boden |
| 928 | `ort_paderborn_aufruhr_nacht.jpg` | Die Frau blickt ruhig auf den Krug | Erschrockenes Gesicht zu den Skeletten |
| 931 | `ort_genthin_ahnungslos_nacht.jpg` | Die Toten im Schilf haben lebende Gesichter | Bleiche Schädel zwischen den Halmen |
| 937 | `ort_wittstock_ahnungslos_tag.jpg` | Skelette stehen offen bei den Kindern, die Eskorte ist unverhüllt | Nur die letzten Reiter unter Kapuzen sind Skelette |
| 938 | `ort_wittstock_aufruhr_tag.jpg` | Der Bischof reitet aus dem Tor heraus auf die Untoten zu, sie wirken lebendig | Von hinten: er galoppiert ins Tor, Skelette hinter ihm |
| 939 | `ort_nordhausen_ahnungslos_nacht.jpg` | Die Betrunkenen umarmen einander statt der Statue | Beide umarmen die Beine der Holzfigur |
| 944 | `ort_kassel_aufruhr_tag.jpg` | Das Tor steht weit offen, die Soldaten schreien sich gegenseitig an | Alle drücken gegen das fast geschlossene Tor, Knochenarme im Spalt |
| 946 | `ort_bernburg_aufruhr_tag.jpg` | Wimmelbild, die Knechte stehen unten zwischen den Skeletten | Knechte oben, sie rollen Fässer auf die Skelette am Pfad |
| 948 | `ort_emden_aufruhr_tag.jpg` | Zweimaster mit gebrochenem Maststumpf vor dem Segel | Einmastige Kogge |
| 958 | `ort_brandenburg_aufruhr_tag.jpg` | Soldaten im Hintergrund wirken wie Schützen mit Gewehren | Spieße und Eisenhüte |
| 963 | `ort_muenster_ahnungslos_tag.jpg` | Tote in den Arkaden kaum zu sehen | Schädel im Schatten der Bögen |
| 968 | `ort_dessau_aufruhr_tag.jpg` | Männer und Skelette stehen ruhig in einer Reihe, nur einer klettert | Zwei Männer in den Ästen, ein dritter am Fuß gepackt, Skelette am Stamm |
| 970 | `ort_belzig_aufruhr_tag.jpg` | Der Wächter trägt eine Krone, die Untoten sehen aus wie Soldaten | Eisenhut, dichte Reihe von Skeletten |
| 972 | `ort_nauen_aufruhr_nacht.jpg` | Flüchtende und Untote verschmelzen | Untote als Reihe am Horizont |
| 975 | `ort_halle_ahnungslos_nacht.jpg` | Hüte wie moderne Fischerhüte, Skelette zwischen den Arbeitern | Gugeln, Skelette nur hinten im Dampf |
| 976 | `ort_halle_aufruhr_nacht.jpg` | Die Salzsieder gehen gelassen mit Körben auf die Skelette zu | Sie weichen mit erschrockenen Gesichtern zurück, Körbe fallen |
| 980 | `ort_demmin_aufruhr_tag.jpg` | Fährleute und Skelette laufen gemeinsam über die Brücke | Fährleute am Ende kappen die Seile, Skelette kommen ihnen entgegen |
| 981 | `ort_wittenberg_ahnungslos_nacht.jpg` | Die Skelette sitzen wie Fahrgäste mit dem Rücken zum Fährmann | Sie ziehen sich hinten aus dem Wasser aufs Floß |
| 987 | `ort_treuenbrietzen_ahnungslos_tag.jpg` | Mehrere Geiger sind Skelette, Geigen wie im 18. Jahrhundert | Ein Skelett mit Fidel unter lebenden Musikanten |
| 988 | `ort_treuenbrietzen_aufruhr_tag.jpg` | Der Lich hält den Schlüssel schon selbst, seine Hand ist nicht knochig | Der Alte hält ihn hoch, Knochenhand greift danach |
| 989 | `ort_merseburg_ahnungslos_tag.jpg` | Die Skelette kommen die Treppe herunter | Skelette von hinten, sie steigen hinauf |
| 991 | `ort_delitzsch_ahnungslos_nacht.jpg` | Der Wächter schaut zu den Schädeln und wirkt erschrocken | Er gähnt und schaut zur anderen Seite |
| 1001 | `ort_templin_ahnungslos_tag.jpg` | Die Skelette sitzen auf der Mauer, die Wurst hängt an der Kette | Skelette klettern außen hoch, Wurst am Holzspieß |
| 1005 | `ort_berlin_ahnungslos_nacht.jpg` | Zwei Fischer strecken die Beine durch die Bordwand ins Wasser | Alle sitzen ganz im Boot |
| 1006 | `ort_berlin_aufruhr_nacht.jpg` | Das Skelett schwebt zwischen Brücke und Boot | Es klammert sich ans Heck |
| 1014 | `ort_anklam_aufruhr_tag.jpg` | Das Tor steht offen, der Wächter bleibt gelassen | Geschlossenes Tor, erschrockener Wächter |
| 1017 | `ort_torgau_ahnungslos_tag.jpg` | Der Fährmann trägt einen Tropenhelm | Gugel oder Strohhut |
| 1018 | `ort_torgau_aufruhr_tag.jpg` | Ein fremder Arm hält die Stange | Der Fährmann hält sie selbst |
| 1019 | `ort_prenzlau_ahnungslos_tag.jpg` | Skelette stehen in der Gruppe, die Bürger wirken selbst wie Tote | Gesunde Gesichter, Skelette mit Abstand dahinter |
| 1021 | `ort_eberswalde_ahnungslos_tag.jpg` | Große rote Farbfläche, das Hufeisen ist ein geschlossener Ring | Nur Glut am Herd, offenes Hufeisen |
| 1028 | `ort_herzberg_aufruhr_tag.jpg` | Skelette und Bürger stehen gemischt am Ufer, einige Bürger haben Schädel | Bürger mit Gesichtern am Ufer, Skelette nur im flachen Wasser |
| 1030 | `ort_wolgast_aufruhr_tag.jpg` | Die Burgleute stehen unten vor dem Tor, die Leiter ist noch unten | Lebende oben ziehen die Strickleiter hoch und werfen Steine |
| 1032 | `ort_arkona_aufruhr_tag.jpg` | Skelette schweben über den Palisaden, die Druiden stehen in Pose | Skelette klettern über die Klippe, Druiden schlagen mit Stäben zu |
| 1034 | `ort_pasewalk_aufruhr_nacht.jpg` | Hirten und tote Ritter sehen gleich aus, alle in Rüstung und lebendig | Hirten in Kitteln, Schädel unter den Helmen der Ritter |
| 1036 | `ort_strausberg_aufruhr_tag.jpg` | Skelette laufen auf dem Wasser, der Fischer zeigt an ihnen vorbei | Skelette stehen bis zur Hüfte im Wasser, er zeigt auf sie |
| 1040 | `ort_luckau_aufruhr_tag.jpg` | Die Leute laufen vom Tor weg, der Wächter winkt hinter ihnen | Von hinten: Leute rennen ins offene Tor |
| 1044 | `ort_luebben_aufruhr_nacht.jpg` | Die Skelette sitzen mit im Kahn, die Frauen bleiben ruhig | Skelette greifen von außen, die Frauen schreien und schlagen zu |
| 1046 | `ort_meissen_aufruhr_tag.jpg` | Wimmelbild, ein Winzer hat Skelettbeine, Körbe schweben | Näher heran: Mann stößt die Mauer um, Skelette darunter |
