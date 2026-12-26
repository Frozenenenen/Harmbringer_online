# Bilder überarbeiten

Durchsicht aller 806 Story-Bilder auf Sinn (26.12.2026, Auftrag von Kevin). **163 Bilder** stehen auf der Liste, noch keins ist neu gerechnet. Geprüft wurde an verkleinerten Bildern (rund 500 bis 950 Pixel breit); kleine Fehler im Detail können fehlen. UI-Symbole, Wappen und Einheitenbilder sind nicht Teil dieser Durchsicht.

**Abarbeiten:** von oben nach unten. Neues Bild unter derselben Nummer und demselben Namen mit `tools/add_picture.py` einbauen (WebP), Prompt in `design/ui_bilder.md` bzw. `design/data/ortsbilder_tageszeit.json` anpassen, Zeile hier löschen. Mit dem Turbo-Modell rund 22 s je Bild, alle 163 also etwa 60 Minuten Rechenzeit, bei zwei Fassungen je Bild doppelt so lang.

**Regeln für die neuen Prompts** (daraus kommen die meisten Fehler):

- Verteidiger ausdrücklich beschreiben: „living men with bearded faces“, Skelette nur an einem genannten Ort („only outside, below the wall“).
- Wenige Figuren mit fester Zahl und Platz statt „a crowd“; „unnoticed“ immer mit „behind their backs“ und Blickrichtung der Lebenden.
- „undead“ nie allein, sondern „skeletons in rags“.
- „kettle hat“ wird zum Hexenhut: „wide-brimmed iron helmet“. „lantern“ wird zur Petroleumlampe: „small horn lantern held in his hand“. „ship“ wird zum Dreimaster: „single-masted cog with one square sail“.
- Innenräume: Lichtzeile ohne Himmel, Mond und Sterne.

## 1. Falscher Inhalt (54)

Die Szene stimmt nicht: Lebende sind Skelette, wichtige Figuren fehlen oder schweben.

