// =============================================================================
// Movements of the figures with limbs (Rig). A clip is a list of [time, pose]; what a pose does not name stands at rest.
// Channels: <bone>.x/.y/.z turn (radians, figure looks along +z, y up, right hand at -x), .px/.py/.pz shift (metres),
// .s size (-1 = gone). Special: string.k = bowstring let go (0..1), aimR.*/aimL.* = shift of a hand, the arm follows,
// aimR.k = the hand goes with the string.
// =============================================================================
const RIG_CLIPS = {
  slash: { hit: 0.34, keys: [[0, {}],
    [0.24, { 'shoulderR.x': -1.9, 'chest.y': -0.4, 'chest.x': -0.14, 'shoulderL.x': -0.35, 'legR.x': 0.12, 'kneeR.x': 0.15, 'hip.py': -0.02 }],
    [0.34, { 'shoulderR.x': -0.75, 'elbowR.x': 0.45, 'wristR.x': 1.0, 'chest.y': 0.45, 'chest.x': 0.3, 'head.x': -0.2, 'shoulderL.x': 0.4, 'legL.x': -0.4, 'kneeL.x': 0.35, 'legR.x': 0.35, 'hip.py': -0.05 }],
    [0.46, { 'shoulderR.x': -0.3, 'elbowR.x': 0.4, 'wristR.x': 1.1, 'chest.y': 0.55, 'chest.x': 0.34, 'head.x': -0.2, 'shoulderL.x': 0.4, 'legL.x': -0.4, 'kneeL.x': 0.35, 'legR.x': 0.35, 'hip.py': -0.05 }],
    [0.8, {}]] },
  bow: { hit: 0.14, keys: [[0, {}], [0.11, { 'aimR.pz': -0.03 }],
    [0.15, { 'string.k': 1, 'arrow.s': -1, 'aimR.pz': -0.1, 'aimR.px': -0.03 }],
    [0.5, { 'string.k': 1, 'arrow.s': -1, 'aimR.px': -0.05, 'aimR.py': 0.13, 'aimR.pz': -0.26, 'head.y': 0.15 }],
    [0.62, { 'string.k': 1, 'arrow.s': -1, 'aimR.px': -0.05, 'aimR.py': 0.17, 'aimR.pz': -0.24, 'head.y': 0.15 }],
    [0.9, { 'string.k': 1, 'arrow.s': -0.01, 'aimR.k': 1 }], [1.4, {}]] },
  crossbow: { hit: 0.14, keys: [[0, {}], [0.12, { 'chest.x': 0.05 }],
    [0.17, { 'weapon.pz': -0.07, 'weapon.x': -0.16, 'chest.x': -0.12, 'head.x': 0.06 }], [0.45, {}],
    [0.75, { 'weapon.x': 0.7, 'weapon.py': -0.1, 'chest.x': 0.22, 'head.x': 0.2 }],
    [0.95, { 'weapon.x': 0.7, 'weapon.py': -0.1, 'chest.x': 0.26, 'head.x': 0.25, 'aimR.pz': 0.1, 'aimR.py': 0.04 }],
    [1.25, { 'weapon.x': 0.7, 'weapon.py': -0.1, 'chest.x': 0.18, 'head.x': 0.2 }], [1.6, {}]] },
  sling: { hit: 0.72, keys: [[0, {}],
    [0.3, { 'sling.y': 6.283, 'chest.y': -0.15 }], [0.6, { 'sling.y': 12.566, 'chest.y': -0.4, 'chest.x': -0.12, 'shoulderR.x': -0.3, 'legL.x': -0.2 }],
    [0.72, { 'sling.y': 12.566, 'sling.x': 0.7, 'shoulderR.x': 0.95, 'chest.y': 0.4, 'chest.x': 0.28, 'head.x': -0.2, 'legL.x': -0.3, 'kneeL.x': 0.25, 'legR.x': 0.25 }],
    [0.74, { 'sling.y': 12.566, 'sling.x': 0.8, 'bullet.s': -1, 'shoulderR.x': 1.1, 'chest.y': 0.45, 'chest.x': 0.3, 'head.x': -0.2, 'legL.x': -0.3, 'kneeL.x': 0.25, 'legR.x': 0.25 }],
    [1.1, { 'sling.y': 12.566, 'sling.x': 0.3, 'bullet.s': -1, 'shoulderR.x': 0.3, 'chest.x': 0.1, 'shoulderL.y': -0.5 }], [1.5, { 'sling.y': 12.566 }]] },
  thrust: { hit: 0.42, keys: [[0, {}],
    [0.28, { 'wristR.x': 1.3, 'shoulderR.x': 0.45, 'elbowR.x': -0.25, 'chest.y': -0.35, 'shoulderL.x': -0.9, 'elbowL.x': -0.6, 'legR.x': 0.1 }],
    [0.42, { 'wristR.x': 1.25, 'shoulderR.x': -1.0, 'elbowR.x': 0.85, 'chest.y': 0.4, 'chest.x': 0.18, 'head.x': -0.1, 'shoulderL.x': 0.5, 'legL.x': -0.45, 'kneeL.x': 0.4, 'legR.x': 0.4, 'hip.py': -0.06 }],
    [0.54, { 'wristR.x': 1.22, 'shoulderR.x': -0.95, 'elbowR.x': 0.85, 'chest.y': 0.4, 'chest.x': 0.18, 'head.x': -0.1, 'shoulderL.x': 0.5, 'legL.x': -0.45, 'kneeL.x': 0.4, 'legR.x': 0.4, 'hip.py': -0.06 }], [1.0, {}]] },
  gun: { hit: 0.3, keys: [[0, {}], [0.29, { 'chest.x': 0.06, 'head.x': 0.05 }],
    [0.36, { 'weapon.pz': -0.13, 'weapon.x': -0.42, 'chest.x': -0.28, 'head.x': 0.05, 'legR.x': 0.2, 'kneeL.x': 0.1 }], [0.8, {}],
    [1.1, { 'weapon.x': -0.9, 'weapon.py': -0.12, 'chest.x': 0.1, 'head.x': 0.15 }], [1.35, { 'weapon.x': -0.9, 'weapon.py': -0.16, 'chest.x': 0.18, 'head.x': 0.2, 'aimL.pz': -0.05, 'aimL.py': 0.05 }], [1.8, {}]] },
  cast: { hit: 0.44, keys: [[0, {}],
    [0.3, { 'shoulderR.x': -0.55, 'elbowR.x': -0.25, 'wristR.x': 0.8, 'chest.x': -0.12, 'chest.y': 0.2, 'shoulderL.x': 0.35, 'elbowL.x': -0.4, 'head.x': -0.1, 'orb.s': 0.5 }],
    [0.44, { 'shoulderR.x': -0.6, 'wristR.x': 0.55, 'chest.x': 0.25, 'chest.y': -0.3, 'shoulderL.x': -0.75, 'elbowL.x': 0.35, 'orb.s': -0.6 }],
    [0.6, { 'shoulderR.x': -0.55, 'wristR.x': 0.5, 'chest.x': 0.25, 'chest.y': -0.3, 'shoulderL.x': -0.7, 'elbowL.x': 0.3, 'orb.s': -0.6 }], [1.1, {}]] },
  roll: { hit: 0, keys: [[0, {}], ...Array.from({ length: 10 }, (_, i) => [0.07 + i * 0.1, i % 2 ? { 'elbowR.x': -0.5, 'elbowL.x': 0.1, 'head.x': 0.15 } : { 'elbowL.x': -0.5, 'elbowR.x': 0.1, 'head.x': 0.05 }]), [1.15, {}]] },
  flinch: { hit: 0, keys: [[0, {}], [0.08, { 'chest.x': -0.3, 'head.x': -0.25, 'shoulderR.x': 0.25, 'shoulderL.x': 0.25, 'kneeL.x': 0.2, 'hip.py': -0.03 }], [0.32, {}]] },
  collapse: { hit: 0, keys: [[0, {}], [0.3, { 'chest.x': 0.5, 'head.x': 0.6, 'legL.x': -0.8, 'kneeL.x': 1.4, 'legR.x': -0.6, 'kneeR.x': 1.4, 'hip.py': -0.2, 'shoulderR.x': 0.5, 'shoulderL.x': 0.6 }],
    [0.7, { 'chest.x': 0.8, 'head.x': 1.0, 'head.z': 0.5, 'legL.x': -1.0, 'kneeL.x': 1.9, 'legR.x': -0.7, 'kneeR.x': 1.9, 'hip.py': -0.3, 'shoulderR.x': 0.9, 'shoulderL.x': 1.1 }]] }
};
// Unit -> attack, free arms swing while running, own pose while running, idle hands, ability.
const RIG_UNITS = {
  skelett: { attack: 'slash', arms: 1 }, bogner: { attack: 'bow', shoots: true, run: { 'string.k': 0.6, 'aimR.k': 0.6 } },
  schleuderer: { attack: 'sling', shoots: true, arms: 0.4 }, knochenschuetze: { attack: 'crossbow', shoots: true, run: { 'weapon.x': 0.25 } },
  knochentrommler: { attack: 'slash', cast: 'roll', drums: true },
  gruftwaechter: { attack: 'slash', arms: 0.4, stride: 0.85 }, todesritter: { attack: 'slash', arms: 0.5 }, totenpikenier: { attack: 'thrust', arms: 0.15 },
  knochenbuechser: { attack: 'gun', shoots: true, smoke: true, run: { 'weapon.x': 0.25 } },
  knochenhexer: { attack: 'cast', cast: 'cast', shoots: true, spell: true, stride: 0.55 }, nekromant: { attack: 'cast', cast: 'cast', shoots: true, spell: true, stride: 0.55 },
  bauer: { attack: 'thrust', arms: 0.4 }, stadtwache: { attack: 'thrust' }, spiessknecht: { attack: 'thrust' }, sachsenkrieger: { attack: 'slash', arms: 0.6 }, grabbruder: { attack: 'slash', stride: 0.6 },
  armbrust: { attack: 'crossbow', shoots: true, run: { 'weapon.x': 0.25 } }, buechsenschuetze: { attack: 'gun', shoots: true, smoke: true, run: { 'weapon.x': 0.25 } },
  moench: { attack: 'castL', cast: 'castL', shoots: true, spell: true, stride: 0.55 }, priester: { attack: 'castL', cast: 'castL', shoots: true, spell: true, stride: 0.55 },
  kleriker: { attack: 'castL', cast: 'castL', shoots: true, spell: true, stride: 0.55 }, heideschwester: { attack: 'castL', cast: 'castL', shoots: true, spell: true, stride: 0.55 },
  hexe: { attack: 'cast', cast: 'cast', shoots: true, spell: true, stride: 0.55 }
};
// The same movement with the other hand.
RIG_CLIPS.castL = { hit: RIG_CLIPS.cast.hit, keys: RIG_CLIPS.cast.keys.map(([t, o]) => [t, Object.fromEntries(Object.entries(o).filter(([c]) => !c.startsWith('orb')).map(([c, v]) => [c.replace(/(R|L)\./, m => m === 'R.' ? 'L.' : 'R.'), /\.(y|z)$/.test(c) ? -v : v]))]) };
// Part of the figure -> bone (R/L at the end = side). Everything else: chest or hip by its height.
const RIG_PARTS = { Becken: 'hip', Rippen: 'chest', Kopf: 'head', Helm: 'head', Kappe: 'head', Oberarm: 'shoulder', Unterarm: 'elbow', Hand: 'wrist', Oberschenkel: 'leg', Schienbein: 'knee', Fuss: 'ankle',
  Schwert: 'wristR', Schild: 'wristL', Bogen: 'wristL', Pfeil: 'arrow', Armbrust: 'weapon', Schnur1: 'sling', Schnur2: 'sling', Geschoss: 'bullet', Schnurende: 'wristR', Vorrat: 'wristL', Trommel: 'chest', Schlegel: 'wrist',
  Oberarmplatte: 'shoulder', Schulter: 'shoulder', Unterarmplatte: 'elbow', Unteraermel: 'elbow', Ellenbogen: 'elbow', Beinplatte: 'leg', Kniekappe: 'knee', Schienbeinplatte: 'knee', Schuh: 'ankle', Brustpanzer: 'chest', Kragen: 'chest', Strick: 'hip', Scheide: 'hip', Pavese: 'chest', Anhaenger: 'chest', Tuch: 'chest', Fibel: 'chest', Haar: 'head', Bart: 'head', Barett: 'head', Hut: 'head', Krone: 'head', Wickel: 'knee',
  Gabel: 'wristR', Hellebarde: 'wristR', Kreuz: 'wristR', Flasche: 'wristR', Spaten: 'wristR', Sax: 'wristR', Sichel: 'wristR', Speer: 'wristR', Axt: 'wristR', Buch: 'wristL', Kraeuter: 'wristL', StabL: 'wristL', Korb: 'wristL', Rauchfass: 'lantern',
  Hammer: 'wristR', Pike: 'wristR', Stab: 'wristR', Knochenstab: 'wristR', Sargdeckel: 'wristL', Buechse: 'weapon', Nebel: 'orb', Kette: 'lantern', Laterne: 'lantern' };
// Cloth that bends with several bones (Rig.cloth).
const RIG_CLOTH = { Gugel: 'hood', Haube: 'hood', Sehne: 'string', Kittel: 'shirt', Kettenhemd: 'shirt', Robe: 'shirt', AermelR: 'sleeveR', AermelL: 'sleeveL', Schurz: 'shirt', Kasel: 'shirt', Rumpf: 'shirt', Schleier: 'hood', BeinlingR: 'stockingR', BeinlingL: 'stockingL', HoseR: 'hoseR', HoseL: 'hoseL', Umhang: 'cape' };
