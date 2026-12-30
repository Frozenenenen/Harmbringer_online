// Epoch 1671 (New Game+++): a layer over 1371, 1471 and 1571, applied by Era.apply() in src/core/era.js.
// Source: tools/eras/1671.js plus the texts in 1671_places.txt; run tools/build_era.py 1671.
// The time: 23 years after the Thirty Years' War, empty land, standing armies, Swedes on the coast, the dead are burnt.
window.HARMBRINGER_ERAS = window.HARMBRINGER_ERAS || {};
window.HARMBRINGER_ERAS[1671] = {
  year: 1671, name: "Dreihundert Jahre später", prefix: "e1671_",
  startResources: { corpses: 40, bones: 2600, souls: 10, knowledge: 0 },      // few people, many old bones
  threatStart: 28,
  art: { ASKANIER: "brandenburg" },
  legacy: { knowledgeMax: 20, buildingLoss: 1, artifacts: 3 },
  // On top of the growth of 1471 and 1571. The war has emptied the villages, the fortresses are full.
  growth: { VILLAGE: 0.8, WORLDLY: 1.18, CHRISTIAN: 1.05, MYTHIC: 0.95 },
  arms: { ladder: { bauer: { to: "musketier", kind: "light" }, spiessknecht: { to: "grenadier", kind: "light" }, stadtwache: { to: "grenadier", kind: "light" }, musketier: { to: "grenadier", kind: "heavy" }, ritter: { to: "kuerassier", kind: "heavy" }, hexenjaeger: { to: "kuerassier", kind: "heavy" } },
    factions: { ORDEN: { bauer: { to: "pestarzt", kind: "light" }, stadtwache: { to: "musketier", kind: "light" }, musketier: { to: "grenadier", kind: "heavy" }, pestarzt: { to: "kuerassier", kind: "heavy" } } } },
  veterans: { stats: 0.03 },
  loopGrowth: 0.2,
  // The living burn their fallen: fewer corpses in towns and churches, but some souls stay in the smoke.
  burnt: { WORLDLY: { corpses: 0.55, killsPerSoul: 12 }, CHRISTIAN: { corpses: 0.55, killsPerSoul: 12 }, VILLAGE: { corpses: 0.8, killsPerSoul: 20 } },
  swaps: [
    { from: "ritter", to: "kuerassier", share: 0.7, minSize: 16 },
    { from: "spiessknecht", to: "grenadier", share: 0.5, minSize: 16 },
    { from: "armbrust", to: "musketier", share: 1, minSize: 16 },
    { from: "buechsenschuetze", to: "musketier", share: 1, minSize: 16 },
    { from: "stadtwache", to: "musketier", share: 0.4, minSize: 32 },
    { from: "hexenjaeger", to: "pestarzt", share: 0.5, minSize: 16 },
    { from: "grabbruder", to: "pestarzt", share: 1, minSize: 16 },
    { from: "balliste", to: "feldschlange", share: 1, minSize: 16 }
  ],
  press: { nodes: ["hamburg", "leipzig", "wittenberg", "rostock", "wolfenbuettel", "berlin", "helmstedt", "stade"], threatPer: 0.1 },
  // The witch hunters have become an office: slower, stronger, with paperwork.
  hunter: { faction: "ORDEN", seat: "suepplingenburg", startDay: 20, cooldown: 18, speed: 2.4, strengthOfArmy: 0.8, growPer: 0.1, strengthMax: 1.3, evadeLoss: 0.12, mix: { grenadier: 4, kuerassier: 3, pestarzt: 2, musketier: 2 },
    title: "Die Seuchenkommission hat euch gefunden", text: "Trommeln und Kalkwagen auf dem Weg nach", news: "Der Oberst ist tot, die Kommission vertagt sich.", toast: "Die Seuchenkommission schickt ihre Leute aus. Sie haben Kalk dabei, sehr viel Kalk." },

  factions: {
    SCHWEDEN: { name: "Schweden", color: "#2a5a9a", doctrine: { name: "Drei Kronen", style: "Drill",
      text: "Seit dem Frieden gehört die halbe Küste dem König von Schweden. Seine Soldaten sind klein, laut und seit vierzig Jahren im Feld: alle +10 % Schaden und +1 Initiative, Grenadiere +15 % Lebenspunkte.",
      all: { damagePct: 0.1, ini: 1 }, units: { grenadier: { hpPct: 0.15 } }, garrison: { grenadier: 1.2 }, raid: { strength: 1.2, chance: 1.2 } } },
    CLERGY: { name: "Fürstbischöfe", color: "#d8c890", doctrine: { name: "Kanonenbischof", style: "Artillerie",
      text: "Was der Kirche nach dem Frieden blieb, verteidigt sie selbst. Der Bischof von Münster gießt seine Glocken zu Kanonen um: Feldschlangen +25 % Schaden, Prädikanten und Priester +15 % Lebenspunkte. Von Engeln spricht man nur noch in der Predigt.",
      all: { mr: 1 }, units: { feldschlange: { damagePct: 0.25 }, praedikant: { hpPct: 0.15 }, priester: { hpPct: 0.15 } }, garrison: { ophan: 0.4, cherub: 0.4, seraph: 0.5, feldschlange: 1.5 } } },
    ORDEN: { name: "Seuchenkommission", color: "#6a6a3a", doctrine: { name: "Verordnung, das Auferstehen betreffend", style: "Untotenjäger",
      text: "Aus den Hexenjägern ist eine Behörde geworden. Sie verbrennt keine Lebenden mehr, sie verbrennt Tote, gegen Quittung. Alle +2 Magieresistenz und +12 % Lebenspunkte, Wachen in Schichten, auch nachts.",
      all: { mr: 2, hpPct: 0.12, sight: 1 }, watch: { awake: 1, posts: 0.25 }, raid: { chance: 0 }, ai: "leader" } },
    HANSE: { doctrine: { name: "Der letzte Hansetag", style: "Mauern",
      text: "1669 kamen noch neun Städte nach Lübeck, um festzustellen, dass sie die Hanse sind. Hamburg, Lübeck und Bremen haben dafür die besten Wälle des Reichs: alle +15 % Lebenspunkte, Musketiere treffen 10 % härter.",
      all: { hpPct: 0.15, hear: 1 }, units: { musketier: { damagePct: 0.1 } }, garrison: { musketier: 1.2 }, raid: { chance: 0.7 } } },
    ASKANIER: { name: "Kurbrandenburg", doctrine: { name: "Stehendes Heer", style: "Masse",
      text: "Der Große Kurfürst hat gemerkt, dass man Soldaten auch im Frieden behalten kann. Garnisonen um 15 % größer, alle +8 % Schaden, und wer Hilfe ruft, bekommt sie auch.",
      all: { damagePct: 0.08 }, garrison: { musketier: 1.15, grenadier: 1.15, stadtwache: 1.15 }, raid: { strength: 1.15, chance: 1.3 } } },
    DAENEMARK: { doctrine: { name: "Neuer König", style: "Klasse",
      text: "Christian V. regiert seit einem Jahr allein und möchte das auch zeigen. Kürassiere +20 % Schaden, alle +10 % Lebenspunkte.",
      all: { hpPct: 0.1 }, units: { kuerassier: { damagePct: 0.2 } }, raid: { strength: 1.2 } } },
    GUELPHS: { doctrine: { name: "Vor Braunschweig", style: "Reiterei",
      text: "Seit Mai liegen alle Herzöge gemeinsam vor Braunschweig, es ist das erste Mal, dass sie sich einig sind. Kürassiere +1 Bewegung und +10 % Lebenspunkte, dafür stehen in den Städten weniger Leute.",
      units: { kuerassier: { move: 1, hpPct: 0.1 } }, garrison: { musketier: 0.9, stadtwache: 0.8 }, raid: { chance: 1.1 } } }
  },

  changes: {
    wilseder_berg: { desc: "Das Hügelgrab, dreihundert Jahre älter. Dreißig Jahre lang kamen Heere vorbei und nahmen alles mit, nur hier war schon jemand gewesen. Hier können alle Einheiten erhoben werden, und die Armee heilt." },
    soltau: { desc: "Soltau ist im Krieg fünfmal geplündert worden. Beim sechsten Mal haben sie die Tür offen gelassen." },
    lueneburg: { faction: "GUELPHS", desc: "Vor fünf Jahren hat der Herzog die Stadt besetzt und auf dem Kalkberg eine Festung gebaut, damit sie es nicht vergisst." },
    uelzen: { faction: "GUELPHS", desc: "Uelzen ist zweimal abgebrannt und braut wieder. Vom Bier hängt hier alles ab, auch der Pfarrer." },
    celle: { desc: "Der Herzog von Celle hat eine Französin geheiratet. Seitdem gibt es Theater, Orangen und ein sehr gutes Essen, das keiner aussprechen kann." },
    hannover: { size: 48, desc: "Der Herzog ist katholisch, die Stadt nicht. Sie grüßen einander sehr höflich." },
    braunschweig: { faction: "HANSE", special: "belagerung", garrison: { musketier: 32, stadtwache: 24, bauer: 16, feldschlange: 6, grenadier: 8 }, desc: "Vor den Wällen liegen seit Mai zwanzigtausend Mann. Es ist die Belagerung, die Braunschweig verlieren wird. Es weiß es noch nicht." },
    wolfenbuettel: { size: 48, special: "bibliothek", desc: "Herzog August ist tot, seine Bücher sind es nicht: hunderttausend Stück, die größte Bibliothek nördlich von Rom." },
    helmstedt: { type: "WORLDLY", special: "juleum", garrison: { stadtwache: 8, musketier: 8, praedikant: 4 }, desc: "Universitätsstadt. Professor Conring beweist gerade, dass das Reich nie römisch war." },
    goettingen: { desc: "Die Wälle sind geschleift, die Studenten kommen erst in sechzig Jahren. Göttingen wartet." },
    hameln: { garrison: { hexe: 6, musketier: 8 }, desc: "Die Welfen bauen Hameln zur Festung aus. Der Pfeifer fragt manchmal, ob er etwas helfen könne." },
    hamburg: { special: "kaltes_feuer", size: 64, garrison: { musketier: 48, stadtwache: 24, grenadier: 16, feldschlange: 8, kuerassier: 8 }, desc: "Zweiundzwanzig Bastionen, von einem Holländer. Kein Heer hat sich im ganzen Krieg davorgewagt. Drinnen kocht ein Soldat Urin und sucht Gold." },
    luebeck: { special: "letzter_hansetag", desc: "Vor zwei Jahren war hier der letzte Hansetag. Neun Städte kamen, sechs wollten nur wissen, was es zu essen gibt." },
    bremen: { desc: "Kaiserliche freie Reichsstadt, umgeben von Schweden. Bremen findet: umgekehrt." },
    stade: { faction: "SCHWEDEN", size: 32, garrison: { grenadier: 12, musketier: 16, stadtwache: 8, feldschlange: 2 }, desc: "Hauptstadt der schwedischen Herzogtümer. Der Zeughausverwalter spricht Finnisch, das macht es schwierig." },
    verden: { type: "WORLDLY", faction: "SCHWEDEN", garrison: { musketier: 8, grenadier: 8, stadtwache: 4 }, desc: "Kein Bischof mehr, seit 1648. Im Dom steht schwedisches Heu." },
    buxtehude: { faction: "SCHWEDEN", desc: "Die Schweden haben die Wälle geschleift. Die Buxtehuder sagen, das sei ihnen gar nicht aufgefallen." },
    zeven: { faction: "SCHWEDEN" }, tostedt: { faction: "SCHWEDEN" },
    wismar: { faction: "SCHWEDEN", special: "tribunal", size: 48, garrison: { grenadier: 20, musketier: 20, kuerassier: 6, feldschlange: 6 }, desc: "Achtzehn Bastionen und das höchste Gericht Schwedens auf deutschem Boden. Beides gilt als uneinnehmbar." },
    stralsund: { faction: "SCHWEDEN", special: "himmelsketten", desc: "Wallenstein schwor, die Stadt zu nehmen, und hinge sie mit Ketten am Himmel. Sie hängt noch." },
    greifswald: { faction: "SCHWEDEN" }, wolgast: { faction: "SCHWEDEN" }, anklam: { faction: "SCHWEDEN" }, demmin: { faction: "SCHWEDEN" }, barth: { faction: "SCHWEDEN" }, bergen_ruegen: { faction: "SCHWEDEN" },
    pasewalk: { faction: "SCHWEDEN", desc: "1630 ist hier in einer Septembernacht alles gestorben. Pasewalk hat wieder achtzig Einwohner und spricht nicht darüber." },
    oldenburg: { faction: "DAENEMARK", desc: "Der letzte Graf ist seit vier Jahren tot und hat alles dem Dänenkönig vermacht, samt den Pferden." },
    delmenhorst: { faction: "DAENEMARK" }, wildeshausen: { faction: "SCHWEDEN" },
    altona: { type: "WORLDLY", faction: "DAENEMARK", size: 32, garrison: { musketier: 12, stadtwache: 8, bauer: 12 }, desc: "Seit sieben Jahren Stadt, mit Freihafen und Toleranz für alle. Hamburg nimmt das persönlich." },
    kiel: { faction: "DAENEMARK", special: "uni_kiel", desc: "Die neue Universität sitzt im alten Kloster. Sie hat hundertvierzig Studenten und eine Leiche." },
    rendsburg: { size: 48, garrison: { grenadier: 12, musketier: 20, feldschlange: 4, kuerassier: 6 }, desc: "Festung des Königs. Die Eider fließt jetzt, wohin der Baumeister sie haben wollte." },
    heide: { garrison: { bauer: 24, musketier: 12 }, desc: "In Heide weiß man immer noch genau, wer 1559 im Recht war." },
    magdeburg: { type: "WORLDLY", faction: "ASKANIER", special: "halbkugeln", garrison: { musketier: 20, grenadier: 16, stadtwache: 8, feldschlange: 6 }, desc: "Am 10. Mai vor vierzig Jahren starben hier zwanzigtausend Menschen an einem Vormittag. Es wohnen wieder fünftausend da und ein Bürgermeister, der mit dem Nichts experimentiert." },
    halberstadt: { type: "WORLDLY", faction: "ASKANIER", desc: "Brandenburgisch seit dem Frieden. Im Dom beten beide Bekenntnisse, nach Stundenplan." },
    minden: { type: "WORLDLY", faction: "ASKANIER", garrison: { musketier: 12, grenadier: 8, stadtwache: 8, feldschlange: 2 }, desc: "Aus dem Bistum ist eine Festung geworden. Der Bischof hätte beides gern gehabt." },
    halle: { type: "WORLDLY", faction: "WETTINER", desc: "Hier hält ein sächsischer Prinz Hof, bis er stirbt. Dann bekommt es Brandenburg. Es steht im Vertrag, und alle fragen nach seiner Gesundheit." },
    berlin: { size: 64, garrison: { musketier: 32, grenadier: 16, kuerassier: 12, stadtwache: 16, feldschlange: 4 }, desc: "Berlin wird Festung. Sechstausend Einwohner, dreizehn Bastionen, und vor dem Schloss eine Allee aus sehr kleinen Linden." },
    potsdam: { size: 32, desc: "Der Kurfürst lässt sich ein Lustschloss bauen. Bisher ist es vor allem Sumpf." },
    spandau: { desc: "Die Zitadelle ist fertig. Es hat nur hundert Jahre gedauert." },
    brandenburg: { desc: "Die Stadt, die dem ganzen Land den Namen gab, hat ihn seitdem nicht zurückbekommen." },
    leipzig: { desc: "Zwei Schlachten vor der Tür, fünfmal belagert, und zur Messe trotzdem ausgebucht." },
    dresden: { size: 48, garrison: { grenadier: 16, musketier: 20, kuerassier: 12, feldschlange: 4 }, desc: "Der Kurfürst liebt die Oper, die Jagd und Festungen. In dieser Reihenfolge wird das Geld ausgegeben." },
    wittenberg: { garrison: { praedikant: 8, musketier: 16, stadtwache: 8, grenadier: 4 }, desc: "Festung und Universität. Die Theologen schießen weiter." },
    schwerin: { desc: "Der Herzog wohnt lieber in Paris. Das Schloss ist gepflegt und beleidigt." },
    guestrow: { desc: "Vierzig Jahre nach Wallenstein ist im Schloss von Güstrow noch immer das Geschirr knapp." },
    osnabrueck: { special: "friedenssaal", desc: "Im Rathaus wurde 1648 Frieden geschlossen, nach fünf Jahren Verhandlung, davon eines über die Sitzordnung." },
    muenster: { special: "kanonenbischof", garrison: { grenadier: 16, musketier: 16, kuerassier: 8, feldschlange: 10, priester: 4 }, desc: "Fürstbischof von Galen hat erst die eigene Stadt beschossen und übt jetzt für die Niederlande." },
    paderborn: { garrison: { priester: 6, musketier: 12, grenadier: 4 }, desc: "Dem Dom hat ein tollkühner Herzog die silbernen Apostel gestohlen und Münzen daraus geprägt: Gottes Freund, der Pfaffen Feind." },
    emden: { desc: "Emden hält sich eine holländische Garnison, damit der eigene Graf nicht hereinkommt." },
    kassel: { desc: "Landgräfin Hedwig Sophie regiert allein und besser als alle vor ihr. Es wird ihr nicht verziehen." },
    rinteln: { type: "WORLDLY", special: "rinteln_akten", garrison: { stadtwache: 8, musketier: 8, praedikant: 2 }, desc: "Die Universität Rinteln schreibt Gutachten für Hexenprozesse, vierhundert bis jetzt. Es ist ihr wichtigstes Fach." },
    quedlinburg: { desc: "Die Äbtissin ist jetzt eine gebildete Frau und schreibt Briefe über Sternkunde. Die Pfähle hat sie wegräumen lassen." },
    goslar: { desc: "Goslar war einmal Kaiserstadt. Jetzt hat es vor allem Dächer." },
    clausthal: { desc: "Im Harz sprengt man jetzt mit Pulver. Unten hat sich jemand beschwert." },
    iberg: { garrisonAdd: { schwarzer_hund: 4 }, desc: "Die Zwerge sind tiefer gezogen. Von oben kommen seit einiger Zeit Explosionen." },
    teufelsmoor: { desc: "Die Regierung in Stade will das Moor besiedeln. Man hat drei Familien hingeschickt. Eine hat geschrieben." },
    rungholt: { desc: "Seit dreihundertneun Jahren im Watt. Seit der Flut von 1634 hat es Nachbarn." },
    vineta: { desc: "Der schwedische Landmesser hat Vineta in seine Karte eingetragen und ist dann nicht wiedergekommen." },
    kyffhaeuser: { desc: "Im ganzen langen Krieg ist der Kaiser nicht aufgewacht. Man hat es ihm übel genommen." },
    suepplingenburg: { name: "Süpplingenburg, Seuchenkommission", garrison: { kommandant: 1, grenadier: 16, kuerassier: 12, pestarzt: 12, musketier: 16, feldschlange: 4 }, special: "kommission", desc: "Drei Schreiber, ein Oberst und ein Berg gebrannter Kalk. Fällt das Haus, kommt niemand mehr mit Formularen." },
    grabwacht: { garrison: { pestarzt: 4, musketier: 4 }, desc: "Sie haben aus der Kapelle ein Schilderhaus gemacht. Der Posten hat Anweisung, Bewegungen im Hügel zu melden, schriftlich." },
    brandstaette: { garrison: { hexe: 4, irrlicht: 6 }, type: "MYTHIC", faction: "WITCHES", desc: "Auf der Lichtung im Elm wachsen elf Birken. Jemand legt Brot hin." },
    hexentanzplatz: { garrisonAdd: { hexe: 4 }, desc: "Ein Leipziger Magister hat ein Buch über den Blocksberg geschrieben, mit Karte. Seitdem kommen Besucher." },
    brocken: { garrisonAdd: { grenadier: 12, kuerassier: 8, pestarzt: 4 }, desc: "Auf dem Gipfel steht jetzt ein Wachtposten der Kommission. Daneben tanzen sie trotzdem." }
  },
  nodes: [
    { id: "luetzen", name: "Schlachtfeld von Lützen", q: 1412, r: 1439, type: "MYTHIC", faction: "HEATHSPIRITS", size: 32, garrison: { schwarzer_hund: 12, irrlicht: 12, ertrunkener: 12 }, special: "luetzen",
      desc: "November 1632, Nebel. Hier fiel der König von Schweden. Sein Pferd kam allein zurück.", lat: 51.256, lon: 12.142 },
    { id: "breitenfeld", name: "Schlachtfeld von Breitenfeld", q: 1462, r: 1380, type: "MYTHIC", faction: "HEATHSPIRITS", size: 16, garrison: { schwarzer_hund: 8, irrlicht: 10 }, special: "breitenfeld",
      desc: "Zwei Schlachten in elf Jahren auf demselben Acker. Der Bauer pflügt seitdem mit einem Sieb.", lat: 51.40, lon: 12.33 },
    { id: "wittstock_feld", name: "Massengrab am Scharfenberg", q: 1461, r: 703, type: "MYTHIC", faction: "HEATHSPIRITS", size: 16, garrison: { schwarzer_hund: 8, irrlicht: 8 }, special: "wittstock_feld",
      desc: "1636 legte man hier hundertfünfundzwanzig Mann in Reihen ins Grab, Schotten, Finnen, Deutsche, nach Größe sortiert.", lat: 53.135, lon: 12.46 },
    { id: "lutter", name: "Schlachtfeld von Lutter am Barenberge", q: 877, r: 1165, type: "MYTHIC", faction: "HEATHSPIRITS", size: 16, garrison: { schwarzer_hund: 8, ertrunkener: 8 }, special: "lutter",
      desc: "1626 verlor der Dänenkönig hier sein Heer, seine Kanonen und die Lust.", lat: 51.992, lon: 10.268 },
    { id: "dessauer_bruecke", name: "Schanzen an der Dessauer Brücke", q: 1426, r: 1200, type: "MYTHIC", faction: "WATTENMEER", size: 16, garrison: { ertrunkener: 16, wassermann: 4 }, special: "dessauer_bruecke",
      desc: "Mansfeld rannte dreimal gegen Wallensteins Schanze an. Die Elbe zählte mit.", lat: 51.865, lon: 12.235 },
    { id: "magdeburger_elbe", name: "Elbufer unterhalb von Magdeburg", q: 1272, r: 1085, type: "MYTHIC", faction: "WATTENMEER", size: 32, garrison: { ertrunkener: 28, wattjungfrau: 4, rusalka: 4 }, special: "magdeburger_elbe",
      desc: "Man brauchte vierzehn Tage, um die Toten von Magdeburg in den Fluss zu werfen. Sie sind nicht weit gekommen.", lat: 52.175, lon: 11.70 },
    { id: "alt_nordstrand", name: "Alt-Nordstrand", q: 485, r: 198, type: "MYTHIC", faction: "WATTENMEER", size: 32, garrison: { ertrunkener: 24, wattjungfrau: 6, klabautermann: 4 }, special: "alt_nordstrand",
      desc: "Die zweite große Mannstränke, Oktober 1634: eine Insel, sechstausend Menschen, eine Nacht.", lat: 54.48, lon: 8.85 },
    { id: "glueckstadt", name: "Glückstadt", q: 638, r: 467, type: "WORLDLY", faction: "DAENEMARK", size: 32, garrison: { musketier: 20, grenadier: 12, stadtwache: 8, feldschlange: 4 }, special: "glueckstadt",
      desc: "Der Dänenkönig baute eine Stadt, die Hamburg ruinieren sollte. Sie ist sehr ordentlich und meistens leer.", lat: 53.79, lon: 9.425 },
    { id: "zollenspieker", name: "Quarantäne am Zollenspieker", q: 842, r: 618, type: "CHRISTIAN", faction: "ORDEN", size: 16, garrison: { pestarzt: 6, musketier: 8, stadtwache: 4 }, special: "zollenspieker",
      desc: "Wer über die Elbe will, sitzt hier vierzig Tage. Danach ist er gesund oder verbrannt.", lat: 53.398, lon: 10.18 },
    { id: "kalkgruben", name: "Kalkgruben im Elm", q: 1038, r: 1057, type: "CHRISTIAN", faction: "ORDEN", size: 16, garrison: { pestarzt: 8, grenadier: 6, bauer: 8 }, special: "kalkgruben",
      desc: "Hierher bringt die Kommission die Toten aus drei Herzogtümern. Tag und Nacht brennen vier Öfen.", lat: 52.262, lon: 10.86 }
  ],
  specials: {
    luetzen: { name: "Der Koller des Königs", artifact: "gustav_koller" },
    breitenfeld: { name: "Zweimal gepflügt", income: { bones: 180 }, text: "Neunzehntausend beim ersten Mal, zehntausend beim zweiten: +180 Knochen pro Tag. Öffnet den Tross." },
    wittstock_feld: { name: "Hundertfünfundzwanzig in Reihen", income: { bones: 60 }, buff: { fodderDamagePct: 0.1 }, text: "Sie liegen noch in Formation: +60 Knochen pro Tag, billige Untote +10 % Schaden." },
    lutter: { name: "Die Kanonen des Dänenkönigs", buff: { gunDamagePct: 0.15 }, text: "Zweiundzwanzig Rohre im Schlamm: untote Feuerwaffen +15 % Schaden." },
    dessauer_bruecke: { name: "Mansfelds Regimenter", income: { corpses: 2, bones: 60 }, text: "Sie warten noch auf ihren Sold: +2 Leichen, +60 Knochen pro Tag." },
    magdeburger_elbe: { name: "Die Hochzeit von Magdeburg", income: { corpses: 3, souls: 1 }, text: "So nannten es die Sieger. +3 Leichen und +1 Seele pro Tag." },
    alt_nordstrand: { name: "Die zweite Mannstränke", income: { corpses: 2, souls: 1 }, text: "Sechstausend, und keiner verbrannt: +2 Leichen und +1 Seele pro Tag." },
    glueckstadt: { name: "Dat schall glücken", buff: { damageTakenPct: -0.04 }, income: { bones: 60 }, text: "Geht es gut, so heißt es Glückstadt, sagte der König: Untote erleiden 4 % weniger Schaden, +60 Knochen pro Tag." },
    zollenspieker: { name: "Vierzig Tage", buff: { threatPct: -0.15 }, text: "Wer die Fähre hat, hat die Nachrichten: Bedrohung steigt 15 % langsamer." },
    kalkgruben: { name: "Vier Öfen", income: { souls: 2 }, text: "Aus ist keiner von ihnen. +2 Seelen pro Tag." },
    belagerung: { name: "Die Gräben der Herzöge", income: { corpses: 2 }, buff: { eliteDamagePct: 0.05 }, text: "Zwanzigtausend Mann vor dem Tor, und jeden Tag bleiben ein paar liegen: +2 Leichen pro Tag, Krieger und Maschinen +5 % Schaden." },
    bibliothek: { name: "Bibliothek des Herzogs August", buff: { knowledgePerVictory: 1 }, text: "Mit einem Rad, das sechs Folianten zugleich aufgeschlagen hält: +1 Wissen pro Sieg." },
    juleum: { name: "Juleum", buff: { undeadIni: 1 }, text: "Professor Conring hat Harveys Blutkreislauf bestätigt. Es geht auch ohne: Untote +1 Initiative." },
    uni_kiel: { name: "Die Leiche von Kiel", buff: { healPct: 0.15 }, text: "Hundertvierzig Studenten an einer Leiche, das erweitert den Blick: nach einem Sieg +15 % mehr Heilung." },
    kaltes_feuer: { name: "Kaltes Feuer", artifact: "phosphor" },
    letzter_hansetag: { name: "Protokoll des letzten Hansetags", buff: { travelPct: 0.15 }, income: { bones: 90 }, text: "Alle Handelswege, sauber aufgeschrieben, zum Abheften: Reisen 15 % schneller, +90 Knochen pro Tag." },
    tribunal: { name: "Königliches Tribunal", buff: { commandLimit: 40 }, text: "Höchste Instanz für alles Schwedische südlich der Ostsee. Der Lich legt Berufung ein: +40 Kommando." },
    himmelsketten: { name: "Ketten am Himmel", artifact: "himmelskette" },
    halbkugeln: { name: "Guerickes Halbkugeln", artifact: "halbkugeln" },
    friedenssaal: { name: "Der Friedenssaal", artifact: "friedensfeder" },
    kanonenbischof: { name: "Die Glockengießerei des Bischofs", buff: { gunDamagePct: 0.1, dreadPct: 0.05 }, text: "Oben Glocken hinein, unten Kanonen heraus: untote Feuerwaffen +10 % Schaden; in den ersten drei Runden richten die Lebenden 5 % weniger Schaden an." },
    rinteln_akten: { name: "Vierhundert Gutachten", buff: { soulsPerVictory: 1 }, text: "Alle mit demselben Ergebnis: +1 Seele pro Sieg." },
    kommission: { name: "Registratur der Kommission", artifact: "totenregister" }
  },
  artifacts: {
    gustav_koller: { name: "Koller des Königs", effect: { leaderGuard: 0.15, lichHp: 20 }, text: "Elchleder, fünf Löcher, sehr gefasst getragen. Anführer erleiden 15 % weniger Schaden, Lich +20 Lebenspunkte." },
    phosphor: { name: "Kaltes Feuer", effect: { lichDamage: 5, abilityPct: 0.1 }, text: "Aus fünfzig Eimern, über deren Inhalt man nicht spricht. Es leuchtet ohne Wärme, wie er: Lich +5 Schaden, Fähigkeiten +10 % Wirkung." },
    himmelskette: { name: "Kette vom Himmel", effect: { damageTakenPct: -0.06 }, text: "Ein Glied, daumendick. Niemand weiß, wo das obere Ende ist: Untote erleiden 6 % weniger Schaden." },
    halbkugeln: { name: "Magdeburger Halbkugeln", effect: { eliteHpPct: 0.12, eliteDamagePct: 0.05 }, text: "Sechzehn Pferde konnten sie nicht trennen. Dazwischen ist nichts, das kennt er: Krieger und Maschinen +12 % Lebenspunkte, +5 % Schaden." },
    friedensfeder: { name: "Feder von Osnabrück", effect: { threatPct: -0.2 }, text: "Mit ihr wurde der Frieden unterschrieben. Sie schreibt noch: Bedrohung steigt 20 % langsamer." },
    totenregister: { name: "Das Register", effect: { commandLimit: 60, soulsPerVictory: 1 }, text: "Alle Verstorbenen seit 1640, mit Adresse. Er hätte es nicht besser machen können: +60 Kommando, +1 Seele pro Sieg." }
  },
  ancestors: {},
  recruitAt: { WORLDLY: ["marodeur"], MYTHIC: ["marodeur"] },
  pantheonMembers: { wattenmeer: ["alt_nordstrand"] },
  song: { heirs: {
    teufelsmoor: { name: "Gesche", line: "Drei Winter bin ich allein hier. Die Regierung hat gesagt, es kommen Nachbarn. Bist du das?" },
    arendsee: { name: "Trine", line: "Meine Großmutter hat dich noch gesehen. Sie sagte, du seist pünktlich." },
    hameln: { name: "Lucia", line: "Rinteln hat mich begutachtet. Vierzehn Seiten. Ich komme darin kaum vor." },
    teufelsmauer: { name: "Maria", line: "Mein Mann ist mit den Schweden weg und mein Sohn mit den Kaiserlichen. Einer von beiden müsste bei dir sein." },
    hexentanzplatz: { name: "Sibylle", line: "Gestern wollte einer eine Führung. Sag wenigstens du nichts über die Aussicht." },
    schierke: { name: "Elsabein", line: "Wir singen es noch, aber keine weiß mehr alle Strophen. Weißt du sie?" }
  } },

  buildingStages: {
    ossuary: [{ cost: { corpses: 60, bones: 6000, souls: 18 }, days: 6, income: { bones: 220, corpses: 2 }, text: "Dreißig Jahre Krieg, endlich aufgeräumt: +220 Knochen und +2 Leichen pro Tag." }]
  },
  buildings: {
    sapTunnel: { name: "Minengang", start: 0, requiresAny: ["clausthal", "goslar", "braunschweig", "magdeburg", "lutter"], requiresBuilding: { arsenal: 1 }, levels: [
      { cost: { corpses: 40, bones: 2100, souls: 6 }, days: 3, produces: ["mineur"], text: "Wer unter einer Mauer verschüttet wurde, kennt sie von der richtigen Seite." },
      { cost: { corpses: 50, bones: 3300, souls: 10 }, days: 4, income: { bones: 120 }, text: "Beim Graben findet sich immer etwas: +120 Knochen pro Tag." },
      { cost: { corpses: 80, bones: 5100, souls: 18 }, days: 6, command: 60, fx: { eliteDamagePct: 0.08 }, text: "Bis unter das Schlafzimmer des Kommandanten: Krieger und Maschinen +8 % Schaden, +60 Kommando." } ] },
    baggageTrain: { name: "Tross der Toten", start: 0, requiresAny: ["breitenfeld", "luetzen", "wittstock_feld", "lutter"], levels: [
      { cost: { corpses: 25, bones: 1800, souls: 3 }, days: 3, produces: ["marodeur"], text: "Kein Heer ohne Tross. Dieser hier hat dreißig Jahre im Graben gewartet." },
      { cost: { corpses: 40, bones: 2700, souls: 6 }, days: 4, fx: { lootBonesPct: 0.2, lootCorpsesPct: 0.1 }, text: "Sie lassen nichts liegen: +20 % Knochen und +10 % Leichen aus Kämpfen." },
      { cost: { corpses: 70, bones: 4500, souls: 14 }, days: 5, fx: { travelPct: 0.15 }, text: "Wagen, Kessel, ein Huhn: Reisen 15 % schneller." } ] }
  },
  unitGroups: { flesh: ["mineur", "marodeur"], sappers: ["mineur"], marauders: ["marodeur"] },
  groupNames: { sappers: "Mineure", marauders: "Marodeure" },
  researchSlots: {
    mt1: "Was trägt der Mineur?", mt2: "Wie tief wird gegraben?",
    tr1: "Was darf der Marodeur behalten?", tr2: "Wer zieht mit dem Tross?",
    os3: "Was tun, wenn sie ihre Toten verbrennen?",
    hall5: "Was bleibt von dreißig Jahren Krieg?"
  },
  upgrades: [
    { id: "doubleKeg", slot: "mt1", building: "sapTunnel", level: 1, name: "Das größere Fass", group: "sappers", damagePct: 0.3, cost: { bones: 2400, souls: 6 }, noise: 1, price: "Man hört ihn rollen, Lautstärke +1.", text: "Mineure +30 % Schaden." },
    { id: "leadApron", slot: "mt1", building: "sapTunnel", level: 1, name: "Bleischürze", group: "sappers", hpPct: 0.3, cost: { bones: 2700, souls: 4 }, text: "Mineure +30 % Lebenspunkte." },
    { id: "deepGallery", slot: "mt2", building: "sapTunnel", level: 2, name: "Unter dem Wasser durch", group: "all", fx: { damageTakenPct: -0.05 }, cost: { corpses: 40, bones: 3600, souls: 10 }, text: "Alles, was man über Schanzen weiß, weiß man von unten: Untote erleiden 5 % weniger Schaden." },
    { id: "listeningPost", slot: "mt2", building: "sapTunnel", level: 2, name: "Horchgang", group: "all", fx: { surprisePct: 0.3, noise: -1 }, cost: { corpses: 40, bones: 3000, souls: 10 }, text: "Eine Trommel mit Erbsen verrät jeden Schritt: Überraschungsschläge +30 %, Lautstärke −1." },
    { id: "fullPurse", slot: "tr1", building: "baggageTrain", level: 1, name: "Alles", group: "marauders", damagePct: 0.2, ini: 1, cost: { corpses: 30, bones: 1500 }, text: "Marodeure +20 % Schaden, +1 Initiative." },
    { id: "halfPurse", slot: "tr1", building: "baggageTrain", level: 1, name: "Die Hälfte", group: "marauders", hpPct: 0.1, fx: { lootBonesPct: 0.25 }, cost: { corpses: 30, bones: 1200 }, text: "Marodeure +10 % Lebenspunkte, +25 % Knochen aus Kämpfen." },
    { id: "motherCourage", slot: "tr2", building: "baggageTrain", level: 2, name: "Eine Marketenderin", group: "all", fx: { healPct: 0.2 }, cost: { corpses: 40, souls: 8 }, text: "Sie hat drei Kinder verloren und den Wagen behalten. Nach einem Sieg +20 % mehr Heilung." },
    { id: "deadDrummerBoy", slot: "tr2", building: "baggageTrain", level: 2, name: "Ein Trommlerjunge", group: "all", fx: { undeadIni: 1, fodderDamagePct: 0.08 }, cost: { corpses: 40, souls: 8 }, noise: 1, price: "Er hört nicht auf, Lautstärke +1.", text: "Alle Untoten +1 Initiative, billige Untote +8 % Schaden." },
    { id: "pullFromPit", slot: "os3", building: "ossuary", level: 3, name: "Aus dem Ofen ziehen", group: "all", fx: { lootCorpsesPct: 0.45 }, scent: 1, price: "Es riecht angebrannt, Geruch +1.", cost: { corpses: 50, souls: 10 }, text: "+45 % Leichen aus Kämpfen." },
    { id: "sweepAshes", slot: "os3", building: "ossuary", level: 3, name: "Die Asche fegen", group: "all", fx: { soulsPerVictory: 3 }, cost: { bones: 3600, souls: 6 }, text: "+3 Seelen pro Sieg." },
    { id: "oldSoldiers", slot: "hall5", building: "deadHall", level: 3, name: "Alte Soldaten", group: "all", fx: { eliteHpPct: 0.1, eliteDamagePct: 0.1 }, cost: { corpses: 90, souls: 16 }, text: "Sie haben auf allen Seiten gedient: Krieger und Maschinen +10 % Lebenspunkte und Schaden." },
    { id: "emptyLand", slot: "hall5", building: "deadHall", level: 3, name: "Leeres Land", group: "all", fx: { travelPct: 0.1, scentPct: -0.25, threatPct: -0.1 }, cost: { corpses: 75, souls: 16 }, text: "Niemand mehr da, der etwas melden könnte: Reisen 10 % schneller, Geruch ein Viertel geringer, Bedrohung steigt 10 % langsamer." }
  ],
  skills: {
    krieg: { name: "Dreißig Jahre", icon: "⚔", text: "Der Krieg ernährt den Krieg.", steps: [
      { id: "kr1", name: "Kontribution", text: "+20 % Knochen aus Kämpfen, +1 Seele pro Sieg.", fx: { lootBonesPct: 0.2, soulsPerVictory: 1 } },
      { id: "kr2", name: "Schwedentrunk", text: "Untote Feuerwaffen +10 % Schaden, Krieger und Maschinen +8 % Schaden.", fx: { gunDamagePct: 0.1, eliteDamagePct: 0.08 } },
      { id: "kr3", name: "Verbrannte Erde", text: "In den ersten drei Runden richten die Lebenden 12 % weniger Schaden an.", fx: { dreadPct: 0.12 } },
      { id: "kr4", name: "Kein Ende", text: "Alle Untoten +10 % Lebenspunkte und +10 % Schaden.", fx: { undeadHpPct: 0.1, undeadDamagePct: 0.1 } } ] },
    leere: { name: "Das Nichts", icon: "◯", text: "Guericke hat bewiesen, dass es das gibt. Der Lich wohnt dort.", steps: [
      { id: "le1", name: "Ohne Luft", text: "Lautstärke −1, Geruch ein Viertel geringer.", fx: { noise: -1, scentPct: -0.25 } },
      { id: "le2", name: "Sechzehn Pferde", text: "Lich +25 Lebenspunkte, +4 Schaden.", fx: { lichHp: 25, lichDamage: 4 } },
      { id: "le3", name: "Kein Schall", text: "Überraschungsschläge +30 %.", fx: { surprisePct: 0.3 } },
      { id: "le4", name: "Dazwischen ist nichts", text: "Alle Untoten erleiden 10 % weniger Schaden.", fx: { damageTakenPct: -0.1 } } ] }
  },
  skillSteps: {},

  introText: `<p>Mai 1671. Der große Krieg ist seit dreiundzwanzig Jahren vorbei, und in manchen Dörfern merkt man es, weil niemand mehr da ist. An der Küste sitzen die Schweden. Die Toten werden jetzt verbrannt, das ist eine Verordnung.</p>
    <p>Auf dem Brocken wärmt sich ein Posten an einem kleinen Feuer. Es ist gegen die Vorschrift. Unter dem Wilseder Berg öffnet ein Toter die Augen.</p>`,
  introNamed: "Er war tot, zum dritten Mal wirklich. Aber die Kommission führte ein Register, sehr gründlich, und ein junger Schreiber las es zur Kontrolle laut vor. Unter H stand nur ein Name.",
  story: {
    intro: { on: "start", title: "Dreihundert Jahre später", slides: [
      { img: "e1671_intro_krieg.jpg", title: "Der lange Krieg", text: "Erst ging es um Gott, dann um Schweden, dann um den Sold. Als sie nach dreißig Jahren aufhörten, fragte in der Heide keiner, wer gewonnen habe. Es war keiner da." },
      { img: "e1671_intro_verordnung.jpg", title: "Die Verordnung", text: "Danach ordnete man die Welt. Auch die Toten bekamen eine Vorschrift: zu verbrennen, binnen eines Tages, in Gegenwart eines Arztes, gegen Quittung." },
      { img: "e1671_intro_posten.jpg", title: "Der Posten", text: "Auf dem Brocken stand ein Musketier Wache und fror. Er hatte drei Scheite, einen Feuerstein und einen Oberst, der weit weg war." },
      { img: "e1671_intro_erwachen.jpg", title: "Das Erwachen", text: "Der Lich setzte sich auf. Er horchte auf Glocken, auf Lieder, auf Schreie. Er hörte jemanden schreiben." } ] },
    firstConquest: { on: "firstConquest", title: "Das leere Dorf", slides: [
      { img: "e1671_leeres_dorf.jpg", title: "Das leere Dorf", text: "Zwölf Höfe, zwei bewohnt. Die Lebenden kamen heraus und zählten seine Leute. Dann fragte die Älteste, ob ein paar davon bleiben könnten, für die Ernte." } ] },
    clergy: { on: "battle", type: "CHRISTIAN", title: "Nach dem Stundenplan", slides: [
      { img: "e1671_kirche.jpg", title: "Nach dem Stundenplan", text: "Von acht bis zehn war die Kirche lutherisch, von zehn bis zwölf katholisch. Er kam um zehn. Beide Pfarrer standen in der Tür und zeigten aufeinander." } ] },
    walls: { on: "battle", type: "WORLDLY", minSize: 32, title: "Bastionen", slides: [
      { img: "e1671_bastion.jpg", title: "Bastionen", text: "Früher waren Mauern hoch, und man stand davor. Diese waren niedrig, schräg und sahen einen von drei Seiten an. Dreihundert Jahre, dachte der Lich, haben sie an nichts anderem gearbeitet." } ] },
    alliance: { on: "alliance", title: "Der Kongress", slides: [
      { img: "e1671_kongress.jpg", title: "Der Kongress", text: "Sie brauchten elf Tage für die Frage, wer zuerst durch die Tür geht. Am zwölften brach jemand eine zweite in die Wand. Danach ging es schnell." } ] },
    hunter: { on: "hunter", title: "Der Oberst", slides: [
      { img: "e1671_oberst.jpg", title: "Der Oberst", text: "Er hat unter vier Fahnen gedient und auf jeder Seite einmal gewonnen. Ihn schreckt nichts, was tot ist. Er macht sich eher Sorgen um das, was die Lebenden hinterher in die Akten schreiben." } ] },
    pestarzt: { on: "battle", at: "zollenspieker", title: "Der Arzt", slides: [
      { img: "e1671_pestarzt.jpg", title: "Der Arzt", text: "Er hatte einen Schnabel voller Lavendel und fragte den Lich nach Fieber, Husten und Auswurf. Dann notierte er: seit längerem verstorben, sonst ohne Befund." } ] },
    rungholt: { on: "battle", at: "rungholt", title: "Rungholt", slides: [{ img: "e1671_rungholt.jpg", title: "Rungholt", text: "Seit der Flut von 1634 wohnen die von Nordstrand nebenan. Die Rungholter grüßen, finden sie aber neureich." }] },
    luetzen: { on: "battle", at: "luetzen", title: "Der Stein", slides: [{ img: "e1671_luetzen.jpg", title: "Der Stein", text: "Dreizehn Bauern hatten einen Findling hergewälzt, wo der König lag. Im Nebel stand einer daneben, groß, blond, kurzsichtig, und fragte, wo sein Heer sei. Alle sagten: hier." }] },
    magdeburg: { on: "battle", at: "magdeburg", title: "Die Halbkugeln", slides: [{ img: "e1671_halbkugeln.jpg", title: "Die Halbkugeln", text: "Der Bürgermeister hielt ihm zwei Schalen aus Kupfer hin. „Es ist nichts darin“, sagte er stolz. Der Lich nahm sie auseinander, mit zwei Fingern. Guericke sah lange auf seine Hände. „Das ist nicht möglich“, sagte er. „Nein“, sagte der Lich." }] },
    brocken: { on: "battle", at: "brocken", title: "Der Brocken", slides: [
      { img: "e1671_brocken.jpg", title: "Der Brocken", text: "Die Grenadiere standen rechts vom Feuer, die Hexen links, dazwischen ein Schild: Tanzen verboten. Als er über den Rand kam, rückten sie zusammen. Das Schild fiel um. Niemand hob es auf." } ] },
    erinnerung_1: { on: "memory", conquests: 6, title: "Der Friede", slides: [
      { img: "e1671_friede.jpg", title: "Der Friede", text: "Auch er hatte einmal Frieden geschlossen, mit dem Stamm hinter der Luhe, auf einer Rinderhaut. Es gab Met, und man tauschte die Töchter. Er hielt drei Jahre. Damals, sagte der Lich, galt das als lang." } ] },
    erinnerung_2: { on: "memory", conquests: 18, title: "Simplicius", slides: [
      { img: "e1671_simplicius.jpg", title: "Simplicius", text: "In einem Tornister fand sich ein Buch über einen Jungen, der nicht wusste, was Menschen sind, und dem dann der Krieg begegnet. Er ließ es sich vorlesen. An den lustigen Stellen lachten nur die Marodeure." } ] },
    erinnerung_3: { on: "memory", conquests: 35, title: "Das Register", slides: [
      { img: "e1671_register.jpg", title: "Das Register", text: "Er suchte unter H und fand sich. Dahinter stand: Todesdatum unbekannt, Todesursache unbekannt, Angehörige keine. Beim letzten Wort hielt er lange den Finger. Dann nahm er die Feder und schrieb etwas hin, sehr klein." } ] },
    finale: { on: "finale", title: "Der Gipfel", slides: [
      { img: "e1671_gipfel.jpg", title: "Der Gipfel", text: "Es war sehr still. Die Königin hatte zuletzt nicht mehr gesungen, ihr waren die Strophen ausgegangen. Der Lich stand eine Weile da. Dann summte er, falsch und mit vielen Pausen, das, was fehlte." } ] },
    finale_schlaf: { on: "ending", at: "silence", title: "Der Bericht", slides: [
      { img: "e1671_bericht.jpg", title: "Der Bericht", text: "Der Schreiber kam nach drei Tagen auf den Berg und fand ein kaltes Feuer, ein umgefallenes Schild und Spuren bergab. Er schrieb: Vorfall abgeschlossen. Er las es noch einmal und strich es durch." },
      { img: "e1671_letzte_glut.jpg", title: "Die letzte Glut", text: "Es war ein weiter Weg zurück und bitter kalt. Er kniete sich hin und blies, nur für die Finger." } ] }
  }
};