| Nr. | Datei | Problem | Soll zeigen |
|-|-|-|-|
| 25 | `ort_salzhausen.jpg` | Untote wirken wie Affen, am Brunnen steht eine moderne Pumpe | Skelette am Hang, Ziehbrunnen mit Eimer |
| 531 | `ort_itzehoe_aufruhr.jpg` | Nur eine Rinderherde | wie Nr. 789, Tag |
| 538 | `ort_schwerin_aufruhr.jpg` | Skelette und Lebende rudern gemeinsam | wie Nr. 831, Abend |
| 546 | `ort_vechta_aufruhr.jpg` | Keine Untoten zu erkennen | wie Nr. 853, Abend |
| 550 | `ort_wolfenbuettel_ahnungslos.jpg` | Der Wächter bläst in ein Rohr | wie Nr. 824, Tag |
| 564 | `ort_seesen_ahnungslos.jpg` | Skelette reiten offen, keine Kaufleute | wie Nr. 856, Abend |
| 579 | `ort_ilsenburg_aufruhr.jpg` | Skelette sitzen gemütlich neben den Mönchen auf der Mauer | Skelette klettern außen hoch, Mönche wehren sie ab |
| 620 | `ort_greifswald_aufruhr.jpg` | Kein Lebender zu sehen | wie Nr. 1010, Tag |
| 630 | `ort_koenigswusterhausen_ahnungslos.jpg` | Armbrust zerfällt, der Jäger hält sie wie einen Stift; Hunde fehlen | Saubere Armbrust im Anschlag, Skeletthunde hinter ihm |
| 657 | `ort_wittingen_aufruhr.jpg` | Die Verteidiger sind selbst Skelette | wie Nr. 767, Abend |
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
| 818 | `ort_ploen_ahnungslos_nacht.jpg` | Die Hände kommen aus dem Boot statt aus dem See | Hände ragen rings um das Boot aus dem Wasser |
| 824 | `ort_wolfenbuettel_ahnungslos_nacht.jpg` | Der Wächter spielt Flöte | Er haucht in die Hände, Schädel unten im Sumpf |
| 826 | `ort_koenigslutter_ahnungslos_nacht.jpg` | Die Mönche sitzen direkt vor dem offenen Grab, in der Kirche scheint der Mond | Grab hinter ihrem Rücken, geschlossener Kirchenraum |
| 831 | `ort_schwerin_aufruhr_tag.jpg` | Skelette und Lebende rudern gemeinsam in einem Boot | Fischer allein im Boot, Skelette greifen von außen nach dem Rand |
| 840 | `ort_kiel_ahnungslos_nacht.jpg` | Die schlafenden Matrosen haben Totenschädel und moderne Matrosenmützen | Lebende Gesichter, Wollkappen oder Gugeln |
| 853 | `ort_vechta_aufruhr_tag.jpg` | Lebende werfen auf Lebende, keine Untoten | Skelette kommen aus dem Rauch, Torfstecher werfen brennenden Torf |
| 856 | `ort_seesen_ahnungslos_tag.jpg` | Skelette reiten offen, keine Kaufleute | Lebende Kaufleute zählen Münzen, nur die letzten drei Führer sind verhüllte Skelette |
| 871 | `ort_parchim_aufruhr_nacht.jpg` | Bürger stürmen, ein Gegner fehlt | Vorn Skelette von hinten, ihnen gegenüber die Bürger mit Forken |
| 878 | `ort_haldensleben_ahnungslos_tag.jpg` | Speere stehen auf der Mauer, kein Korn, keine Schädel | Hohes Korn hinter den Soldaten, darin Speerspitzen und Schädel |
| 879 | `ort_haldensleben_aufruhr_tag.jpg` | Die Untoten sind Leute mit Locken von hinten | Dichte Masse von Skeletten von hinten |
| 885 | `ort_ilsenburg_aufruhr_tag.jpg` | Ein Mönch steht allein zwischen steinewerfenden Skeletten | Mehrere Mönche auf der Mauer gießen Suppe, Skelette darunter |
| 886 | `ort_corvey_ahnungslos_tag.jpg` | Alle Schreiber sind Skelette, der Witz geht verloren | Lebende Mönche, nur der letzte in der Reihe ist ein Skelett |
| 895 | `ort_stendal_aufruhr_tag.jpg` | Vor dem Tor stehen normale Bürger statt Untote | Skelette drängen gegen das Tor, oben Händler |
| 907 | `ort_bielefeld_aufruhr_nacht.jpg` | Keine Bleicher zu sehen, nur Skelette am Leinen | Lebende Bleicher fliehen, einer im Tuch verheddert |
| 909 | `ort_havelberg_aufruhr_tag.jpg` | Glocken hängen frei in der Kirchentür, niemand läutet | Zwei Domherren am Glockenseil, andere verrammeln die Tür |
| 925 | `ort_guestrow_ahnungslos_tag.jpg` | Nur die liegende Grabfigur, nichts bewegt sich | Grabplatte verschoben, Knochenhand mit Siegelring greift heraus |
| 926 | `ort_guestrow_aufruhr_tag.jpg` | Der Fürst lebt und trägt Umhang wie im Theater | Skelettfürst steigt aus dem geöffneten Grab |
| 945 | `ort_bernburg_ahnungslos_tag.jpg` | Keine Untoten zu sehen | Skelette deutlich auf dem Felsenpfad |
| 956 | `ort_sangerhausen_aufruhr_tag.jpg` | Nur Skelette mit Hüten, keine fliehenden Pflüger | Drei lebende Pflüger fliehen vor der Skelettreihe, Pflug und Ochsen bleiben stehen |
| 973 | `ort_lehnin_ahnungslos_tag.jpg` | Zwei Liche: klein im Gang und riesig auf dem Dach | Nur eine dunkle Gestalt am Ende des Gangs |
| 998 | `ort_stralsund_aufruhr_tag.jpg` | Fackelwerfer auf der Hafenmauer sind Skelette | Lebende Verteidiger auf der Mauer, Skelette nur in den Booten |
| 1002 | `ort_templin_aufruhr_nacht.jpg` | Keine Wächter in den Wachhäusern | Lebende Wächter blicken entsetzt auf die Kletternden |
| 1010 | `ort_greifswald_aufruhr_nacht.jpg` | Kein Lebender, nur Skelette in einem Kahn | Treidler springen aus dem Kahn, Skelette ziehen am Seil vom Ufer |
| 1015 | `ort_bergen_ruegen_ahnungslos_tag.jpg` | Keine Skelette zu sehen | Skelette hocken um den Götzen hinter den Nonnen |
| 1016 | `ort_bergen_ruegen_aufruhr_tag.jpg` | Der Götze ist ein laufender Mann mit mehreren Köpfen | Skelette tragen einen Holzpfahl mit geschnitzten Gesichtern auf den Schultern |
| 1023 | `ort_koenigswusterhausen_ahnungslos_nacht.jpg` | Statt Jagdhunden kriechen Menschenskelette, und zwar vor dem Jäger | Skeletthunde im Schilf hinter ihm, er zielt nach vorn auf den Keiler |

