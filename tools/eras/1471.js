// Epoch 1471 (New Game+): a layer over world_data.js, applied by Era.apply() in index.html.
// Source: tools/eras/1471.js plus the texts in 1471_places.txt / 1471_myths.txt; run tools/build_era.py.
window.HARMBRINGER_ERAS = window.HARMBRINGER_ERAS || {};
window.HARMBRINGER_ERAS[1471] = {
  year: 1471, name: "Hundert Jahre später", prefix: "e1471_",
  startResources: { corpses: 40, bones: 1800, souls: 6, knowledge: 0 },
  threatStart: 20,                       // the living remember
  art: { ASKANIER: "brandenburg" },  // crests that differ in this epoch
  legacy: { knowledgeMax: 16, buildingLoss: 1, artifacts: 3 },
  // Garrisons: factor on all numbers (leaders excepted), then a share of one type becomes another. minSize: smallest place.
  growth: { VILLAGE: 1.1, WORLDLY: 1.2, CHRISTIAN: 1.15, MYTHIC: 1.1 },
  // The living remember: for every research answer and path step the Lich brings along they fight better.
  // Who takes whose place when the threat rises (Arms), on top of the ladder of 1371.
  arms: { ladder: { bauer: { to: "spiessknecht", kind: "light" }, spiessknecht: { to: "ritter", kind: "heavy" }, armbrust: { to: "buechsenschuetze", kind: "light" }, balliste: { to: "feldschlange", kind: "heavy" }, grabbruder: { to: "grabritter", kind: "heavy" } },
    factions: { ORDEN: { bauer: { to: "grabbruder", kind: "light" }, stadtwache: { to: "grabritter", kind: "heavy" }, spiessknecht: { to: "grabritter", kind: "heavy" } } } },
  veterans: { stats: 0.022 },
  loopGrowth: 0.2,                       // every further round in the same epoch
  swaps: [
    { from: "armbrust", to: "buechsenschuetze", share: 0.5, minSize: 16 },
    { from: "balliste", to: "feldschlange", share: 0.5, minSize: 32 },
    { from: "bauer", to: "spiessknecht", share: 0.25, minSize: 16, types: ["WORLDLY"] },
    { from: "stadtwache", to: "spiessknecht", share: 0.3, minSize: 32 }
  ],
  // Broadsheets: every living printing town makes the threat rise faster; a fallen one falls silent.
  press: { nodes: ["luebeck", "rostock", "leipzig", "merseburg", "magdeburg"], threatPer: 0.12 },
  // The Order of the Grave: its party hunts the army itself.
  hunter: { faction: "ORDEN", seat: "suepplingenburg", startDay: 25, cooldown: 20, speed: 2.4, strengthOfArmy: 0.75, growPer: 0.08, strengthMax: 1.1, evadeLoss: 0.1 },

  factions: {
    ASKANIER: { name: "Brandenburg", color: "#3a4a6a", doctrine: { name: "Große Büchsen", style: "Artillerie",
      text: "Die Hohenzollern haben die Mark mit Geschützen unterworfen und nicht damit aufgehört: Feldschlangen treffen 20 % härter, Büchsenschützen schießen 1 Feld weiter. In jeder Stadt stehen mehr davon.",
      units: { feldschlange: { damagePct: 0.2 }, buechsenschuetze: { range: 1 } }, garrison: { feldschlange: 1.5, buechsenschuetze: 1.3 }, raid: { strength: 1.2 } } },
    DAENEMARK: { name: "Dänemark", color: "#a03030", doctrine: { name: "Unionsheer", style: "Klasse",
      text: "Seit 1460 regiert der dänische König auch in Holstein. Seine Leute sind bezahlt und gedrillt: alle +15 % Lebenspunkte und +1 Initiative, Spießknechte decken ihre Nachbarn.",
      all: { hpPct: 0.15, ini: 1 }, units: { spiessknecht: { traits: ["GUARD"] } }, raid: { strength: 1.1, chance: 1.1 } } },
    DITHMARSCHEN: { name: "Dithmarschen", color: "#4a7a3a", doctrine: { name: "Wahr dich, Garde", style: "Bauernheer",
      text: "Freie Bauern, die keinen Herrn über sich dulden: Sie kämpfen als ein Haufen (Schwarm) mit langen Spießen und sind hinter ihren Deichen 20 % stärker.",
      all: { damagePct: 0.2 }, units: { bauer: { traits: ["SWARM"], hpPct: 0.2 } }, garrison: { bauer: 1.2 }, raid: { chance: 0.5 } } },
    ORDEN: { name: "Orden vom Grabe", color: "#1e1e24", doctrine: { name: "Geduld", style: "Untotenjäger",
      text: "Hundert Jahre lang haben sie sich auf ihn vorbereitet: +3 Magieresistenz, alle wachen auch nachts, und sie suchen den Lich selbst. Ihr Jagdzug folgt seiner Armee über die Karte.",
      all: { mr: 3, sight: 1 }, watch: { awake: 1, posts: 0.2 }, raid: { chance: 0 }, ai: "leader" } }
  },

  // Changes to places that already existed in 1371 (faction, type, size, garrison, special, desc).
  changes: {
    wilseder_berg: { desc: "Das Hügelgrab, hundert Jahre älter und von Wurzeln durchwachsen. Hier können alle Einheiten erhoben werden, und die Armee heilt." },
    husum: { faction: "DAENEMARK", type: "WORLDLY", garrison: { spiessknecht: 8, stadtwache: 8, bauer: 8 }, desc: "Seit die große Flut Rungholt nahm, hat Husum einen Hafen." },
    rendsburg: { faction: "DAENEMARK", type: "WORLDLY", garrison: { spiessknecht: 8, stadtwache: 8, armbrust: 8 }, desc: "Festung des dänischen Königs auf der Eiderinsel." },
    itzehoe: { faction: "DAENEMARK" }, neumuenster: { faction: "DAENEMARK" }, ploen: { faction: "DAENEMARK" }, oldesloe: { faction: "DAENEMARK" },
    segeberg: { faction: "DAENEMARK", desc: "Königliche Burg auf dem Kalkberg. Der Fels ist zur Hälfte abgebaut." },
    bergedorf: { faction: "HANSE", desc: "Seit 1420 gemeinsamer Besitz von Hamburg und Lübeck." },
    wittenberg: { faction: "WETTINER", desc: "Residenz der sächsischen Kurfürsten an der Elbe." },
    belzig: { faction: "WETTINER" }, herzberg: { faction: "WETTINER" },
    lauenburg: { faction: "GRAFEN" }, dessau: { faction: "GRAFEN" }, koethen: { faction: "GRAFEN" }, bernburg: { faction: "GRAFEN" }, zerbst: { faction: "GRAFEN" },
    wolfenbuettel: { type: "WORLDLY", size: 32, garrison: { ritter: 12, stadtwache: 12, armbrust: 8, balliste: 4 }, desc: "Seit 1432 Residenz der Welfen, eine Wasserburg im Sumpf." },
    celle: { garrison: { ritter: 12, stadtwache: 16, armbrust: 12, balliste: 4 }, desc: "Residenz des Lüneburger Landes." },
    lueneburg: { garrison: { stadtwache: 20, armbrust: 16, bauer: 8, balliste: 4 }, desc: "Die Salzstadt ist reicher als ihr Herzog und hinter ihrer Landwehr gut verschanzt." },
    braunschweig: { special: "faule_mette", desc: "Hier steht die Faule Mette, das schwerste Geschütz des Nordens." },
    berlin: { desc: "Residenz der Hohenzollern. Das Schloss steht gegen den Willen der Bürger." },
    brandenburg: { garrison: { ritter: 8, stadtwache: 16, armbrust: 12, balliste: 8 } },
    luebeck: { desc: "Königin der Hanse. Hinter dem neuen Holstentor laufen die Druckerpressen." },
    rostock: { special: "uni_rostock", desc: "Universität seit 1419, die erste im Norden." },
    greifswald: { special: "uni_greifswald", desc: "Universität seit 1456." },
    leipzig: { special: "uni_leipzig", desc: "Messestadt, Universität seit 1409, bald voller Drucker." },
    meissen: { special: "albrechtsburg", desc: "Auf dem Burgberg wächst seit diesem Jahr ein neues Schloss." },
    stralsund: { desc: "Die Stadt zwischen den Sunden, gespickt mit Geschützen." },
    rungholt: { desc: "Seit hundertneun Jahren im Watt. Nur noch wenig ragt aus dem Schlick." },
    kyffhaeuser: { desc: "Im Berg schläft Kaiser Friedrich am Steintisch. Der Bart ist wieder eine Runde weiter." },
    schwerin: { desc: "Residenz des einzigen verbliebenen Herzogs von Mecklenburg." },
    kassel: { desc: "Zwei Landgrafen von Hessen führen hier Krieg gegeneinander." },
    bremen: { desc: "Vor dem Rathaus steht seit 1404 der steinerne Roland." },
    iberg: { garrison: { zwergenkoenig: 1, stadtwache: 8, feldschlange: 2 } }
  },
  // Places that did not exist in 1371 or did not matter yet.
  nodes: [
    { id: "grabwacht", noPatrol: true, name: "Kapelle am Totengrund", q: 768, r: 727, type: "CHRISTIAN", faction: "ORDEN", size: 16, garrison: { grabbruder: 4, bauer: 4 }, special: "grabwacht",
      desc: "Wachposten des Ordens vom Grabe, in Sichtweite des Hügelgrabs." },
    { id: "landwehr", name: "Lüneburger Landwehr", q: 884, r: 693, type: "WORLDLY", faction: "HANSE", size: 16, garrison: { stadtwache: 8, buechsenschuetze: 4, bauer: 8 }, special: "landwehr",
      desc: "Wall, Graben und Warttürme. Hier stehen die ersten Büchsen, die sich erbeuten lassen.", lat: 53.205, lon: 10.33 },
    { id: "winsen_schlacht", name: "Schlachtfeld von Winsen", q: 779, r: 890, type: "MYTHIC", faction: "HEATHSPIRITS", size: 16, garrison: { irrlicht: 12, moorgeist: 4 }, special: "winsen_schlacht",
      desc: "1388 entschied sich hier der Lüneburger Erbfolgekrieg.", lat: 52.7, lon: 9.93 },
    { id: "grasbrook", name: "Richtstätte am Grasbrook", q: 809, r: 574, type: "MYTHIC", faction: "WATTENMEER", size: 16, garrison: { ertrunkener: 16, klabautermann: 8 }, special: "grasbrook",
      desc: "Hier wurden Störtebeker und seine Leute geköpft.", lat: 53.51, lon: 10.06 },
    { id: "stecknitz", name: "Schleuse der Stecknitzfahrt", q: 965, r: 574, type: "WORLDLY", faction: "HANSE", size: 16, garrison: { stadtwache: 8, armbrust: 8, bauer: 8 }, special: "stecknitz",
      desc: "Kanal seit 1398: Das Lüneburger Salz fährt über den Berg nach Lübeck.", lat: 53.505, lon: 10.64 },
    { id: "ahrensboek", name: "Kartause Ahrensbök", q: 942, r: 378, type: "CHRISTIAN", faction: "CLERGY", size: 16, garrison: { moench: 12, priester: 4 }, special: "ahrensboek",
      desc: "Seit 1397. Die Mönche sprechen nie.", lat: 54.01, lon: 10.575 },
    { id: "heide", name: "Heide", q: 549, r: 309, type: "WORLDLY", faction: "DITHMARSCHEN", size: 32, garrison: { bauer: 32, spiessknecht: 12, buechsenschuetze: 4 }, special: "heide",
      desc: "Versammlungsplatz der freien Bauern seit 1434.", lat: 54.196, lon: 9.093 },
    { id: "meldorf", name: "Meldorf", q: 543, r: 350, type: "CHRISTIAN", faction: "DITHMARSCHEN", size: 16, garrison: { bauer: 16, spiessknecht: 4, moench: 4 },
      desc: "Der Dom der Dithmarscher.", lat: 54.09, lon: 9.07 },
    { id: "middeldorp", name: "Mitteldorp vor Büsum", q: 477, r: 340, type: "MYTHIC", faction: "WATTENMEER", size: 16, garrison: { ertrunkener: 16, wattjungfrau: 4 }, special: "middeldorp",
      desc: "1420 niedergebrannt, 1436 in der Allerheiligenflut ertrunken.", lat: 54.115, lon: 8.82 },
    { id: "wilsnack", name: "Wilsnack", q: 1326, r: 779, type: "CHRISTIAN", faction: "CLERGY", size: 32, garrison: { moench: 12, priester: 8, kleriker: 8, bauer: 16, ophan: 2 }, special: "wilsnack",
      desc: "Wallfahrt zum Wunderblut, seit 1384. Halb Europa ist hier.", lat: 52.955, lon: 11.95 },
    { id: "friesack", name: "Burgruine Friesack", q: 1502, r: 858, type: "WORLDLY", faction: "ASKANIER", size: 16, garrison: { stadtwache: 8, buechsenschuetze: 8, feldschlange: 2 }, special: "friesack",
      desc: "1414 von der Faulen Grete zerschossen.", lat: 52.735, lon: 12.58 },
    { id: "kremmer_damm", name: "Kremmer Damm", q: 1616, r: 841, type: "MYTHIC", faction: "HEATHSPIRITS", size: 16, garrison: { moorgeist: 8, irrlicht: 12 }, special: "kremmer_damm",
      desc: "Schlachtfeld von 1412 auf einem Damm im Moor.", lat: 52.765, lon: 13.0 },
    { id: "suepplingenburg", name: "Ordensburg Süpplingenburg", q: 1051, r: 1063, type: "CHRISTIAN", faction: "ORDEN", size: 32, garrison: { grossmeister: 1, grabritter: 12, grabbruder: 20, buechsenschuetze: 8 }, special: "suepplingenburg",
      desc: "Sitz des Ordens vom Grabe. Fällt die Burg, endet die Jagd.", lat: 52.245, lon: 10.905 },
    { id: "koenigshagen", name: "Wüstung Königshagen", q: 917, r: 1313, type: "MYTHIC", faction: "HEATHSPIRITS", size: 16, garrison: { schwarzer_hund: 12, irrlicht: 8 }, special: "koenigshagen",
      desc: "Ein verlassenes Dorf am Harzrand, eines von hunderten.", lat: 51.61, lon: 10.4 },
    { id: "marienhafe", name: "Marienhafe", q: 62, r: 567, type: "VILLAGE", faction: "GRAFEN", size: 16, garrison: { bauer: 12, armbrust: 8 }, special: "marienhafe",
      desc: "Der Kirchturm war Störtebekers Schlupfwinkel.", lat: 53.522, lon: 7.275 }
  ],
  specials: {
    grabwacht: { name: "Wache am Grab", artifact: "wachbuch" },
    landwehr: { name: "Erbeutete Büchsen", buff: { gunDamagePct: 0.1 }, text: "Die Büchsen der Warttürme: untote Feuerwaffen +10 % Schaden. Öffnet das Zeughaus." },
    winsen_schlacht: { name: "Schlachtfeld", income: { corpses: 1, bones: 60 }, text: "Eine Grube für beide Seiten: +1 Leiche und +60 Knochen pro Tag." },
    grasbrook: { name: "Störtebekers Schädel", artifact: "stoertebeker_schaedel" },
    stecknitz: { name: "Stecknitzfahrt", income: { corpses: 1 }, buff: { travelPct: 0.1 }, text: "Salz und Kähne: +1 Leiche pro Tag, Reisen 10 % schneller." },
    ahrensboek: { name: "Schweigen der Kartause", buff: { noise: -1 }, text: "Die Toten lernen von den Mönchen: Lautstärke −1." },
    heide: { name: "Landesversammlung", buff: { fodderDamagePct: 0.1, fodderHpPct: 0.1 }, text: "Auch Tote haben hier eine Stimme: billige Untote +10 % Schaden und Lebenspunkte." },
    middeldorp: { name: "Ertrunkene Gemeinde", income: { souls: 1 }, text: "Sie beten noch: +1 Seele pro Tag." },
    wilsnack: { name: "Wunderblut", artifact: "wunderblut" },
    friesack: { name: "Kugeln der Faulen Grete", artifact: "steinkugel" },
    kremmer_damm: { name: "Moorgräber", income: { corpses: 2 }, text: "Das Moor gibt die Toten von 1412 frisch zurück: +2 Leichen pro Tag." },
    suepplingenburg: { name: "Schatzkammer des Ordens", artifact: "ordensschwert" },
    koenigshagen: { name: "Leeres Dorf", buff: { commandLimit: 30 }, text: "Platz für viele, die keinen brauchen: +30 Kommando." },
    marienhafe: { name: "Turm der Vitalienbrüder", artifact: "vitalienbecher" },
    faule_mette: { name: "Faule Mette", buff: { gunDamagePct: 0.15 }, text: "Das schwerste Geschütz des Nordens: untote Feuerwaffen +15 % Schaden." },
    uni_rostock: { name: "Universität Rostock", buff: { abilityPct: 0.1 }, text: "Die Magister forschen weiter, nur kälter: Fähigkeiten +10 % Wirkung." },
    uni_greifswald: { name: "Universität Greifswald", buff: { energy: 1 }, text: "Rubenows Bücher: Zauberer +1 Energie." },
    uni_leipzig: { name: "Universität Leipzig", buff: { undeadIni: 1 }, text: "Anatomie nach Vorschrift: Untote +1 Initiative." },
    albrechtsburg: { name: "Baustelle der Albrechtsburg", buff: { damageTakenPct: -0.05 }, text: "Meister Arnold baut jetzt für einen anderen: Untote erleiden 5 % weniger Schaden." }
  },
  artifacts: {
    wachbuch: { name: "Wachbuch des Ordens", effect: { threatPct: -0.1 }, text: "Hundert Jahre Notizen über ihn. Er weiß jetzt, was sie wissen: Bedrohung steigt 10 % langsamer." },
    stoertebeker_schaedel: { name: "Störtebekers Schädel", effect: { lootCorpsesPct: 0.2, lootBonesPct: 0.2 }, text: "Mit Nagelloch. Gleichteiler bis zuletzt: +20 % Leichen und Knochen." },
    wunderblut: { name: "Wunderblut von Wilsnack", effect: { healPct: 0.2 }, text: "Drei Hostien, die nicht aufhören zu bluten: nach einem Sieg +20 % mehr Heilung." },
    steinkugel: { name: "Kugel der Faulen Grete", effect: { gunDamagePct: 0.2 }, text: "Ein Stein, der Mauern kennt: untote Feuerwaffen +20 % Schaden." },
    ordensschwert: { name: "Schwert des Großmeisters", effect: { lichDamage: 8, undeadMr: 1 }, text: "Geschmiedet, um ihn zu töten. Es liegt gut in der Hand: Lich +8 Schaden, Untote +1 Magieresistenz." },
    vitalienbecher: { name: "Becher der Vitalienbrüder", effect: { commandLimit: 40 }, text: "Wer ihn in einem Zug leert, gehört dazu: +40 Kommando." }
  },
  ancestors: { grasbrook: "kopfloser" },
  recruitAt: { WORLDLY: ["totenpikenier", "knochenbuechser", "leichenmoerser"], CHRISTIAN: ["totenpikenier"] },
  pantheonMembers: { wattenmeer: ["middeldorp"] },
  song: { heirs: {
    teufelsmoor: { name: "Wiebke", line: "Meine Urgroßmutter sagte, du kämst durchs Wasser. Sie hatte immer recht." },
    arendsee: { name: "Gesche", line: "Der See hat eine Mühle, eine Burg und Platz für dich." },
    hameln: { name: "Lucke", line: "Hundert Jahre Atem geholt, Namenloser. Hör zu." },
    teufelsmauer: { name: "Hedwig", line: "Der Stein ist noch da. Und ich stehe darauf." },
    hexentanzplatz: { name: "Barbara", line: "Sie wollen uns jetzt verbrennen, weißt du das? Da kommst du gerade recht." },
    schierke: { name: "Katharina", line: "Setz dich. Großmutter hat erzählt, du trinkst nichts." }
  } },

  // New buildings and new stages. replace-free: stages are appended to the existing building.
  buildingStages: {
    phylactery: [{ cost: { corpses: 90, bones: 4800, souls: 20 }, days: 7, lichDeathDays: 1, command: 60, fx: { lichHp: 60 }, text: "Das zweite Herz: +60 Kommando, der Lich +60 Lebenspunkte." }],
    deadHall: [{ cost: { corpses: 60, bones: 3600, souls: 14 }, days: 6, command: 60, fx: { eliteShield: 2 }, text: "Saal der hundert Jahre: +60 Kommando, Krieger und Maschinen +2 Seelenschild." }]
  },
  buildings: {
    arsenal: { name: "Zeughaus der Toten", start: 0, requiresAny: ["landwehr", "friesack", "braunschweig", "stralsund"], requiresBuilding: { boneWorkshop: 1 }, levels: [
      { cost: { corpses: 30, bones: 1800, souls: 3 }, days: 3, produces: ["totenpikenier"], text: "Gefallene Söldner behalten ihren Spieß." },
      { cost: { corpses: 45, bones: 2700, souls: 8 }, days: 4, produces: ["knochenbuechser"], text: "Büchsen für Hände, die nicht zittern." },
      { cost: { corpses: 75, bones: 4200, souls: 14 }, days: 6, produces: ["leichenmoerser"], text: "Bronze, gegossen aus Kirchenglocken." } ] },
    bonePress: { name: "Knochenpresse", start: 0, requiresAny: ["luebeck", "rostock", "leipzig", "merseburg", "magdeburg", "alfeld"], requiresBuilding: { knowledgeAltar: 1 }, levels: [
      { cost: { corpses: 24, bones: 1800, souls: 8 }, days: 3, fx: { threatPct: -0.15 }, text: "Eigene Flugblätter: Bedrohung steigt 15 % langsamer." },
      { cost: { corpses: 40, bones: 3000, souls: 14 }, days: 5, fx: { threatPct: -0.15, knowledgePerVictory: 1 }, text: "Gelehrte im Dienst der Presse: Bedrohung weitere 15 % langsamer, +1 Wissen pro Sieg." } ] },
    ossuary: { name: "Beinhaus", start: 0, levels: [
      { cost: { corpses: 24, bones: 1200, souls: 4 }, days: 3, income: { bones: 90 }, text: "Hundert Jahre Knochen, ordentlich gestapelt: +90 Knochen pro Tag." },
      { cost: { corpses: 36, bones: 2400, souls: 8 }, days: 4, income: { corpses: 2 }, text: "Wer hier liegt, liegt nicht lange: +2 Leichen pro Tag." },
      { cost: { corpses: 60, bones: 3600, souls: 14 }, days: 6, income: { souls: 1 }, command: 60, text: "Tausend Schädel summen: +1 Seele pro Tag, +60 Kommando." } ] }
  },
  unitGroups: { guns: ["knochenbuechser", "leichenmoerser"], bone: ["knochenbuechser"], flesh: ["totenpikenier"], ranged: ["knochenbuechser", "leichenmoerser"], leaders: ["kopfloser"], pikes: ["totenpikenier"] },
  groupNames: { guns: "Feuerwaffen", pikes: "Spießknechte" },
  researchSlots: {
    ar1: "Wofür stehen die Spieße?", ar2: "Womit laden die Toten?", ar3: "Was wirft der Mörser?",
    bp1: "Was steht auf dem Flugblatt?", bp2: "Wer liest mit?",
    os1: "Wie werden die Knochen gelagert?", os2: "Wem gehören die Schädel?",
    ph3: "Was tut das zweite Herz?", dh3: "Wer führt die Hundertjährigen?"
  },
  upgrades: [
    { id: "pikeWall", slot: "ar1", building: "arsenal", level: 1, name: "Igel", group: "pikes", trait: "GUARD", cost: { corpses: 30, bones: 1800 }, text: "Spießknechte decken ihre Nachbarn: Wer neben ihnen steht, erleidet 25 % weniger Schaden." },
    { id: "pikePush", slot: "ar1", building: "arsenal", level: 1, name: "Gewalthaufen", group: "pikes", trait: "SWARM", damagePct: 0.15, cost: { corpses: 45, bones: 1200 }, noise: 1, price: "Trommeln und Tritt, Lautstärke +1.", text: "Spießknechte kämpfen als Schwarm und mit +15 % Schaden." },
    { id: "cornedPowder", slot: "ar2", building: "arsenal", level: 2, name: "Gekörntes Pulver", group: "guns", damagePct: 0.25, cost: { bones: 3000, souls: 6 }, scent: 1, price: "Schwefel, Geruch +1.", text: "Feuerwaffen +25 % Schaden." },
    { id: "boneCartridge", slot: "ar2", building: "arsenal", level: 2, name: "Knochenpatronen", group: "guns", fx: { gunReload: 0.35 }, cost: { bones: 3600, souls: 8 }, text: "Fertige Ladungen: Nach jedem Schuss ist die Waffe mit 35 % Wahrscheinlichkeit sofort wieder geladen." },
    { id: "plagueShot", slot: "ar3", building: "arsenal", level: 3, name: "Pestkugeln", group: "guns", fx: { gunPoison: 6 }, cost: { corpses: 90, souls: 10 }, scent: 2, price: "Man riecht es meilenweit, Geruch +2.", text: "Schüsse vergiften ihr Ziel (3 Züge)." },
    { id: "wallBreaker", slot: "ar3", building: "arsenal", level: 3, name: "Mauerbrecher", group: "guns", range: 1, damagePct: 0.1, cost: { bones: 5400, souls: 8 }, text: "Feuerwaffen +1 Reichweite, +10 % Schaden." },
    { id: "sheetFear", slot: "bp1", building: "bonePress", level: 1, name: "Schreckensbilder", group: "all", fx: { dreadPct: 0.1 }, cost: { bones: 2400, souls: 10 }, text: "Jeder kennt sein Gesicht: In den ersten drei Runden richten die Lebenden 10 % weniger Schaden an." },
    { id: "sheetLies", slot: "bp1", building: "bonePress", level: 1, name: "Falsche Nachrichten", group: "all", fx: { threatPct: -0.2 }, cost: { bones: 2400, souls: 8 }, text: "„Der Lich ist tot“, schwarz auf weiß: Bedrohung steigt weitere 20 % langsamer." },
    { id: "readScholars", slot: "bp2", building: "bonePress", level: 2, name: "Die Gelehrten", group: "all", fx: { abilityPct: 0.15 }, cost: { souls: 16, corpses: 20 }, text: "Fähigkeiten +15 % Wirkung." },
    { id: "readPoor", slot: "bp2", building: "bonePress", level: 2, name: "Die Armen", group: "all", fx: { desertPct: 0.1 }, cost: { souls: 14, corpses: 30 }, text: "Mancher Bauer geht lieber nach Hause: Besatzungen sind 10 % kleiner." },
    { id: "sortedBones", slot: "os1", building: "ossuary", level: 1, name: "Nach Größe sortiert", group: "bone", hpPct: 0.15, ini: 1, cost: { bones: 3000 }, text: "Knochen-Untote +15 % Lebenspunkte, +1 Initiative." },
    { id: "piledBones", slot: "os1", building: "ossuary", level: 1, name: "Einfach gestapelt", group: "all", fx: { lootBonesPct: 0.3, lootCorpsesPct: 0.15 }, cost: { bones: 2400 }, text: "+30 % Knochen und +15 % Leichen aus Kämpfen." },
    { id: "paintedSkulls", slot: "os2", building: "ossuary", level: 2, name: "Bemalte Schädel", group: "all", fx: { soulsPerVictory: 2 }, cost: { corpses: 40, souls: 8 }, text: "Jeder Schädel bekommt seinen Namen zurück und dient dafür: +2 Seelen pro Sieg." },
    { id: "namelessSkulls", slot: "os2", building: "ossuary", level: 2, name: "Namenlose", group: "all", fx: { fodderDamagePct: 0.15, fodderHpPct: 0.1 }, cost: { corpses: 40, souls: 6 }, text: "Billige Untote +15 % Schaden, +10 % Lebenspunkte." },
    { id: "secondBeat", slot: "ph3", building: "phylactery", level: 4, name: "Zweiter Schlag", group: "lich", lichDamage: 10, lichShield: 25, cost: { souls: 24, bones: 5400 }, text: "Der Lich +10 Schaden, +25 Seelenschild." },
    { id: "lentHeart", slot: "ph3", building: "phylactery", level: 4, name: "Geliehenes Herz", group: "lich", fx: { regenPct: 0.04 }, cost: { souls: 24, corpses: 60 }, text: "Alle Untoten heilen jeden Zug 4 % ihrer Lebenspunkte." },
    { id: "oldNames", slot: "dh3", building: "deadHall", level: 3, name: "Alte Namen", group: "leaders", hpPct: 0.2, damagePct: 0.2, cost: { corpses: 60, souls: 14 }, text: "Anführer und Elite +20 % Lebenspunkte und Schaden." },
    { id: "newNames", slot: "dh3", building: "deadHall", level: 3, name: "Junge Hauptleute", group: "all", ini: 1, fx: { commandLimit: 40 }, cost: { corpses: 60, souls: 14 }, text: "Alle Untoten +1 Initiative, +40 Kommando." }
  ],
  // New paths of the Lich and a fifth step for the old ones.
  skills: {
    pulver: { name: "Pulver", icon: "✹", text: "Die Waffen der Lebenden in toten Händen.", steps: [
      { id: "pu1", name: "Trockenes Pulver", text: "Untote Feuerwaffen +15 % Schaden.", fx: { gunDamagePct: 0.15 } },
      { id: "pu2", name: "Donnerschlag", text: "Schüsse verlangsamen das Ziel (−2 Bewegung, 1 Zug).", fx: { gunSlow: 1 } },
      { id: "pu3", name: "Ruhige Hand", text: "Alle untoten Fernkämpfer +1 Reichweite.", fx: { rangedRange: 1 } },
      { id: "pu4", name: "Salve", text: "Nach jedem Schuss sind Feuerwaffen mit 40 % Wahrscheinlichkeit sofort wieder geladen.", fx: { gunReload: 0.4 } } ] },
    legende: { name: "Legende", icon: "❧", text: "Hundert Jahre Gerüchte: Furcht als Waffe.", steps: [
      { id: "le1", name: "Alte Lieder", text: "Die Bedrohung steigt 20 % langsamer.", fx: { threatPct: -0.2 } },
      { id: "le2", name: "Kein Ammenmärchen", text: "In den ersten drei Runden richten die Lebenden 10 % weniger Schaden an.", fx: { dreadPct: 0.1 } },
      { id: "le3", name: "Sie gehen von selbst", text: "Besatzungen sind 10 % kleiner.", fx: { desertPct: 0.1 } },
      { id: "le4", name: "Der Knochenkönig", text: "Furcht hält den ganzen Kampf an; +2 Seelen pro Sieg.", fx: { dreadLong: 1, soulsPerVictory: 2 } } ] },
    ahnen: { name: "Alter", icon: "⌛", text: "Er ist älter als ihre Fürsten, ihre Städte und ihr Gott.", steps: [
      { id: "ah1", name: "Dreitausend und eins", text: "Der Lich +60 Lebenspunkte.", fx: { lichHp: 60 } },
      { id: "ah2", name: "Alle, die je fielen", text: "+75 Kommando.", fx: { commandLimit: 75 } },
      { id: "ah3", name: "Vergessene Worte", text: "Lich und Zauberer +2 Energie, +1 Energie je Zug.", fx: { energy: 2, energyRegen: 1 } },
      { id: "ah4", name: "Zeit heilt", text: "Alle Untoten heilen jeden Zug 5 % ihrer Lebenspunkte.", fx: { regenPct: 0.05 } } ] }
  },
  skillSteps: {
    schatten: { id: "sh5", name: "Hundert Jahre Stille", text: "Alle Untoten noch einmal leiser (Lautstärke −1), Überraschungsschläge +25 %.", fx: { noise: -1, surprisePct: 0.25 } },
    flut: { id: "fl5", name: "Wüstungen", text: "+100 Kommando, +15 % Leichen aus Kämpfen.", fx: { commandLimit: 100, lootCorpsesPct: 0.15 } },
    auslese: { id: "au5", name: "Meisterwerk", text: "Krieger und Maschinen +10 % Lebenspunkte und Schaden.", fx: { eliteHpPct: 0.1, eliteDamagePct: 0.1 } },
    hexerei: { id: "hx5", name: "Gedruckte Formeln", text: "Fähigkeiten +20 % Wirkung.", fx: { abilityPct: 0.2 } },
    eile: { id: "ei5", name: "Neue Straßen", text: "Die Armee reist 25 % schneller.", fx: { travelPct: 0.25 } },
    bollwerk: { id: "bo5", name: "Bastion", text: "Alle Untoten erleiden weitere 5 % weniger Schaden, +5 % Lebenspunkte.", fx: { damageTakenPct: -0.05, undeadHpPct: 0.05 } }
  },

  introText: `<p>Mai 1471. Hundert Jahre hat er geschlafen, und niemand hat ihn vermisst. Die Heide ist grün geworden, die Städte sind höher, und Kinder lachen über den Knochenkönig.</p>
    <p>Auf dem Brocken brennt wieder ein Feuer. Unter dem Wilseder Berg reißen Wurzeln.</p>`,
  // First slide of the intro when the Lich died by his own name in the round before.
  introNamed: "Er war tot, diesmal wirklich. Aber ein Name ist etwas, das man rufen kann. Die Enkelinnen des Mädchens zündeten auf dem Brocken ein Feuer an, und eine von ihnen, die ihn hätte hüten sollen, sang ihn mit.",
  // Scenes that replace those of 1371 (same key) or are new. Places get theirs from the text files.
  story: {
    intro: { on: "start", title: "Hundert Jahre später", slides: [
      { img: "e1471_intro_brocken.jpg", title: "Das Feuer", text: "Ein Mädchen hatte in die Asche geblasen, damals. Sie wurde alt, bekam Töchter und lehrte sie ein Lied mit sieben Strophen. Im Mai 1471 zündeten deren Enkelinnen auf dem Brocken wieder ein Feuer an." },
      { img: "e1471_intro_huegelgrab.jpg", title: "Das Hügelgrab", text: "Man sieht es weit. Man sieht es bis in die Heide, wo ein Hügel liegt, mit Birken bewachsen, auf dem seit Menschengedenken kein Schaf mehr grast." },
      { img: "e1471_intro_erwachen.jpg", title: "Das Erwachen", text: "Er hatte geschworen zu schlafen, solange es dunkel bleibt. Nun war es hell. Er richtete sich auf, und hundert Jahre Wurzeln rissen wie morsche Seile." },
      { img: "e1471_intro_heide.jpg", title: "Hundert Jahre", text: "Das Land hatte ihn vergessen und war groß geworden dabei. Türme aus Backstein. Schiffe mit drei Masten. Mühlen, die sich drehten. So viele Menschen, dachte er. So viele." } ] },
    firstConquest: { on: "firstConquest", title: "Die erste Ernte", slides: [
      { img: "e1471_erste_ernte.jpg", title: "Die erste Ernte", text: "Manches bleibt, wie es war. Am Morgen zogen die Toten die Toten aus den Häusern, und wer es sah, hielt es für eine alte Geschichte." },
      { img: "e1471_flugblatt.jpg", title: "Das Flugblatt", text: "Aber diesmal schrieb einer es auf. Er setzte Blei an Blei, zog am Hebel, und am Abend gab es den Knochenkönig hundertmal, noch feucht." },
      { img: "e1471_flugblatt_markt.jpg", title: "Die Nachricht", text: "Früher ging eine Nachricht so schnell wie ein Pferd. Jetzt ging sie so schnell wie viele Pferde. Wer nicht lesen konnte, verstand das Bild." } ] },
    clergy: { on: "battle", type: "CHRISTIAN", title: "Heiliger Boden", slides: [
      { img: "e1471_heiliges_licht.jpg", title: "Heiliger Boden", text: "Das Licht brennt noch wie damals. Hundert Jahre Ablasshandel haben ihm nicht geschadet, was selbst den Priester überrascht." } ] },
    walls: { on: "battle", type: "WORLDLY", minSize: 32, title: "Feuer und Rauch", slides: [
      { img: "e1471_sturmleitern.jpg", title: "Vor den Mauern", text: "Mauern kannte er. Leitern aus Gebein, heißes Wasser, Geschrei: Es war beinahe wie zu Hause." },
      { img: "e1471_handbuechse.jpg", title: "Feuer und Rauch", text: "Dann hielt einer ein Rohr über die Zinne und eine Lunte daran. Es donnerte bei klarem Himmel, und ein Skelett, das dreitausend Jahre gehalten hatte, war weg." } ] },
    finale_name: { on: "ending", at: "name", title: "Zweimal gestorben", slides: [
      { img: "e1471_finale_name.jpg", title: "Zweimal gestorben", text: "Er sagte seinen Namen, leise, wie man ein Licht ausmacht. Der Wind nahm den Staub mit über den Rand des Gipfels. In einer Druckerei in Lübeck setzte jemand das Wort „Ende“, sah es lange an und nahm es wieder heraus." } ] },
    cmd_kopfloser: { on: "commander", at: "kopfloser", title: "Der Kopflose", slides: [
      { img: "e1471_kommandeur_kopfloser.jpg", title: "Der Kopflose vom Grasbrook", text: "Man hatte ihm versprochen, alle freizulassen, an denen er ohne Kopf vorbeiginge. Er kam bis zum elften, dann stellte ihm der Henker ein Bein. Die anderen köpften sie trotzdem. Seitdem hat er mit den Lebenden etwas zu besprechen, und es stört ihn nicht, dass er nicht sprechen kann." } ] },
    art_wachbuch: { on: "artifact", at: "wachbuch", title: "Das Wachbuch", slides: [{ img: "e1471_artefakt_wachbuch.jpg", title: "Das Wachbuch des Ordens", text: "Sechsunddreißigtausend Einträge, jede Nacht einer. „Nichts.“ „Nichts.“ „Nichts.“ Der letzte ist länger." }] },
    art_stoertebeker_schaedel: { on: "artifact", at: "stoertebeker_schaedel", title: "Der Schädel", slides: [{ img: "e1471_artefakt_schaedel.jpg", title: "Störtebekers Schädel", text: "Der Nagel sitzt noch. Der Schädel grinst wie alle Schädel, aber man hat das Gefühl, dieser meint es so." }] },
    art_wunderblut: { on: "artifact", at: "wunderblut", title: "Das Wunderblut", slides: [{ img: "e1471_artefakt_wunderblut.jpg", title: "Das Wunderblut von Wilsnack", text: "Drei Hostien in Kristall, und sie bluten. Gelehrte haben bewiesen, dass es Betrug ist. Der Lich hielt einen Finger daran. Es war warm." }] },
    art_steinkugel: { on: "artifact", at: "steinkugel", title: "Die Kugel", slides: [{ img: "e1471_artefakt_steinkugel.jpg", title: "Kugel der Faulen Grete", text: "Ein runder Stein, so schwer wie ein Ochse. Er hat nur einmal in seinem Leben etwas getan, aber das gründlich. Der Lich versteht das." }] },
    art_ordensschwert: { on: "artifact", at: "ordensschwert", title: "Das Schwert", slides: [{ img: "e1471_artefakt_ordensschwert.jpg", title: "Schwert des Großmeisters", text: "Vier Generationen haben daran geschliffen, für einen einzigen Hieb. Er kam ein wenig zu spät. Der Lich steckte es ein und fand, man solle gute Arbeit nicht liegen lassen." }] },
    art_vitalienbecher: { on: "artifact", at: "vitalienbecher", title: "Der Becher", slides: [{ img: "e1471_artefakt_vitalienbecher.jpg", title: "Becher der Vitalienbrüder", text: "Vier Liter, in einem Zug: Wer das konnte, durfte mitfahren. Die Toten kippen ihn der Reihe nach. Es läuft unten wieder heraus, aber der Wille zählt." }] },
    guns: { on: "battle", faction: "ASKANIER", type: "WORLDLY", title: "Die Feldschlange", slides: [
      { img: "e1471_feldschlange.jpg", title: "Die Feldschlange", text: "Die Hohenzollern sprechen wenig und lassen ihre Rohre reden. Vierzehn Fuß Mauer haben sie einmal umgeschossen. Nun zielen sie tiefer." } ] },
    pikes: { on: "battle", faction: "DITHMARSCHEN", title: "Der Haufen", slides: [
      { img: "e1471_pikenhaufen.jpg", title: "Der Haufen", text: "Keine Ritter, keine Fahnen, keine Trompeten. Nur Bauern, Schulter an Schulter, und vor ihnen ein Wald aus Spießen. Sie wichen nicht. Das war neu." } ] },
    order: { on: "battle", faction: "ORDEN", title: "Asche", slides: [
      { img: "e1471_orden_scheiterhaufen.jpg", title: "Asche", text: "Sie verbrennen, was sie finden, jeden Knochen einzeln, und schreiben auf, wie lange es dauert. Es sind keine Fanatiker. Es sind Leute mit einer Liste." } ] },
    lichDeath: { on: "lichDeath", title: "Das Phylakterium", slides: [
      { img: "e1471_phylakterium.jpg", title: "Das Phylakterium", text: "Er fiel. Das Gefäß im Hügelgrab summte, Staub hob sich, Knochen rückten zusammen. Es ging schneller als früher. Man bekommt Übung." } ] },
    firstRaid: { on: "firstRaid", title: "Die Lebenden", slides: [
      { img: "e1471_scheiterhaufen.jpg", title: "Die Lebenden", text: "Sie wissen noch, wie es geht. Holz, Pech, ein Reiter, der nicht wegsieht. Im Turm hängt schon wieder jemand eine Glocke auf." } ] },
    alliance: { on: "alliance", title: "Das Bündnis", slides: [
      { img: "e1471_buendnis.jpg", title: "Das Bündnis", text: "Bischof, Herzog und Kaufmann saßen an einem Tisch und fanden, dass es billiger sei, sich zu vertragen. Der Kaufmann hatte es ausgerechnet." } ] },
    pantheonFall: { on: "pantheonFall", title: "Die Ley-Linien", slides: [
      { img: "e1471_ley_knoten.jpg", title: "Die Ley-Linien", text: "Die alten Mächte sind dünner geworden, aber ihre Adern liegen noch im Boden. Als er die Hände hob, wurden sie hell." } ] },
    hunter: { on: "hunter", title: "Der Orden vom Grabe", slides: [
      { img: "e1471_orden.jpg", title: "Der Orden vom Grabe", text: "Sie haben das leere Grab gefunden. Zwölf schwarze Mäntel, ein Kreuz, eine Truhe. Sie reiten nicht, um eine Stadt zu retten. Sie reiten ihm nach." } ] },
    arsenal: { on: "arsenal", title: "Die neuen Toten", slides: [
      { img: "e1471_untoter_landsknecht.jpg", title: "Die neuen Toten", text: "Sie standen auf, wie sie gefallen waren, mit bunten Ärmeln und langen Spießen. Einer fragte nach seinem Sold. Der Lich fand das bemerkenswert." } ] },
    rungholt: { on: "battle", at: "rungholt", title: "Rungholt", slides: [{ img: "e1471_rungholt.jpg", title: "Rungholt", text: "Der Schlick hat sich geschlossen. Eine Glocke schaut noch heraus, und wenn die Flut kommt, schlägt sie an, einmal, wie jemand, der höflich hustet." }] },
    hamburg: { on: "battle", at: "hamburg", title: "Hamburg", slides: [{ img: "e1471_hamburg.jpg", title: "Der Hafen von Hamburg", text: "Der Nachtwächter von Hamburg hat eine Knarre aus Holz und eine Frau, die ihm nichts glaubt. In dieser Nacht drehte er die Knarre, bis sie brach." }] },
    lueneburg: { on: "battle", at: "lueneburg", title: "Lüneburg", slides: [{ img: "e1471_lueneburg.jpg", title: "Lüneburg", text: "Vom Kalkberg aus sah er auf die Stadt, die ihn einst geweckt hatte. Sie rauchte, sie roch nach Salz und Geld. Sie hatte keine Ahnung, wem sie das alles verdankte." }] },
    magdeburg: { on: "battle", at: "magdeburg", title: "Magdeburg", slides: [{ img: "e1471_magdeburg.jpg", title: "Der Dom zu Magdeburg", text: "Der Engel über dem Dom hatte sich nicht verändert. Der Lich auch nicht. Sie sahen einander an wie zwei alte Männer, die denselben Prozess führen." }] },
    kyffhaeuser: { on: "battle", at: "kyffhaeuser", title: "Kyffhäuser", slides: [{ img: "e1471_kyffhaeuser.jpg", title: "Im Berg", text: "Der Kaiser schlief. Der Bart lag auf dem Boden wie ein Hund. „Ist es Zeit?“, fragte er im Schlaf. Nein, sagte der Lich. Es ist nur spät." }] },
    spreewald: { on: "battle", at: "spreewald", title: "Spreewald", slides: [{ img: "e1471_spreewald.jpg", title: "Der Schlangenkönig", text: "Die Krone ist kleiner als die letzte, der König nicht. Er hob den Kopf aus dem Fließ und roch ihn wieder, den Mann ohne Geruch von Leben." }] },
    brocken: { on: "battle", at: "brocken", title: "Der Brocken", slides: [
      { img: "e1471_brocken.jpg", title: "Der Brocken", text: "Sieben Frauen, ein Feuer, dasselbe Lied. Er kannte jede Strophe. Er hätte mitsingen können." } ] },
    erinnerung_1: { on: "memory", conquests: 6, title: "Der Schwur", slides: [
      { img: "e1471_orden_schwur.jpg", title: "Der Schwur", text: "Während der Lich schlief, stiegen vier Männer in sein Hügelgrab und fanden seine zerbrochene Krone. Sie legten die Hände darauf und schworen: Steht er wieder auf, vernichten wir ihn. Ihre Söhne schworen dasselbe, dann deren Söhne. So entstand der Orden vom Grabe. Der Lich war beinahe gerührt. Hundert Jahre lang hatte jemand auf ihn gewartet." } ] },
    erinnerung_2: { on: "memory", conquests: 18, title: "Der Totentanz", slides: [
      { img: "e1471_totentanz.jpg", title: "Der Totentanz", text: "In einer Kirche malte einer die Toten an die Wand, wie sie tanzen, mit Papst, mit König, mit Bauer. Er hatte nie einen gesehen. Der Lich stand hinten in der Tür und sah eine Weile zu. Die Knie, dachte er, stimmen nicht." } ] },
    erinnerung_3: { on: "memory", conquests: 35, title: "Die Hexenkönigin", slides: [
      { img: "e1471_enkelin.jpg", title: "Die Hexenkönigin", text: "Sie hat rotes Haar und das Mädchen in den Augen, das einst in die Asche blies. Sie hält die Glut in der bloßen Hand. „Ich weiß, wie du heißt“, sagt sie ins Feuer. „Großmutter hat es mir gesagt, damit ich es nie laut sage.“" } ] },
    finale: { on: "finale", title: "Der Gipfel", slides: [
      { img: "e1471_gipfel.jpg", title: "Der Gipfel", text: "Wieder Asche, wieder Stille, wieder ein Kranz aus Zweigen auf dem Boden. Er hob ihn auf. Er war sehr leicht." } ] },
    finale_schlaf: { on: "ending", at: "silence", title: "Die letzte Glut", slides: [
      { img: "e1471_schatten.jpg", title: "Der lange Schatten", text: "Er ging heim, quer durch ein leeres Land, und sein Schatten reichte bis zum Meer. In den Druckereien lagen die Lettern noch gesetzt, das nächste Blatt, das keiner mehr zog." },
      { img: "e1471_letzte_glut.jpg", title: "Die letzte Glut", text: "Auf dem Brocken kniete ein kleines Mädchen und blies. Man hätte es ihr verbieten müssen. Aber es war niemand mehr da, und ihr war kalt." } ] }
  }
};
