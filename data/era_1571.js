// Built by tools/build_era.py - do not edit by hand.
// Epoch 1571 (New Game++): a layer over 1371 and 1471, applied by Era.apply() in src/core/era.js.
// Source: tools/eras/1571.js plus the texts in 1571_places.txt; run tools/build_era.py 1571.
// The time: hunger years 1570-72, All Saints' Flood 1570, two churches, the witch trials begin.
window.HARMBRINGER_ERAS = window.HARMBRINGER_ERAS || {};
window.HARMBRINGER_ERAS[1571] = {
  year: 1571, name: "Zweihundert Jahre später", prefix: "e1571_",
  startResources: { corpses: 70, bones: 2000, souls: 8, knowledge: 0 },      // hunger: the earth is full
  threatStart: 25,
  art: { ASKANIER: "brandenburg" },
  legacy: { knowledgeMax: 20, buildingLoss: 1, artifacts: 3 },
  // On top of the growth of 1471. The hunger years empty the villages, the towns hire soldiers.
  growth: { VILLAGE: 0.95, WORLDLY: 1.12, CHRISTIAN: 1.05, MYTHIC: 1.05 },
  arms: { ladder: { spiessknecht: { to: "musketier", kind: "light" }, armbrust: { to: "musketier", kind: "light" }, buechsenschuetze: { to: "musketier", kind: "light" }, moench: { to: "praedikant", kind: "light" }, grabbruder: { to: "hexenjaeger", kind: "light" }, hexenjaeger: { to: "grabritter", kind: "heavy" } },
    factions: { ORDEN: { bauer: { to: "grabbruder", kind: "light" }, stadtwache: { to: "hexenjaeger", kind: "light" }, musketier: { to: "hexenjaeger", kind: "heavy" }, spiessknecht: { to: "hexenjaeger", kind: "heavy" } } } },
  veterans: { stats: 0.028 },
  loopGrowth: 0.2,
  swaps: [
    { from: "armbrust", to: "musketier", share: 0.6, minSize: 16 },
    { from: "buechsenschuetze", to: "musketier", share: 0.7, minSize: 16 },
    { from: "stadtwache", to: "spiessknecht", share: 0.25, minSize: 32 },
    { from: "priester", to: "praedikant", share: 0.6, minSize: 16, types: ["CHRISTIAN", "WORLDLY"] },
    { from: "moench", to: "praedikant", share: 0.4, minSize: 16, types: ["CHRISTIAN"] },
    { from: "grabbruder", to: "hexenjaeger", share: 0.5, minSize: 16 },
    { from: "balliste", to: "feldschlange", share: 0.8, minSize: 16 }
  ],
  press: { nodes: ["luebeck", "rostock", "leipzig", "magdeburg", "wittenberg", "hamburg", "wolfenbuettel"], threatPer: 0.1 },
  // The Order of the Grave has become the witch hunters: smaller parties, faster, and they burn what they find.
  hunter: { faction: "ORDEN", seat: "suepplingenburg", startDay: 18, cooldown: 16, speed: 2.9, strengthOfArmy: 0.7, growPer: 0.1, strengthMax: 1.15, evadeLoss: 0.1, mix: { hexenjaeger: 5, musketier: 3, grabritter: 1 },
    title: "Die Hexenjäger haben euch gefunden", text: "Schwarze Hüte auf dem Weg nach", news: "Der Hexenrichter ist tot, seine Leute zerstreuen sich.", toast: "Der Hexenrichter schickt seine Jäger aus. Sie suchen nicht nur Hexen." },

  factions: {
    CLERGY: { name: "Beide Kirchen", color: "#d8d0b8", doctrine: { name: "Das Wort", style: "Predigt",
      text: "Halb Norddeutschland ist lutherisch, die Bistümer im Westen sind es nicht. Einig sind sie sich nur gegen ihn: Prädikanten predigen den Verteidigern Mut zu (alle +10 % Lebenspunkte, +1 Magieresistenz). Engel steigen kaum noch herab.",
      all: { hpPct: 0.1, mr: 1 }, garrison: { ophan: 0.5, cherub: 0.5, praedikant: 1.2 } } },
    ORDEN: { name: "Hexenjäger", color: "#1e1e24", doctrine: { name: "Peinliches Verhör", style: "Untotenjäger",
      text: "Aus dem Orden vom Grabe sind die Hexenjäger geworden. Sie wissen, was Knochen und Fleisch gleich schlecht vertragen: Feuer. Alle +3 Magieresistenz und +10 % Schaden, wach auch nachts, und ihr Jagdzug findet den Lich früher.",
      all: { mr: 3, sight: 1, damagePct: 0.1 }, watch: { awake: 1, posts: 0.2 }, raid: { chance: 0 }, ai: "leader" } },
    HANSE: { doctrine: { name: "Bezahlte Wacht", style: "Wachsamkeit",
      text: "Die Hanse ist alt geworden, das Geld nicht: Söldner mit Musketen auf jeder Mauer, Laternen in jeder Gasse. Musketiere und Büchsenschützen treffen 15 % härter, die Wachen sehen und hören 1 Feld weiter.",
      all: { sight: 1, hear: 1 }, units: { musketier: { damagePct: 0.15 }, buechsenschuetze: { damagePct: 0.15 } }, garrison: { musketier: 1.2 }, raid: { chance: 1 } } },
    DAENEMARK: { name: "Dänemark", color: "#a03030", doctrine: { name: "Kriegserprobt", style: "Klasse",
      text: "Sieben Jahre hat der König gegen Schweden gekämpft, im Dezember war Frieden. Jetzt stehen seine Söldner ohne Arbeit in Holstein: alle +20 % Lebenspunkte und +1 Initiative, Spießknechte decken ihre Nachbarn.",
      all: { hpPct: 0.2, ini: 1 }, units: { spiessknecht: { traits: ["GUARD"] } }, raid: { strength: 1.2, chance: 1.2 } } }
  },

  changes: {
    wilseder_berg: { desc: "Das Hügelgrab, zweihundert Jahre älter. Schnucken grasen darauf, weil es sonst nichts mehr zu grasen gibt. Hier können alle Einheiten erhoben werden, und die Armee heilt." },
    medingen: { desc: "Die Nonnen von Medingen haben sich dreißig Jahre gegen den Herzog und seine neue Lehre gewehrt. Dann wurden sie lutherisch und blieben einfach wohnen." },
    ebstorf: { desc: "Ein Damenstift. Die große Weltkarte hängt noch, aber niemand weiß mehr, wofür." },
    walsrode: { desc: "Das Kloster ist ein Stift für adlige Töchter geworden. Gebetet wird jetzt auf Deutsch." },
    doberan: { type: "WORLDLY", faction: "MECKLENBURG", garrison: { stadtwache: 8, bauer: 12 }, desc: "Seit 1552 ohne Mönche. Der Herzog verkauft das Dach." },
    chorin: { type: "VILLAGE", faction: "ASKANIER", garrison: { bauer: 16, stadtwache: 4 }, desc: "Aus dem Kloster ist ein Amt geworden. In der Kirche steht das Vieh." },
    lehnin: { type: "VILLAGE", faction: "ASKANIER", garrison: { bauer: 12, stadtwache: 8 }, desc: "Kurfürstliches Jagdschloss. Die Weissagung liegt noch im Keller." },
    havelberg: { garrison: { praedikant: 4, stadtwache: 8, bauer: 8 }, desc: "Der Dom ist seit zehn Jahren lutherisch. Die Domherren haben es überlebt." },
    schleswig: { faction: "DAENEMARK", desc: "Der Dom gehört dem Herzog von Gottorf, der auf seinem Schloss Hof hält wie ein König." },
    hildesheim: { desc: "Eine Stadt, zwei Bekenntnisse und ein Bischof, der lieber woanders wohnt." },
    muenster: { special: "taeuferkaefige", desc: "An der Lambertikirche hängen seit 1536 drei eiserne Körbe. Sie sind nicht leer." },
    osnabrueck: { desc: "Hier hat man sechzehnhundert Taler für einen neuen Scharfrichter bewilligt." },
    heide: { garrison: { bauer: 24, spiessknecht: 8, musketier: 4 }, desc: "1559 hat der Dänenkönig die freien Bauern doch noch besiegt. In Heide glaubt das niemand." },
    meldorf: { faction: "DAENEMARK", garrison: { spiessknecht: 12, musketier: 8, praedikant: 2 }, desc: "Eine dänische Besatzung wärmt sich im Dom." },
    husum: { desc: "Von Husum fahren Ochsen und Tuch bis Amsterdam. Letzten November stand das Wasser im Rathaus." },
    rendsburg: { type: "WORLDLY", size: 32, garrison: { spiessknecht: 12, musketier: 12, feldschlange: 2 }, desc: "Die Festung hat neue Wälle nach italienischer Art: niedrig, dick und voller Rohre." },
    hamburg: { special: "hamburger_boerse", desc: "Hamburg hat eine Börse und die englischen Kaufleute, Lübeck hat das Nachsehen." },
    luebeck: { special: "adler_von_luebeck", desc: "Im Hafen liegt der „Adler von Lübeck“, vielleicht das größte Schiff der Welt. Der Krieg, für den es gebaut wurde, ist vorbei." },
    bremen: { desc: "Bremen ist reformiert, streitlustig und gut befestigt." },
    lueneburg: { desc: "Lüneburg isst von silbernen Tellern. Das Salz verkauft sich schlechter, aber das sagt niemand laut." },
    celle: { desc: "Residenz mit neuem Renaissance-Giebel. Darunter dieselben alten Mauern." },
    wolfenbuettel: { special: "alchemistin", size: 48, garrison: { ritter: 12, musketier: 16, spiessknecht: 12, feldschlange: 4 }, desc: "Herzog Julius sammelt Bücher, Steine und Leute, die Gold machen können." },
    braunschweig: { desc: "Die Stadt hat ihrem eigenen Herzog zweimal die Tore geschlossen und einmal seine Glocken eingeschmolzen." },
    helmstedt: { desc: "Hier soll eine Universität entstehen. Bisher gibt es ein Dach und einen Professor." },
    magdeburg: { garrison: { musketier: 20, stadtwache: 16, spiessknecht: 12, praedikant: 8, feldschlange: 4 }, desc: "Unseres Herrgotts Kanzlei: 1550 ein Jahr lang belagert, nicht genommen, seitdem unerträglich stolz." },
    wittenberg: { type: "CHRISTIAN", size: 32, special: "uni_wittenberg", garrison: { praedikant: 8, stadtwache: 12, musketier: 8, bauer: 8 }, desc: "Von hier ging es aus. Luther liegt in der Schlosskirche und hat Besuch." },
    torgau: { type: "WORLDLY", faction: "WETTINER", size: 32, garrison: { ritter: 4, stadtwache: 12, musketier: 8, spiessknecht: 8 }, desc: "Schloss Hartenfels mit der großen Wendeltreppe und lebenden Bären im Graben." },
    leipzig: { special: "auerbachs_keller", desc: "Messestadt. In Auerbachs Keller erzählt man, wer hier auf einem Fass hinausgeritten ist." },
    dresden: { size: 32, desc: "Residenz der Kurfürsten von Sachsen, mit einem neuen Zeughaus voller Rohre." },
    berlin: { desc: "Der alte Kurfürst ist im Januar gestorben und hat vor allem Schulden hinterlassen." },
    spandau: { type: "WORLDLY", size: 32, special: "zitadelle", garrison: { spiessknecht: 8, musketier: 12, feldschlange: 4 }, desc: "Italiener bauen hier eine Zitadelle um den alten Juliusturm. Sie werden nie fertig." },
    guestrow: { size: 32, desc: "Herzog Ulrich hat sich ein Schloss mit italienischen Türmen hingestellt." },
    schwerin: { desc: "Das Schloss im See ist jetzt aus Ziegeln und voller Terrakottaköpfe." },
    emden: { size: 32, garrison: { musketier: 12, stadtwache: 12, bauer: 8 }, desc: "Voll mit Flüchtlingen aus den Niederlanden und so reich wie nie." },
    kassel: { desc: "Landgraf Wilhelm beobachtet auf dem Dach die Sterne. Er hat etwas gesehen." },
    quedlinburg: { special: "quedlinburg_prozesse", desc: "Die Äbtissin lässt brennen. Letztes Jahr waren es vierzig, sagt man, vielleicht mehr." },
    goslar: { desc: "Goslar hat den Rammelsberg an den Herzog verloren und trägt seither Trauer." },
    iberg: { desc: "Die Zwerge haben ihre Stollen zugemauert. Von außen klopfen die Bergleute." },
    rungholt: { desc: "Seit zweihundertneun Jahren im Watt. Die Allerheiligenflut hat die Glocke wieder freigelegt." },
    kyffhaeuser: { desc: "Vor zwanzig Jahren kam ein Schneider aus der Ruine und behauptete, der Kaiser zu sein. Der echte schläft weiter." },
    suepplingenburg: { name: "Süpplingenburg, Haus der Hexenjäger", garrison: { hexenrichter: 1, hexenjaeger: 24, grabritter: 8, musketier: 12 }, special: "hexenhammer", desc: "Hier unterschreibt der Hexenrichter. Fällt das Haus, endet die Jagd." },
    grabwacht: { garrison: { hexenjaeger: 4, bauer: 4 }, desc: "Die Kapelle hat kein Dach mehr, aber einen Galgen. Von hier beobachten sie das Hügelgrab." },
    hexentanzplatz: { garrisonAdd: { hexe: 6 }, desc: "Wer rechtzeitig fliehen konnte, ist hier. Getanzt wird nicht mehr." },
    brocken: { garrisonAdd: { hexenjaeger: 12, musketier: 8 }, desc: "Oben brennt ein Feuer. Diesmal haben es nicht die Hexen angezündet." }
  },
  nodes: [
    { id: "soltauer_schlacht", name: "Schlachtfeld an der Vahler Heide", q: 739, r: 756, type: "MYTHIC", faction: "HEATHSPIRITS", size: 16, garrison: { schwarzer_hund: 6, irrlicht: 8 }, special: "soltauer_schlacht",
      desc: "28. Juni 1519: die letzte Schlacht der Ritter, zwei Stunden vom Hügelgrab. Er hat sie verschlafen.", lat: 53.045, lon: 9.79 },
    { id: "sievershausen", name: "Schlachtfeld von Sievershausen", q: 833, r: 1022, type: "MYTHIC", faction: "HEATHSPIRITS", size: 32, garrison: { schwarzer_hund: 12, irrlicht: 16, moorgeist: 4 }, special: "sievershausen",
      desc: "1553 starben hier an einem Nachmittag viertausend Mann, dazu ein Kurfürst.", lat: 52.36, lon: 10.12 },
    { id: "hemmingstedt", name: "Dusenddüwelswarf", q: 543, r: 328, type: "MYTHIC", faction: "WATTENMEER", size: 16, garrison: { ertrunkener: 16, wassermann: 2 }, special: "hemmingstedt",
      desc: "Im Jahr 1500 öffneten die Dithmarscher hier die Deiche. Die Schwarze Garde steht noch im Marschboden.", lat: 54.145, lon: 9.07 },
    { id: "torum", name: "Torum im Dollart", q: 20, r: 653, type: "MYTHIC", faction: "WATTENMEER", size: 16, garrison: { ertrunkener: 20, wattjungfrau: 4, klabautermann: 4 }, special: "torum",
      desc: "Zwanzig Kirchspiele nahm der Dollart. Das letzte holte die Allerheiligenflut vor einem halben Jahr.", lat: 53.30, lon: 7.13 },
    { id: "kohlhasenbrueck", name: "Kohlhasenbrück", q: 1668, r: 983, type: "VILLAGE", faction: "ASKANIER", size: 16, garrison: { bauer: 8, musketier: 4, stadtwache: 4 }, special: "kohlhasenbrueck",
      desc: "Unter dieser Brücke versenkte Hans Kohlhase das Silber des Kurfürsten. Es ging ihm um zwei Pferde.", lat: 52.394, lon: 13.155 },
    { id: "altona", name: "Altona", q: 774, r: 560, type: "VILLAGE", faction: "GRAFEN", size: 16, garrison: { bauer: 12, stadtwache: 4 }, special: "altona",
      desc: "Ein paar Hütten vor dem Hamburger Tor, für alle, die drinnen keiner haben will. All to nah, sagen die Hamburger.", lat: 53.548, lon: 9.93 },
    { id: "clausthal", name: "Clausthal", q: 897, r: 1238, type: "WORLDLY", faction: "GUELPHS", size: 32, garrison: { bauer: 24, stadtwache: 8, musketier: 8 }, special: "clausthal",
      desc: "Freie Bergstadt. Wer hier gräbt, zahlt keine Steuern, weil er meistens nicht alt genug dafür wird.", lat: 51.805, lon: 10.336 },
    { id: "galgenberg", name: "Galgenberg vor Hildesheim", q: 799, r: 1110, type: "WORLDLY", faction: "CLERGY", size: 16, garrison: { stadtwache: 8, spiessknecht: 8, bauer: 4 }, special: "galgenberg",
      desc: "Der Galgen hat drei Beine und selten frei. Unter ihm liegt ein römisches Tafelservice, von dem niemand weiß.", lat: 52.135, lon: 9.99 },
    { id: "brandstaette", name: "Brandstätte im Elm", q: 1011, r: 1078, type: "CHRISTIAN", faction: "ORDEN", size: 16, garrison: { hexenjaeger: 8, musketier: 4, bauer: 4 }, special: "brandstaette",
      desc: "Elf Pfähle auf einer Lichtung. Hier bringen die Hexenjäger hin, was sie gefunden haben.", lat: 52.21, lon: 10.76 },
    { id: "drakenburg", name: "Schlachtfeld von Drakenburg", q: 579, r: 896, type: "MYTHIC", faction: "HEATHSPIRITS", size: 16, garrison: { ertrunkener: 12, irrlicht: 8 }, special: "drakenburg",
      desc: "1547 trieben die Evangelischen hier ein kaiserliches Heer in die Weser. Es ist nie wieder herausgekommen.", lat: 52.69, lon: 9.20 }
  ],
  specials: {
    soltauer_schlacht: { name: "Die letzten Ritter", income: { bones: 90 }, buff: { chargePct: 0.02 }, text: "Rostige Harnische, volle Gräben: +90 Knochen pro Tag, alle Untoten +2 % Schaden je gelaufenem Feld." },
    sievershausen: { name: "Feldbinde des Kurfürsten Moritz", artifact: "moritz_feldbinde" },
    hemmingstedt: { name: "Die Schwarze Garde", buff: { gunDamagePct: 0.1, eliteHpPct: 0.05 }, text: "Viertausend Söldner im Klei, mit allem, was sie trugen: untote Feuerwaffen +10 % Schaden, Krieger und Maschinen +5 % Lebenspunkte." },
    torum: { name: "Frisch Ertrunkene", income: { corpses: 2, souls: 1 }, text: "Ein halbes Jahr im Wasser, kaum verdorben: +2 Leichen und +1 Seele pro Tag." },
    kohlhasenbrueck: { name: "Kohlhases Silber", artifact: "kohlhase_fehdebrief" },
    altona: { name: "Freistatt", buff: { threatPct: -0.1 }, text: "Hier fragt niemand, woher man kommt: Bedrohung steigt 10 % langsamer." },
    clausthal: { name: "Verschüttete Zeche", income: { bones: 120, corpses: 1 }, text: "Zwei Gruben sind eingebrochen, und keiner hat nachgesehen: +120 Knochen, +1 Leiche pro Tag." },
    galgenberg: { name: "Tafelsilber eines Feldherrn", artifact: "hildesheimer_silber" },
    brandstaette: { name: "Warme Asche", income: { souls: 1 }, text: "Elf Frauen, die nie eine Hexe waren. Jetzt schon: +1 Seele pro Tag. Öffnet den Aschenkeller." },
    drakenburg: { name: "Heer in der Weser", income: { corpses: 1, bones: 60 }, text: "Die Weser gibt sie einzeln zurück: +1 Leiche, +60 Knochen pro Tag." },
    taeuferkaefige: { name: "Die Körbe von Münster", artifact: "taeuferkorb" },
    hamburger_boerse: { name: "Hamburger Börse", income: { bones: 90, corpses: 1 }, text: "Alles hat einen Preis, auch das: +90 Knochen und +1 Leiche pro Tag." },
    adler_von_luebeck: { name: "Der Adler von Lübeck", buff: { travelPct: 0.15, gunDamagePct: 0.1 }, text: "Hundertachtunddreißig Geschütze und keine Feinde mehr: Reisen 15 % schneller, untote Feuerwaffen +10 % Schaden." },
    alchemistin: { name: "Küche der Anna Zieglerin", buff: { abilityPct: 0.1, healPct: 0.1 }, text: "Sie verspricht dem Herzog Gold aus Löwenblut. Dem Lich verspricht sie nichts: Fähigkeiten +10 % Wirkung, nach einem Sieg +10 % mehr Heilung." },
    uni_wittenberg: { name: "Fausts Studierstube", artifact: "hoellenzwang" },
    auerbachs_keller: { name: "Universität Leipzig", buff: { undeadIni: 1 }, text: "Anatomie nach Vesal, mit Bildern: Untote +1 Initiative." },
    zitadelle: { name: "Zitadelle Spandau", buff: { damageTakenPct: -0.05 }, text: "Vier Bastionen ohne toten Winkel, bald mit Toten: Untote erleiden 5 % weniger Schaden." },
    quedlinburg_prozesse: { name: "Akten der Äbtissin", buff: { soulsPerVictory: 1 }, text: "Alles sauber notiert, Name, Tag, Holzpreis: +1 Seele pro Sieg." },
    hexenhammer: { name: "Schreibstube des Hexenrichters", artifact: "hexenhammer" }
  },
  artifacts: {
    moritz_feldbinde: { name: "Feldbinde des Kurfürsten", effect: { eliteDamagePct: 0.1 }, text: "Mit dem Loch, durch das er starb. Krieger und Maschinen +10 % Schaden." },
    kohlhase_fehdebrief: { name: "Kohlhases Fehdebrief", effect: { surprisePct: 0.25 }, text: "Ein Mann erklärt einem Land den Krieg und meint es ernst: Überraschungsschläge +25 %." },
    hildesheimer_silber: { name: "Silber vom Galgenberg", effect: { commandLimit: 50 }, text: "Siebzig Teile, Minerva auf dem besten. Wer aus so etwas trinkt, dem folgt man: +50 Kommando." },
    taeuferkorb: { name: "Ein Korb aus Münster", effect: { dreadPct: 0.1 }, text: "Er trägt ihn am Gürtel. In den ersten drei Runden richten die Lebenden 10 % weniger Schaden an." },
    hoellenzwang: { name: "Fausts Höllenzwang", effect: { energy: 1, abilityPct: 0.1 }, text: "Vierundzwanzig Jahre Laufzeit, mit Blut unterschrieben, abgelaufen: Lich und Zauberer +1 Energie, Fähigkeiten +10 % Wirkung." },
    hexenhammer: { name: "Der Hexenhammer", effect: { lichDamage: 6, threatPct: -0.15 }, text: "Ein sehr dummes Buch, sehr nützlich, wenn man es gegen sie liest: Lich +6 Schaden, Bedrohung steigt 15 % langsamer." }
  },
  ancestors: {},
  recruitAt: { WORLDLY: ["galgenmann"], CHRISTIAN: ["aschenhexe"], MYTHIC: ["aschenhexe"] },
  pantheonMembers: { wattenmeer: ["torum"] },
  song: { heirs: {
    teufelsmoor: { name: "Anneke", line: "Ich habe mich im Moor versteckt. Vor denen, nicht vor dir. Du warst wenigstens angekündigt." },
    arendsee: { name: "Margarethe", line: "Sie haben meine Schwester ins Wasser geworfen, um zu sehen, ob sie schwimmt. Sie ist nicht geschwommen. Sie war also unschuldig." },
    hameln: { name: "Ilsebe", line: "Der Rat zahlt fünf Taler für mich. Für die Ratten hat er mehr versprochen." },
    teufelsmauer: { name: "Grete", line: "Zwischen dir und dem Richter ist nicht viel Platz. Aber ich bin schmal." },
    hexentanzplatz: { name: "Dorothea", line: "Dreizehn von uns sind noch da. Sing mit oder geh aus dem Licht." },
    schierke: { name: "Kathrine", line: "Im Keller sitzen vier Mädchen. Wenn du mich hast, lass den Keller zu. Bitte." }
  } },

  buildingStages: {
    arsenal: [{ cost: { corpses: 90, bones: 5400, souls: 18 }, days: 6, fx: { gunDamagePct: 0.15 }, text: "Radschlösser aus Nürnberg, für Finger ohne Haut angepasst: Feuerwaffen +15 % Schaden." }]
  },
  buildings: {
    ashCellar: { name: "Aschenkeller", start: 0, requiresAny: ["brandstaette", "quedlinburg", "osnabrueck", "suepplingenburg"], requiresBuilding: { deadHall: 1 }, levels: [
      { cost: { corpses: 30, bones: 1800, souls: 8 }, days: 3, produces: ["aschenhexe"], text: "Krüge, sauber beschriftet. Man muss nur hineinrufen." },
      { cost: { corpses: 45, bones: 2700, souls: 14 }, days: 4, fx: { soulsPerVictory: 1 }, text: "Aus jedem Feuer bleibt etwas übrig: +1 Seele pro Sieg." },
      { cost: { corpses: 75, bones: 4200, souls: 20 }, days: 6, command: 60, fx: { abilityPct: 0.1 }, text: "Die Glut geht nicht mehr aus: Fähigkeiten +10 % Wirkung, +60 Kommando." } ] },
    gallowsYard: { name: "Galgenhof", start: 0, requiresAny: ["galgenberg", "kohlhasenbrueck", "hamburg", "grasbrook"], levels: [
      { cost: { corpses: 30, bones: 1500, souls: 3 }, days: 3, produces: ["galgenmann"], text: "Wer am Strick endet, hat meistens noch etwas vor." },
      { cost: { corpses: 45, bones: 2400, souls: 6 }, days: 4, income: { corpses: 2 }, text: "Drei Beine, zwölf Plätze: +2 Leichen pro Tag." } ] }
  },
  unitGroups: { flesh: ["galgenmann"], spirit: ["aschenhexe"], ranged: ["aschenhexe"], burnt: ["aschenhexe"], hanged: ["galgenmann"] },
  groupNames: { guns: "Feuerwaffen", pikes: "Spießknechte", burnt: "Aschenhexen", hanged: "Galgenmänner" },
  researchSlots: {
    ar4: "Wer gibt den Befehl zum Feuern?",
    ac1: "Was tun mit der Glut?", ac2: "An wen erinnern sie sich?",
    gy1: "Was bringt der Gehenkte mit?", gy2: "Wer hält den Strick?",
    hall4: "Was lehrt das Hungerjahr?"
  },
  upgrades: [
    { id: "drillVolley", slot: "ar4", building: "arsenal", level: 4, name: "Salve auf Kommando", group: "guns", fx: { gunReload: 0.35 }, cost: { bones: 4800, souls: 12 }, noise: 1, price: "Trommel und Donner, Lautstärke +1.", text: "Nach jedem Schuss sind Feuerwaffen mit weiteren 35 % Wahrscheinlichkeit sofort wieder geladen." },
    { id: "aimedShot", slot: "ar4", building: "arsenal", level: 4, name: "Jeder für sich", group: "guns", range: 1, damagePct: 0.15, cost: { bones: 5400, souls: 10 }, text: "Feuerwaffen +1 Reichweite, +15 % Schaden." },
    { id: "openEmbers", slot: "ac1", building: "ashCellar", level: 1, name: "Offene Glut", group: "burnt", damagePct: 0.25, cost: { corpses: 30, souls: 8 }, scent: 1, price: "Man riecht den Rauch, Geruch +1.", text: "Aschenhexen +25 % Schaden." },
    { id: "bankedEmbers", slot: "ac1", building: "ashCellar", level: 1, name: "Unter der Asche", group: "burnt", hpPct: 0.2, trait: "REGEN", cost: { corpses: 30, souls: 8 }, text: "Aschenhexen +20 % Lebenspunkte und heilen jeden Zug 10 %." },
    { id: "theirNames", slot: "ac2", building: "ashCellar", level: 2, name: "An ihre Namen", group: "burnt", ini: 1, fx: { energyRegen: 1 }, cost: { souls: 14 }, text: "Aschenhexen +1 Initiative; Lich und Zauberer +1 Energie je Zug." },
    { id: "theirJudges", slot: "ac2", building: "ashCellar", level: 2, name: "An ihre Richter", group: "all", fx: { dreadPct: 0.1 }, cost: { souls: 14 }, text: "Wer sie verurteilt hat, erkennt sie wieder: In den ersten drei Runden richten die Lebenden 10 % weniger Schaden an." },
    { id: "ownRope", slot: "gy1", building: "gallowsYard", level: 1, name: "Seinen eigenen Strick", group: "hanged", damagePct: 0.2, cost: { corpses: 30, bones: 1200 }, text: "Galgenmänner +20 % Schaden." },
    { id: "badCompany", slot: "gy1", building: "gallowsYard", level: 1, name: "Schlechte Gesellschaft", group: "hanged", trait: "SWARM", hpPct: 0.1, cost: { corpses: 45, bones: 900 }, text: "Galgenmänner kämpfen als Schwarm und mit +10 % Lebenspunkten." },
    { id: "hangmanPaid", slot: "gy2", building: "gallowsYard", level: 2, name: "Der Henker, gut bezahlt", group: "all", fx: { lootCorpsesPct: 0.25 }, cost: { bones: 3000, souls: 6 }, text: "+25 % Leichen aus Kämpfen." },
    { id: "hangmanDead", slot: "gy2", building: "gallowsYard", level: 2, name: "Der Henker, tot", group: "all", fx: { surprisePct: 0.25 }, cost: { corpses: 40, souls: 8 }, text: "Er versteht sein Handwerk noch: Überraschungsschläge +25 %." },
    { id: "hungerMarch", slot: "hall4", building: "deadHall", level: 3, name: "Hungermarsch", group: "all", fx: { travelPct: 0.15, commandLimit: 40 }, cost: { corpses: 75, souls: 14 }, text: "Wer nichts isst, braucht keinen Tross: Reisen 15 % schneller, +40 Kommando." },
    { id: "hungerGraves", slot: "hall4", building: "deadHall", level: 3, name: "Volle Friedhöfe", group: "all", fx: { fodderHpPct: 0.15, fodderDamagePct: 0.1 }, cost: { corpses: 75, souls: 14 }, text: "Billige Untote +15 % Lebenspunkte, +10 % Schaden." }
  ],
  skills: {
    glut: { name: "Glut", icon: "♨", text: "Was sie verbrennen, gehört ihm.", steps: [
      { id: "gl1", name: "Warme Hände", text: "Fähigkeiten +15 % Wirkung.", fx: { abilityPct: 0.15 } },
      { id: "gl2", name: "Funkenflug", text: "Alle untoten Fernkämpfer +1 Reichweite.", fx: { rangedRange: 1 } },
      { id: "gl3", name: "Kein Rauch ohne Seele", text: "+2 Seelen pro Sieg.", fx: { soulsPerVictory: 2 } },
      { id: "gl4", name: "Weltbrand", text: "Lich und Zauberer +2 Energie, +1 Energie je Zug, Fähigkeiten +15 % Wirkung.", fx: { energy: 2, energyRegen: 1, abilityPct: 0.15 } } ] },
    galgen: { name: "Galgenfrist", icon: "⚖", text: "Das Recht der Lebenden, streng ausgelegt.", steps: [
      { id: "gf1", name: "Peinliches Verhör", text: "+1 Wissen pro Sieg.", fx: { knowledgePerVictory: 1 } },
      { id: "gf2", name: "Bei Nacht und Nebel", text: "Überraschungsschläge +25 %, Lautstärke −1.", fx: { surprisePct: 0.25, noise: -1 } },
      { id: "gf3", name: "Mitgefangen", text: "+20 % Leichen und Knochen aus Kämpfen.", fx: { lootCorpsesPct: 0.2, lootBonesPct: 0.2 } },
      { id: "gf4", name: "Letztes Wort", text: "Alle Untoten erleiden 8 % weniger Schaden, +1 Initiative.", fx: { damageTakenPct: -0.08, undeadIni: 1 } } ] }
  },
  skillSteps: {},

  introText: `<p>Mai 1571. Drei Ernten sind verfault, die See hat im Herbst das halbe Marschland geholt, und das Brot ist aus Eicheln. Irgendjemand muss schuld sein. Man hat sich auf die Frauen geeinigt.</p>
    <p>Auf dem Brocken brennt ein Feuer. Es ist kein Tanz. Unter dem Wilseder Berg öffnet ein Toter die Augen und riecht, dass etwas anders ist.</p>`,
  introNamed: "Er war tot, zum zweiten Mal wirklich. Aber der Hexenrichter ließ sich von jeder Angeklagten den Namen des Teufels sagen, und eine, die es nicht mehr aushielt, nannte den einzigen, den sie kannte. Es war nicht der des Teufels.",
  story: {
    intro: { on: "start", title: "Zweihundert Jahre später", slides: [
      { img: "e1571_intro_hunger.jpg", title: "Das Hungerjahr", text: "Es schneite im Juni. Das Korn stand schwarz auf dem Halm, der Bäcker mahlte Eicheln, und im November kam die See über die Deiche und nahm die, die noch satt waren." },
      { img: "e1571_intro_brocken.jpg", title: "Das Feuer", text: "Einer rechnete nach und kam auf die Hexen. Sie brachten die erste auf den Brocken, weil man es von dort am weitesten sehen konnte. Sie war Hebamme. Sie brannte die ganze Nacht." },
      { img: "e1571_intro_erwachen.jpg", title: "Das Erwachen", text: "Man sah es bis in die Heide. Er richtete sich auf, so wütend wie jedes Mal, und wartete auf das Lied. Es kam kein Lied. Nur jemand, der schrie." },
      { img: "e1571_intro_heide.jpg", title: "Ein fremder Hass", text: "Er kannte seinen Hass gut, er hatte ihn dreitausend Jahre gepflegt. Nun stand er auf dem Hügel und stellte fest, dass andere schneller gewesen waren. Das ärgerte ihn." } ] },
    firstConquest: { on: "firstConquest", title: "Die erste Ernte", slides: [
      { img: "e1571_erste_ernte.jpg", title: "Die erste Ernte", text: "Das Dorf war halb leer, ehe er kam. Die Toten lagen ordentlich nebeneinander in der Scheune, weil der Boden zu hart gewesen war. Sie standen auf und wirkten beinahe erleichtert." },
      { img: "e1571_flugblatt_hexe.jpg", title: "Das Flugblatt", text: "In Wittenberg druckten sie, wer den Knochenkönig gerufen habe. Es war eine Witwe aus Schierke, mit Katze, in drei Farben." } ] },
    clergy: { on: "battle", type: "CHRISTIAN", title: "Eine feste Burg", slides: [
      { img: "e1571_predigt.jpg", title: "Eine feste Burg", text: "Der Prediger stand auf der Friedhofsmauer und sang, laut und ein wenig zu tief. Es war kein Engel mehr zu sehen, seit Jahren nicht. Er sang trotzdem. Der Lich ließ ihn die Strophe beenden." } ] },
    walls: { on: "battle", type: "WORLDLY", minSize: 32, title: "Pulverdampf", slides: [
      { img: "e1571_musketen.jpg", title: "Pulverdampf", text: "Sie standen in drei Reihen, die vorderste kniete. Jemand rief Zahlen. Bei drei verschwand die Stadt im Rauch, und als sie wieder da war, fehlten ihm vierzig Skelette. Zählen, dachte er. Darauf hätte ich kommen können." } ] },
    alliance: { on: "alliance", title: "Das Bündnis", slides: [
      { img: "e1571_buendnis.jpg", title: "Das Bündnis", text: "Der Lutheraner wollte nicht neben dem Bischof sitzen, der Bischof nicht neben dem Dänen, und der Herzog von Wolfenbüttel hatte seine Alchemistin mitgebracht. Sie unterschrieben im Stehen." } ] },
    hunter: { on: "hunter", title: "Der Hexenrichter", slides: [
      { img: "e1571_hexenrichter.jpg", title: "Der Hexenrichter", text: "Er hat vierhundert Urteile unterschrieben und jedes gelesen. Dass es wirklich etwas gibt, das nachts aus Gräbern steigt, hat ihn erschüttert. Er hatte es bis dahin nur behauptet." } ] },
    arsenal: { on: "arsenal", title: "Drei Reihen", slides: [
      { img: "e1571_tote_musketiere.jpg", title: "Drei Reihen", text: "Die Toten lernten es an einem Nachmittag. Die vorderste kniet, die zweite steht, die dritte lädt. Niemand blinzelt, niemand fragt, was es kostet." } ] },
    rungholt: { on: "battle", at: "rungholt", title: "Rungholt", slides: [{ img: "e1571_rungholt.jpg", title: "Rungholt", text: "Die Flut hatte den Schlick abgetragen, sauber wie ein Archäologe, den es noch nicht gab. Da lagen die Straßen. Ein paar Rungholter gingen darauf spazieren und grüßten." }] },
    wittenberg: { on: "battle", at: "wittenberg", title: "Wittenberg", slides: [{ img: "e1571_wittenberg.jpg", title: "Die Tür", text: "An der Schlosskirche war die Tür noch da, voller Nagellöcher. Der Lich las sie, soweit man Löcher lesen kann. Drinnen lag einer, der den Teufel mit einem Tintenfass beworfen hatte. Er hatte gut gezielt, sagte der Fleck." }] },
    brocken: { on: "battle", at: "brocken", title: "Der Brocken", slides: [
      { img: "e1571_brocken.jpg", title: "Der Brocken", text: "Der Holzstoß war schon geschichtet, die Königin stand am Pfahl, der Richter las. Dann sahen beide den Hang hinunter. Er hörte auf zu lesen. Jemand schnitt sie los. Es gibt wenige Dinge, auf die sich Menschen so schnell einigen wie auf ihn." } ] },
    erinnerung_1: { on: "memory", conquests: 6, title: "Die Hebamme", slides: [
      { img: "e1571_hebamme.jpg", title: "Die Hebamme", text: "Bronze am Arm, die Hände bis zum Ellenbogen rot. Sie hielt ihm seinen Sohn hin, vor dreitausend Jahren. Sie sang dabei, er hatte es vergessen. Es war dieselbe Melodie, sagte der Lich. Bevor sie ein Bann wurde, war sie für Kinder." } ] },
    erinnerung_2: { on: "memory", conquests: 18, title: "Der Vertrag", slides: [
      { img: "e1571_faust.jpg", title: "Der Vertrag", text: "In einem Buch las er von einem Doktor, der seine Seele verkauft hatte, für vierundzwanzig Jahre und ein paar Weintrauben im Winter. Der Lich las es zweimal. Dann fragte er den Ratsherrn von Rungholt, ob das ein guter Preis sei." } ] },
    erinnerung_3: { on: "memory", conquests: 35, title: "Die Akten", slides: [
      { img: "e1571_akten.jpg", title: "Die Akten", text: "Sie hatten alles aufgeschrieben. Name, Alter, Zahl der Fragen, Preis des Holzes. Er kannte Schlachten, in denen niemand gezählt hatte. Das hier, sagte er, ist das Ordentlichste, was ich je gesehen habe. Er meinte es nicht als Lob." } ] },
    finale: { on: "finale", title: "Der Gipfel", slides: [
      { img: "e1571_gipfel.jpg", title: "Der Gipfel", text: "Der Richter lag neben der Königin. Jemand würde das missverstehen. Das Holz war noch geschichtet, trocken und sehr sauber, und der Lich, der sonst nie etwas erklärte, sagte laut: Das war nicht meins." } ] },
    finale_schlaf: { on: "ending", at: "silence", title: "Der Keller", slides: [
      { img: "e1571_keller.jpg", title: "Der Keller", text: "In Schierke saßen vier Mädchen in einem Keller und warteten. Nach drei Tagen machte jemand von außen auf. Es war niemand da, nur Schnee, und im Schnee sehr schmale Spuren, die weggingen." },
      { img: "e1571_letzte_glut.jpg", title: "Die letzte Glut", text: "Die Älteste stieg auf den Berg, um nachzusehen. Der Holzstoß stand noch da. Es war kalt, und sie dachte: Es wäre schade drum." } ] }
  }
};
// Texts of the places, from tools/eras/1571_places.txt and 1571_myths.txt.
window.HARMBRINGER_ERAS[1571].places = {
 "soltau": "In Soltau steht man für Brot an. Als die Toten kamen, blieb die Schlange stehen. Man verliert so leicht seinen Platz.",
 "medingen": "Die Damen von Medingen singen jetzt auf Deutsch. Die Toten auf dem Klosterfriedhof verstanden zum ersten Mal, was man ihnen die ganze Zeit gesagt hatte.",
 "ebstorf": "Jemand hat die Karte gewaschen. Das Hügelgrab ist weg, der Kratzer daneben ist noch da.",
 "uelzen": "Uelzen braut noch immer gutes Bier. Aus was, fragt man in diesem Jahr besser nicht.",
 "lueneburg": "Dreihundert silberne Teller hat der Rat von Lüneburg. In der Küche darunter kochen sie Wassersuppe und tragen sie darauf hinein.",
 "celle": "Der Herzog in Celle hört am liebsten Predigten. Als der Lich vor dem Tor stand, ließ er noch eine halten. Sie dauerte vier Stunden, und danach war es zu spät.",
 "hannover": "In Hannover haben sie den Turm der Marktkirche nie fertig gebaut. Oben sitzt ein Wächter und behauptet, er sehe bis zum Meer. In dieser Nacht sah er näher.",
 "braunschweig": "Die Braunschweiger haben Übung darin, jemanden nicht hereinzulassen. Sie sperrten ihm die Tore so gründlich wie ihrem Herzog.",
 "wolfenbuettel": "Oben am Fenster brannte Licht. Die Zieglerin rührte in einem Glas und sagte, ohne sich umzudrehen: „Sie sind der Erste, der wirklich etwas verwandelt hat.“",
 "hildesheim": "In Hildesheim läuten zwei Bekenntnisse verschieden. In dieser Nacht läuteten sie zum ersten Mal zugleich, und keiner wusste, wer angefangen hatte.",
 "goslar": "Der Rammelsberg gehört jetzt dem Herzog, die Toten darin gehören niemandem. Der Lich sagte, das könne man ändern.",
 "goettingen": "Die Lateinschüler von Göttingen warfen mit Tintenfässern. Es half beim letzten Mal auch, riefen sie.",
 "hamburg": "An der Hamburger Börse wurde in der Nacht noch gehandelt. Knochen standen bei neun Mark, dann bei drei, dann schloss man.",
 "luebeck": "Der Adler von Lübeck passte kaum in die Trave. Tausend Mann hätte er gebraucht. Der Lich brachte sie mit.",
 "bremen": "Der Roland trägt frische Farbe und ein müdes Gesicht. Zweihundert Jahre schaut er jetzt zu, wie sich Bremer streiten.",
 "rostock": "Der Herzog hatte den Rostockern die Mauer eingerissen, um sie zu strafen. Es war nett von ihm.",
 "wismar": "In Wismar liegen die Schiffe im Hafen und warten auf Korn aus Danzig. Etwas anderes kam zuerst.",
 "stralsund": "Stralsund hat dem Meer schon so viel abgekauft, dass es glaubte, mit allen verhandeln zu können.",
 "magdeburg": "Ein Jahr lang hat der Kaiser vor Magdeburg gelegen und ist heimgegangen. Die Magdeburger hatten ein Lied darüber. Sie kamen bis zur zweiten Strophe.",
 "halberstadt": "Im Dom zu Halberstadt feiern sie morgens die eine Messe und mittags die andere. Um Mitternacht kam die dritte.",
 "quedlinburg": "Die Äbtissin stand am Fenster des Schlosses und sah die Feuer. Es dauerte, bis sie begriff, dass diese hier auf sie zukamen.",
 "berlin": "Der alte Kurfürst hat vor seinem Tod drei Tage lang Gold gesucht. Der neue sucht Geld. Den Lich fragten sie beide nicht.",
 "brandenburg": "In Brandenburg steht der Roland mit einem Hauswurz auf dem Kopf. Gegen Blitz, heißt es. Gegen das hier half er nicht.",
 "spandau": "Der Baumeister aus Venedig zeigte dem Kommandanten auf dem Plan, dass es keinen toten Winkel gebe. Es kam auf die Definition an.",
 "torgau": "Die Wendeltreppe von Torgau trägt sich selbst, ohne Säule in der Mitte. Die Toten stiegen langsam hinauf und sahen sich um. Unten brummten die Bären.",
 "leipzig": "In Auerbachs Keller zeigen sie das Fass. Der Wirt schwor, der Doktor sei wirklich darauf hinausgeritten. Er hatte noch Platz in der Geschichte für einen Zweiten.",
 "dresden": "Der Kurfürst sammelt Uhren, Drehbänke und Geschütze. In dieser Nacht benutzte er alles zugleich.",
 "schwerin": "Vom Schloss in Schwerin schauen lauter Köpfe aus gebranntem Ton. Einer mehr fiel nicht auf.",
 "muenster": "Drei Körbe hängen am Turm von Lamberti. Als die Toten einzogen, bewegte sich in einem davon etwas und wollte wissen, ob dies nun das Neue Jerusalem sei.",
 "osnabrueck": "Der Scharfrichter von Osnabrück wird nach Stück bezahlt. Als er das Heer sah, rechnete er kurz und lief dann doch.",
 "kassel": "Landgraf Wilhelm notierte in dieser Nacht: Stern erster Größe, unbekannt, südlich der Fulda, sich nähernd. Es war eine Fackel.",
 "emden": "Halb Emden ist vor den Spaniern geflohen und wusste, wie man schnell packt. Es war die leerste Stadt, die er je erobert hat.",
 "husum": "An den Häusern von Husum sieht man einen braunen Strich, so hoch wie ein Mann. Darunter wohnte jetzt niemand mehr, darüber saßen sie und zielten.",
 "heide": "Zwölf Jahre sind sie nun Untertanen. Sie haben es gehört und zur Kenntnis genommen. Auf dem Markt von Heide standen sie wieder in einem Haufen, wie immer.",
 "suepplingenburg": "In der Schreibstube hing noch das Schwert des Großmeisters. Der Richter benutzte es, um Akten zu beschweren.",
 "grabwacht": "Sie hatten von der Kapelle aus zweihundert Jahre lang den Hügel beobachtet. In der entscheidenden Nacht verhörten sie gerade eine Ziege.",
 "soltauer_schlacht": "Neunzehn Fürsten und Grafen wurden hier gefangen, und keiner hat danach noch einmal so gekämpft. Die, die liegen blieben, wussten nichts davon. Sie klappten das Visier herunter und fragten, wo der Feind stehe.",
 "sievershausen": "Der Kurfürst siegte und starb zwei Tage später daran. Es war das erste Mal, dass der Lich jemanden traf, der einen Sieg genauso schlecht vertragen hatte wie er.",
 "hemmingstedt": "Sie hatten das Mädchen Telse mit der Fahne vorangeschickt, erzählen sie, und dann die Schleusen aufgemacht. Der Klei hat die Garde gut verwahrt, bis auf die Laune.",
 "torum": "Man kann bei Ebbe noch den Hahn von Torum sehen. Er drehte sich in dieser Nacht gegen den Wind.",
 "kohlhasenbrueck": "Zwei Pferde hatte man ihm genommen und mager zurückgegeben. Er verlangte sie dick. Dafür verbrannte er Wittenberg zur Hälfte. Der Lich hielt lange an der Brücke. Endlich, sagte er, einer mit Maß.",
 "altona": "Sie fragten ihn, ob er ein Handwerk könne. Er sagte: Eins. Sie rückten zusammen.",
 "clausthal": "In Clausthal grüßt man mit „Glück auf“, weil es für unten nicht reicht. Von unten grüßte in dieser Nacht jemand zurück.",
 "galgenberg": "Neun hingen, drei Plätze waren frei. Sie schaukelten ein wenig, obwohl kein Wind ging, und sahen ihm entgegen wie Leute, die auf eine Kutsche warten.",
 "brandstaette": "Elf Pfähle, elf Häufchen, von jemandem sauber zusammengekehrt. Der Lich kniete sich hin, was er sonst nicht tut. Die Asche war noch warm, und eine Stimme darin fragte: „Ist er weg?“",
 "drakenburg": "Zweitausend gingen hier in voller Rüstung ins Wasser. Wer am Ufer stillsteht, hört sie unten auf und ab gehen und auf Befehle warten.",
 "hexentanzplatz": "Es war kein Tanz. Dreizehn Frauen saßen im Kreis und teilten ein Brot. Eine sah auf und sagte: „Ach. Nur du.“",
 "hackelberg": "Hackelberg jagt noch, aber die Wälder sind für die Gruben abgeholzt. Er ritt über Stümpfe, sehr hoch, und tat, als sei das Absicht.",
 "kyffhaeuser": "„Schon wieder einer, der ich sein will?“, fragte der Kaiser. Nein, sagte der Lich. Der Kaiser legte beruhigt den Kopf zurück.",
 "spreewald": "Der Schlangenkönig hat angefangen, Pacht zu zahlen, an einen Amtmann in Lübben, in Gurken. Es hat ihn verändert.",
 "teufelsmoor": "Im Teufelsmoor stechen sie jetzt Torf für Bremen. Jeden Winter finden sie einen Nachbarn von früher und legen ihn höflich zurück.",
 "arendsee": "Der See hat sich noch ein Stück Ufer geholt. Er macht das alle paar hundert Jahre. Der Lich mag Leute mit Geduld.",
 "hameln": "Seit ein paar Jahren steht die Geschichte in einem Buch, mit falschem Datum. Der Pfeifer hat sich beschwert. Der Rat zahlt auch das nicht.",
 "teufelsmauer": "Sie brechen die Teufelsmauer ab, Stein für Stein, für Schafställe. Der Teufel hat nichts gesagt. Er lässt es anschreiben.",
 "iberg": "Die Zwerge haben ein Schild an die Mauer gehängt. „Zu“, steht darauf, in Runen, die der Lich noch in der Schule gelernt hat.",
 "arkona": "Wieder ist ein Stück Tempel ins Meer gefallen. Svantevit hat vier Gesichter und machte mit keinem davon ein gutes.",
 "vineta": "Einmal im Jahr darf Vineta auftauchen und etwas verkaufen. In diesem Jahr wollten alle nur Brot, und das hatten sie nicht.",
 "oldendorf": "Die Heidekönigin ist blasser geworden. Schafe, sagte sie. Überall Schafe. Dich hatte ich wenigstens nur alle hundert Jahre."
};