## 2. Falsche Stimmung (31)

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
| 174 | `ort_neubrandenburg.jpg` | Offenes Heer vor dem Tor, Wachen schauen zu | Heer noch im Nebel, Wächter spielen Karten |
| 175 | `ort_spandau.jpg` | Wachen liegen erschlagen da, die Burg wird schon geplündert | Wachen schlafen, Skelette schleichen vorbei |
| 590 | `ort_rostock_ahnungslos.jpg` | Der Fischer schaut in den Rauch mit den Skeletten | Er steht mit dem Gesicht zu uns, Rauch hinter ihm |
| 664 | `ort_arendsee_ahnungslos.jpg` | Die Hexe schaut die Schädel direkt an | Schädel tauchen hinter ihrem Rücken auf |
| 744 | `ort_uelzen_ahnungslos_nacht.jpg` | wie Nr. 43 | wie Nr. 43, Nacht |
| 764 | `ort_oldesloe_ahnungslos_nacht.jpg` | Sieder sehen die Untoten; Innenraum und Straße mit Mond vermischt | Geschlossene Hütte, Sieder müde, Untote in der offenen Tür hinter ihnen |
| 769 | `ort_burgdorf_aufruhr_tag.jpg` | Aufruhr: die Dorfleute schauen gelassen zu | Türen und Läden schlagen zu, ein Wächter bläst ins Horn |
| 775 | `ort_hitzacker_aufruhr_tag.jpg` | Aufruhr: die Winzerin schlendert lächelnd | Sie rennt entsetzt, Körbe fliegen |
| 783 | `ort_syke_aufruhr_nacht.jpg` | Aufruhr: Jäger und Skelette stehen friedlich im Halbkreis | Ein Jäger schießt, Hunde zerren, Skelette greifen an |
| 797 | `ort_neumuenster_aufruhr_tag.jpg` | Aufruhr: die Mönche sitzen ruhig da | Mönche springen auf, einer klettert über das Pult |
| 805 | `ort_fallersleben_aufruhr_tag.jpg` | Aufruhr: keine ängstlichen Gesichter hinter den Läden | Gesichter in den Spalten deutlich zeigen |
| 809 | `ort_gadebusch_aufruhr_tag.jpg` | wie Nr. 75 | wie Nr. 75, Tag |
| 828 | `ort_arendsee_ahnungslos_tag.jpg` | wie Nr. 664 | wie Nr. 664, Tag |
| 860 | `ort_gandersheim_ahnungslos_tag.jpg` | wie Nr. 107 | wie Nr. 107, Tag |
| 868 | `ort_perleberg_ahnungslos_nacht.jpg` | wie Nr. 108 | wie Nr. 108, Nacht mit Nachtwächter |
| 908 | `ort_havelberg_ahnungslos_tag.jpg` | wie Nr. 121 | wie Nr. 121, Tag |
| 910 | `ort_tangermuende_ahnungslos_tag.jpg` | wie Nr. 115 | wie Nr. 115, Tag |
| 933 | `ort_muenden_ahnungslos_nacht.jpg` | wie Nr. 147, dazu doppelter Kaufmann | wie Nr. 147, Nacht |
| 935 | `ort_rostock_ahnungslos_tag.jpg` | wie Nr. 590, Skelette direkt vor ihm | wie Nr. 590 |
| 962 | `ort_neuruppin_aufruhr_tag.jpg` | Aufruhr: die Gemeinde hört weiter der Predigt zu; über der Kanzel hängt ein Teufel | Alle drehen sich entsetzt zum Lich um, Kruzifix an der Wand |
| 983 | `ort_neubrandenburg_ahnungslos_nacht.jpg` | wie Nr. 174 | wie Nr. 174, Nacht |
| 993 | `ort_spandau_ahnungslos_tag.jpg` | wie Nr. 175 | wie Nr. 175, Tag |

