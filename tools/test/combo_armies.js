// Armeen für combos.js: Einheiten (Anteil am Kommando; Anführer je einer), passende Forschung und zwei Pfad-Paare zur Wahl.
const BASE = { bw1: 'sharpBones', bw2: 'bracedJoints', bw3: 'boneSights', cp1: 'limePitch', cp2: 'rotBite', cp3: 'rampantFlesh', sk1: 'hungrySouls', sk2: 'coldFlame', dh1: 'deadBanner', dh2: 'forcedMarch', ka1: 'forbidden', ka2: 'windLore', ph1: 'soulAnchor', ph2: 'crownOfDust' };
const army = (units, paths, answers = {}) => ({ units, paths, research: Object.values({ ...BASE, ...answers }) });
const SWARM = { cp2: 'packInstinct' }, MAGIC = { ph1: 'soulWell', bw3: 'longSinews' }, FAST = { bw2: 'lightFrames' }, STEADY = { dh2: 'ironDiscipline', cp3: 'stitched' };
const ELITE = [['auslese', 'bollwerk'], ['bollwerk', 'eile']], MASS = [['flut', 'bollwerk'], ['bollwerk', 'eile']], QUICK = [['eile', 'auslese'], ['bollwerk', 'eile']], SPELL = [['hexerei', 'bollwerk'], ['auslese', 'bollwerk']], SHOOT = [['bollwerk', 'eile'], ['flut', 'bollwerk']];
exports.ARMIES = {
  // one kind of unit only
  'nur Lich': army({}, ELITE),
  'nur Skelette': army({ skelett: 1 }, MASS), 'nur Zombies': army({ zombie: 1 }, MASS, SWARM), 'nur Ghule': army({ ghul: 1 }, MASS), 'nur Leichenhunde': army({ leichenhund: 1 }, MASS, SWARM),
  'nur Bogenschützen': army({ bogner: 1 }, SHOOT), 'nur Schleuderer': army({ schleuderer: 1 }, SHOOT), 'nur Knochenschützen': army({ knochenschuetze: 1 }, SHOOT), 'nur Ballisten': army({ knochenballiste: 1 }, ELITE),
  'nur Gruftwächter': army({ gruftwaechter: 1 }, ELITE), 'nur Todesritter': army({ todesritter: 1 }, ELITE), 'nur Fleischriesen': army({ fleischriese: 1 }, ELITE), 'nur Moorleichen': army({ moorleiche: 1 }, ELITE), 'nur Wasserleichen': army({ wasserleiche: 1 }, ELITE), 'nur Knochendrachen': army({ knochendrache: 1 }, ELITE),
  'nur Nachzehrer': army({ nachzehrer: 1 }, QUICK), 'nur Knochenreiter': army({ knochenreiter: 1 }, QUICK), 'nur Totenjäger': army({ totenjaeger: 1 }, QUICK), 'nur Geister': army({ geist: 1 }, QUICK), 'nur Totenlichter': army({ totenlicht: 1 }, MASS),
  'nur Knochenhexer': army({ knochenhexer: 1 }, SPELL, MAGIC), 'nur Grabdruidinnen': army({ grabdruidin: 1 }, SPELL, MAGIC),
  // mixed armies
  'Startheer groß': army({ ghul: 3, skelett: 2 }, MASS),
  'Knochenschwarm mit Trommel': army({ skelett: 6, bogner: 2, knochentrommler: 0.5 }, MASS), 'Horde': army({ skelett: 3, zombie: 3, ghul: 2, knochentrommler: 0.5, seuchenvogt: 1 }, MASS, SWARM), 'Zombiewall mit Schützen': army({ zombie: 4, bogner: 3, seuchenvogt: 1 }, MASS, SWARM),
  'Hunde und Ghule': army({ leichenhund: 3, ghul: 3, seuchenvogt: 1 }, MASS, SWARM),
  'Todesritter und Knochenschützen': army({ todesritter: 3, knochenschuetze: 2 }, ELITE), 'Todesritter und Riesen': army({ todesritter: 1, fleischriese: 1 }, ELITE), 'Riesen und Ballisten': army({ fleischriese: 2, knochenballiste: 1 }, ELITE), 'Riesen und Knochenschützen': army({ fleischriese: 3, knochenschuetze: 2 }, ELITE), 'Riesen und Heilerinnen': army({ fleischriese: 4, gefallene_schwester: 1 }, ELITE),
  'Belagerung': army({ todesritter: 2, knochenballiste: 2, knochenschuetze: 1 }, ELITE), 'Drache und Todesritter': army({ knochendrache: 1, todesritter: 2 }, ELITE),
  'Bollwerk': army({ gruftwaechter: 3, todesritter: 2, bogner: 2, gruftfuerst: 1 }, ELITE, STEADY), 'Gruftwächter und Knochenschützen': army({ gruftwaechter: 1, knochenschuetze: 1, gruftfuerst: 1 }, ELITE, STEADY), 'Sumpf': army({ moorleiche: 2, wasserleiche: 2, grabdruidin: 1 }, ELITE),
  'Reiterei': army({ knochenreiter: 2, leichenhund: 1, totenjaeger: 1 }, QUICK, FAST), 'Reiter und Schützen': army({ knochenreiter: 3, knochenschuetze: 2 }, QUICK),
  'Nachtschar': army({ nachzehrer: 3, geist: 2, leichenhund: 1, nachtvogt: 1 }, QUICK), 'Geister und Lichter': army({ geist: 3, totenlicht: 1 }, QUICK),
  'Hexenzirkel': army({ knochenhexer: 3, grabdruidin: 2, gefallene_schwester: 1, nekromant: 1 }, SPELL, MAGIC), 'Hexer hinter Gruftwächtern': army({ gruftwaechter: 1, knochenhexer: 1, nekromant: 1 }, SPELL, MAGIC), 'Hexer hinter Todesrittern': army({ todesritter: 1, knochenhexer: 1, nekromant: 1 }, SPELL, MAGIC),
  'Schützenlinie': army({ knochenschuetze: 3, schleuderer: 1, zombie: 1 }, SHOOT), 'Bunt gemischt': army({ ghul: 2, skelett: 2, knochenschuetze: 2, todesritter: 3, gefallene_schwester: 1, nekromant: 1 }, ELITE)
};