## 3. Zeit- und Logikfehler (61)

| Nr. | Datei | Problem | Soll zeigen |
|-|-|-|-|
| 35 | `ort_fallingbostel.jpg` | Müller drückt die Tür von außen zu, die Skelette sind bei ihm | Blick von innen: Müller stemmt sich gegen die Tür |
| 58 | `ort_burgdorf.jpg` | Moderner Briefumschlag | Gefaltetes Pergament mit Wachssiegel |
| 405 | `spreewald.jpg` | Knallgrüner Wassermann passt nicht zum Stich | Schwarze Tinte auf Papier |
| 485 | `ort_schneverdingen_aufruhr.jpg` | Moderne Bienenkästen | Geflochtene Strohkörbe |
| 507 | `ort_zeven_ahnungslos.jpg` | Tierschädel statt Untote am Weg | Menschliche Schädel und Knochenhände im Heidekraut |
| 523 | `ort_ratzeburg_ahnungslos.jpg` | Skelette laufen auf dem Wasser | Unter der klaren Wasserfläche |
| 535 | `ort_luebeck_aufruhr.jpg` | wie Nr. 793 | Hölzerner Tretradkran |
| 554 | `ort_wismar_ahnungslos.jpg` | Dreimaster aus dem 18. Jahrhundert | Einmastige Hansekogge |
| 562 | `ort_einbeck_ahnungslos.jpg` | Glasballon mit Kerze, Bierkrug ohne Krug | Holzfass mit Zapfhahn, Tonkrug, Kerzenhalter |
| 567 | `ort_goslar_aufruhr.jpg` | Bergleute tragen Stirnlampen | Offene Öllampen in der Hand |
| 595 | `ort_paderborn_ahnungslos.jpg` | Die Frau gießt den Krug aus, statt ihn zu füllen | Krug unter die Quelle halten |
| 597 | `ort_emden_ahnungslos.jpg` | Dreimaster | Einmastige Hansekogge |
| 610 | `ort_muehlhausen_ahnungslos.jpg` | Kesselhüte sind spitze Hexenhüte | Breitkrempige Eisenhüte |
| 616 | `ort_jueterbog_ahnungslos.jpg` | Gläserner Henkelkrug, Köpfe riesig gegen den Turm | Tonkrug, passende Größen |
| 622 | `ort_berlin_ahnungslos.jpg` | Zylinderhut | Kesselhut, Gugel |
| 623 | `ort_delitzsch_aufruhr.jpg` | Ochsen ziehen den Wagen in beide Richtungen | Nur ein Gespann vorn |
| 656 | `ort_wittingen_ahnungslos.jpg` | wie Nr. 610, der Schädel als Kugel fehlt | Eisenhüte, eine Kugel ist ein Schädel |
| 662 | `ort_harzburg_ahnungslos.jpg` | Die Frau schneidet mit der Schere an einem Fass | Sie schneidet ihrem Mann die Haare |
| 670 | `ort_externsteine_ahnungslos.jpg` | wie Nr. 900 | wie Nr. 900 |
| 671 | `ort_externsteine_aufruhr.jpg` | wie Nr. 900 | wie Nr. 900 |
| 698 | `ort_schneverdingen_ahnungslos_nacht.jpg` | Moderne Bienenkästen, Imker mitten in der Nacht bei der Arbeit | Strohkörbe, Imker schläft daneben |
| 699 | `ort_schneverdingen_aufruhr_nacht.jpg` | Moderne Bienenkästen | Geflochtene Strohkörbe |
| 708 | `ort_amelinghausen_ahnungslos_nacht.jpg` | Eine Laterne schwebt in der Luft | Nur die Laterne in der Hand |
| 709 | `ort_amelinghausen_aufruhr_tag.jpg` | Skelette mit Hörnern | Normale Schädel |
| 719 | `ort_fallingbostel_aufruhr_nacht.jpg` | wie Nr. 35 | wie Nr. 35, Nacht |
| 722 | `ort_hermannsburg_ahnungslos_nacht.jpg` | Petroleumlaternen aus Glas | Hornlaterne oder Kienspan |
| 726 | `ort_ebstorf_ahnungslos_tag.jpg` | Weltkarte zeigt die heutigen Kontinente | Runde Ebstorfer Karte wie in Nr. 494 |
| 740 | `ort_zeven_ahnungslos_tag.jpg` | wie Nr. 507 | Menschliche Schädel und Knochenhände |
| 746 | `ort_schwarmstedt_ahnungslos_nacht.jpg` | Laterne schwebt zwischen den Booten | Laterne am Bootsrand |
| 752 | `ort_celle_ahnungslos_tag.jpg` | Ein Wächter raucht, 1371 gab es keinen Tabak | Trinkt aus einer Flasche |
| 768 | `ort_burgdorf_ahnungslos_tag.jpg` | wie Nr. 58, der Bote fehlt | Gefaltetes Pergament, toter Bote am Weg |
| 776 | `ort_ratzeburg_ahnungslos_tag.jpg` | wie Nr. 523 | Unter der klaren Wasserfläche |
| 780 | `ort_hannover_ahnungslos_nacht.jpg` | Petroleumlaterne | Hornlaterne |
| 791 | `ort_dannenberg_aufruhr_tag.jpg` | Junge sitzt auf den Schultern des Alten, Menschen fliegen durch die Luft | Junge wird aufs Pferd gezogen, Untote hinter der Herde |
| 793 | `ort_luebeck_aufruhr_tag.jpg` | Moderner Kran mit Stahlausleger | Hölzerner Tretradkran |
| 806 | `ort_otterndorf_ahnungslos_nacht.jpg` | Deichwart läuft in einer Reihe mit den Skeletten | Er unten am Deichfuß, Skelette oben auf der Krone |
| 808 | `ort_gadebusch_ahnungslos_nacht.jpg` | Petroleumlaterne | Hornlaterne |
| 820 | `ort_pestrup_ahnungslos_tag.jpg` | Petroleumlaterne bei Tag | Ohne Laterne |
| 844 | `ort_oldenburg_ahnungslos_nacht.jpg` | Laterne schwebt neben der Magd | Laterne in der Hand |
| 854 | `ort_wismar_ahnungslos_tag.jpg` | wie Nr. 554 | Einmastige Hansekogge |
| 874 | `ort_cloppenburg_ahnungslos_tag.jpg` | Tierschädel | Menschlicher Schädel |
| 876 | `ort_harzburg_ahnungslos_tag.jpg` | Knochenkorb schwebt | Skelett trägt den Korb |
| 900 | `ort_externsteine_ahnungslos_tag.jpg` | Externsteine sehen aus wie Hinkelsteine | Wenige hohe, zerklüftete Sandsteinfelsen im Wald |
| 901 | `ort_externsteine_aufruhr_tag.jpg` | wie Nr. 900 | wie Nr. 900 |
| 919 | `ort_goettingen_ahnungslos_tag.jpg` | Skelett steckt mitten in der Mauer | Knochenhand am Mauerrand |
| 927 | `ort_paderborn_ahnungslos_nacht.jpg` | wie Nr. 595 | Krug unter die Quelle halten |
| 943 | `ort_kassel_ahnungslos_nacht.jpg` | Petroleumlaterne | Hornlaterne |
| 947 | `ort_emden_ahnungslos_tag.jpg` | Moderne Matrosenmützen | Wollkappen und Gugeln |
| 949 | `ort_mansfeld_ahnungslos_tag.jpg` | Fabrikschornsteine | Niedrige Schmelzhütten mit Rauch |
| 953 | `ort_zerbst_ahnungslos_nacht.jpg` | Straßenlaterne und Stielgläser | Holzbecher, Kerzenlaterne |
| 959 | `ort_muehlhausen_ahnungslos_tag.jpg` | wie Nr. 610 | Breitkrempige Eisenhüte |
| 960 | `ort_muehlhausen_aufruhr_tag.jpg` | wie Nr. 610 | Breitkrempige Eisenhüte |
| 961 | `ort_neuruppin_ahnungslos_nacht.jpg` | Bänke stehen im Freien statt in der Kirche | Geschlossenes Kirchenschiff |
| 969 | `ort_belzig_ahnungslos_tag.jpg` | Buchstabensalat im Stein | Nur Kerben, keine Schrift |
| 990 | `ort_merseburg_aufruhr_tag.jpg` | Domherr mit Perücke und Rock wie im 18. Jahrhundert | Tonsur und Chorgewand |
| 992 | `ort_delitzsch_aufruhr_nacht.jpg` | Ein Ochse läuft auch hinter dem Wagen | Nur ein Gespann vorn |
| 995 | `ort_naumburg_ahnungslos_nacht.jpg` | Mond und Sterne im Dom | Mondlicht durch Fenster |
| 1003 | `ort_jueterbog_ahnungslos_tag.jpg` | Köpfe riesig gegen das Tor | Passende Größen |
| 1004 | `ort_jueterbog_aufruhr_nacht.jpg` | wie Nr. 610 | Breitkrempige Eisenhüte |
| 1011 | `ort_bernau_ahnungslos_tag.jpg` | Straßenlaterne auf dem Torturm | Weglassen |
| 1013 | `ort_anklam_ahnungslos_tag.jpg` | Wandlaterne aus Glas am Turm | Weglassen |

## 4. Klein, nur bei Gelegenheit (17)

| Nr. | Datei | Problem | Soll zeigen |
|-|-|-|-|
| 57 | `ort_moelln.jpg` | Der Narr lebt, sollte ein Skelett sein | Skelettnarr oder Text anpassen |
| 547 | `ort_ploen_ahnungslos.jpg` | Hände im See winzig | Zwei, drei Hände nah am Boot |
| 710 | `ort_munster_ahnungslos_nacht.jpg` | Untote sehen aus wie Wanderer | Knochen und Lumpen deutlich |
| 720 | `ort_buxtehude_ahnungslos_tag.jpg` | Untote wie nackte Menschen | Knochen und Lumpen deutlich |
| 723 | `ort_hermannsburg_aufruhr_nacht.jpg` | Untote wie Spaziergänger, Junge mit Angel fehlt | Knochen deutlich, Junge flieht |
| 735 | `ort_unterluess_aufruhr_tag.jpg` | Tagbild wirkt wie Nacht | Heller Himmel zwischen den Bäumen |
| 790 | `ort_dannenberg_ahnungslos_tag.jpg` | Untote nur als schwarze Männchen | Näher heran, Knochen deutlich |
| 802 | `ort_delmenhorst_ahnungslos_tag.jpg` | Untote kaum erkennbar | Skelette auf der Brücke deutlich |
| 810 | `ort_stadthagen_ahnungslos_tag.jpg` | Schädel im Wald kaum zu sehen | Schädel zwischen den Stämmen |
| 811 | `ort_stadthagen_aufruhr_tag.jpg` | Verfolger kaum zu unterscheiden | Skelette zwischen den Bäumen heller |
| 816 | `ort_kloetze_ahnungslos_tag.jpg` | Untote wie nackte Menschen | Knochen und Lumpen deutlich |
| 889 | `ort_husum_aufruhr_tag.jpg` | Flüchtende und Ertrunkene verschmelzen | Lücke zwischen beiden Gruppen |
| 897 | `ort_wernigerode_aufruhr_tag.jpg` | Untote wie Passanten | Knochen und Lumpen deutlich |
| 906 | `ort_bielefeld_ahnungslos_nacht.jpg` | Untote wie Spaziergänger | Knochen und Lumpen deutlich |
| 914 | `ort_osnabrueck_aufruhr_tag.jpg` | Fast keine Skelette | Skelette aus den Bögen der Krypta |
| 963 | `ort_muenster_ahnungslos_tag.jpg` | Tote in den Arkaden kaum zu sehen | Schädel im Schatten der Bögen |
| 972 | `ort_nauen_aufruhr_nacht.jpg` | Flüchtende und Untote verschmelzen | Untote als Reihe am Horizont |
