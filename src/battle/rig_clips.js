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
  // Sword of justice: hangs down in both hands, swings up and falls.
  cleave: { hit: 0.44, keys: [[0, {}], [0.32, { 'shoulderR.x': -1.9, 'wristR.x': -2.9, 'shoulderL.x': -1.7, 'elbowL.x': -0.4, 'chest.x': -0.14, 'legR.x': 0.12, 'hip.py': -0.02 }],
    [0.44, { 'shoulderR.x': -0.75, 'elbowR.x': 0.45, 'wristR.x': -2.14, 'shoulderL.x': -0.75, 'elbowL.x': 0.3, 'chest.x': 0.32, 'head.x': -0.2, 'legL.x': -0.4, 'kneeL.x': 0.35, 'legR.x': 0.35, 'hip.py': -0.05 }],
    [0.58, { 'shoulderR.x': -0.35, 'elbowR.x': 0.4, 'wristR.x': -2.0, 'shoulderL.x': -0.4, 'elbowL.x': 0.3, 'chest.x': 0.36, 'head.x': -0.2, 'legL.x': -0.4, 'kneeL.x': 0.35, 'legR.x': 0.35, 'hip.py': -0.05 }], [1.05, {}]] },
  // Bare hands: both arms go up and tear down.
  claw: { hit: 0.36, keys: [[0, {}],
    [0.24, { 'shoulderR.x': -0.95, 'shoulderL.x': -0.75, 'elbowR.x': -0.35, 'elbowL.x': -0.3, 'chest.x': -0.2, 'chest.y': -0.2, 'head.x': -0.12, 'legR.x': 0.12, 'hip.py': -0.02 }],
    [0.36, { 'shoulderR.x': 0.1, 'shoulderL.x': -0.1, 'elbowR.x': 0.25, 'elbowL.x': 0.2, 'chest.x': 0.4, 'chest.y': 0.3, 'head.x': -0.32, 'legL.x': -0.4, 'kneeL.x': 0.35, 'legR.x': 0.35, 'hip.py': -0.05 }],
    [0.5, { 'shoulderR.x': 0.25, 'shoulderL.x': 0.1, 'elbowR.x': 0.2, 'elbowL.x': 0.2, 'chest.x': 0.42, 'chest.y': 0.32, 'head.x': -0.32, 'legL.x': -0.4, 'kneeL.x': 0.35, 'legR.x': 0.35, 'hip.py': -0.05 }], [0.95, {}]] },
  // Giants: both fists from above.
  smash: { hit: 0.5, keys: [[0, {}],
    [0.36, { 'shoulderR.x': -2.0, 'shoulderL.x': -2.0, 'elbowR.x': -0.4, 'elbowL.x': -0.4, 'chest.x': -0.25, 'head.x': 0.05, 'legR.x': 0.12, 'hip.py': -0.02 }],
    [0.5, { 'shoulderR.x': -0.45, 'shoulderL.x': -0.45, 'chest.x': 0.5, 'head.x': -0.35, 'legL.x': -0.4, 'kneeL.x': 0.4, 'legR.x': 0.35, 'hip.py': -0.07 }],
    [0.68, { 'shoulderR.x': -0.35, 'shoulderL.x': -0.35, 'chest.x': 0.52, 'head.x': -0.35, 'legL.x': -0.4, 'kneeL.x': 0.4, 'legR.x': 0.35, 'hip.py': -0.07 }], [1.2, {}]] },
  // The raised fist of the sea comes down.
  fist: { hit: 0.46, keys: [[0, {}], [0.32, { 'shoulderR.x': -0.3, 'shoulderL.x': -0.6, 'chest.x': -0.22, 'chest.y': -0.2 }], [0.46, { 'shoulderR.x': 1.25, 'elbowR.x': -0.2, 'shoulderL.x': 0.5, 'chest.x': 0.4, 'chest.y': 0.3, 'head.x': -0.25 }],
    [0.62, { 'shoulderR.x': 1.4, 'elbowR.x': -0.2, 'shoulderL.x': 0.55, 'chest.x': 0.42, 'chest.y': 0.3, 'head.x': -0.25 }], [1.2, {}]] },
  // Spear held high (Wild Hunt): straight ahead over the horse's head.
  stab: { hit: 0.34, keys: [[0, {}], [0.22, { 'shoulderR.x': 0.35, 'elbowR.x': -0.35, 'chest.y': -0.4, 'chest.x': -0.1 }],
    [0.34, { 'shoulderR.x': -0.5, 'elbowR.x': 0.75, 'wristR.x': -0.15, 'chest.y': 0.4, 'chest.x': 0.3, 'head.x': -0.2 }], [0.48, { 'shoulderR.x': -0.45, 'elbowR.x': 0.75, 'wristR.x': -0.15, 'chest.y': 0.4, 'chest.x': 0.3, 'head.x': -0.2 }], [0.95, {}]] },
  flute: { hit: 0.5, keys: [[0, {}], [0.25, { 'chest.z': 0.12, 'chest.x': -0.1, 'head.z': 0.1 }], [0.5, { 'chest.z': -0.12, 'chest.x': 0.12, 'head.z': -0.1 }], [0.8, { 'chest.z': 0.1, 'head.z': 0.08 }], [1.15, {}]] },
  // Animals, dragon, raven, serpent: the head darts forward.
  bite: { hit: 0.32, keys: [[0, {}], [0.2, { 'body.pz': -0.16, 'body.x': -0.08, 'neck.x': -0.35, 'head.x': -0.1, 'foreR.x': 0.15, 'foreL.x': 0.15 }],
    [0.32, { 'body.pz': 0.35, 'body.x': 0.1, 'neck.x': 0.42, 'head.x': 0.15, 'foreR.x': -0.55, 'foreL.x': -0.4, 'foreKneeR.x': 0.3, 'hindR.x': 0.4, 'hindL.x': 0.32 }],
    [0.42, { 'body.pz': 0.35, 'body.x': 0.08, 'neck.x': 0.3, 'neck.y': 0.25, 'head.x': 0.1, 'foreR.x': -0.55, 'foreL.x': -0.4, 'foreKneeR.x': 0.2, 'hindR.x': 0.4, 'hindL.x': 0.32 }], [0.85, {}]] },
  // Balls of fire, skulls and wheels swell up and jump at the enemy.
  flare: { hit: 0.34, keys: [[0, {}], [0.22, { 'body.s': -0.18, 'body.pz': -0.15, 'body.x': -0.2 }], [0.34, { 'body.s': 0.3, 'body.pz': 0.3, 'body.x': 0.3 }], [0.46, { 'body.s': 0.2, 'body.pz': 0.25, 'body.x': 0.2 }], [0.9, {}]] },
  // Engines: string and arms leap forward, the bolt is gone; barrels run back.
  ballista: { hit: 0.08, keys: [[0, {}], [0.08, { 'cord.pz': 1.5, 'armR.y': 0.75, 'armL.y': -0.75, 'bolt.pz': 0.9 }], [0.09, { 'cord.pz': 1.5, 'armR.y': 0.75, 'armL.y': -0.75, 'bolt.s': -1 }],
    [0.16, { 'cord.pz': 1.42, 'armR.y': 0.7, 'armL.y': -0.7, 'bolt.s': -1, 'body.pz': -0.05 }], [0.6, { 'cord.pz': 1.5, 'armR.y': 0.75, 'armL.y': -0.75, 'bolt.s': -1 }], [1.6, { 'bolt.s': -1 }], [1.9, {}]] },
  cannon: { hit: 0.03, keys: [[0, {}], [0.03, { 'barrel.x': -0.02 }], [0.13, { 'body.pz': -0.42, 'barrel.x': -0.07 }], [0.5, { 'body.pz': -0.4 }], [1.5, {}]] },
  mortar: { hit: 0.03, keys: [[0, {}], [0.03, { 'body.py': -0.02 }], [0.12, { 'body.py': -0.04, 'body.pz': -0.24, 'barrel.x': -0.16, 'body.x': -0.05 }], [0.3, { 'body.pz': -0.24, 'barrel.x': 0.05 }], [0.5, { 'body.pz': -0.22 }], [1.4, {}]] },
  flinch: { hit: 0, keys: [[0, {}], [0.08, { 'body.x': -0.1, 'neck.x': -0.25, 'chest.x': -0.3, 'head.x': -0.25, 'shoulderR.x': 0.25, 'shoulderL.x': 0.25, 'kneeL.x': 0.2, 'hip.py': -0.03 }], [0.32, {}]] },
  collapse: { hit: 0, keys: [[0, {}], [0.3, { 'neck.x': 0.4, 'foreR.x': -0.5, 'foreKneeR.x': 1.2, 'foreL.x': -0.6, 'foreKneeL.x': 1.3, 'barrel.x': 0.2, 'chest.x': 0.5, 'head.x': 0.6, 'legL.x': -0.8, 'kneeL.x': 1.4, 'legR.x': -0.6, 'kneeR.x': 1.4, 'hip.py': -0.2, 'shoulderR.x': 0.5, 'shoulderL.x': 0.6 }],
    [0.7, { 'neck.x': 0.6, 'foreR.x': -0.7, 'foreKneeR.x': 1.9, 'foreL.x': -0.8, 'foreKneeL.x': 1.9, 'hindR.x': 0.4, 'hindL.x': 0.5, 'barrel.x': 0.3, 'chest.x': 0.8, 'head.x': 1.0, 'head.z': 0.5, 'legL.x': -1.0, 'kneeL.x': 1.9, 'legR.x': -0.7, 'kneeR.x': 1.9, 'hip.py': -0.3, 'shoulderR.x': 0.9, 'shoulderL.x': 1.1 }]] }
};
// Unit -> attack, free arms swing while running, own pose while running, idle hands, ability.
const RIG_UNITS = {
  lich: { attack: 'cast', cast: 'cast', shoots: true, spell: true, stride: 0.5 },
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
  hexe: { attack: 'cast', cast: 'cast', shoots: true, spell: true, stride: 0.55 },
  ghul: { attack: 'claw', arms: 0.6 }, zombie: { attack: 'claw', stride: 0.55 }, wasserleiche: { attack: 'claw', stride: 0.6, arms: 0.3 }, nachzehrer: { attack: 'claw', arms: 0.3, stride: 0.6 }, moorleiche: { attack: 'claw', stride: 0.65, arms: 0.4 },
  fleischriese: { attack: 'smash', stride: 0.75, arms: 0.5 }, ertrunkener: { attack: 'thrust', stride: 0.7 }, nachtvogt: { attack: 'cleave', stride: 0.6 }, seuchenvogt: { attack: 'slash', stride: 0.8 },
  ratsherr: { attack: 'cast', cast: 'cast', shoots: true, spell: true, stride: 0.55 }, gefallene_schwester: { attack: 'castL', cast: 'castL', shoots: true, spell: true, stride: 0.55 }, grabdruidin: { attack: 'cast', cast: 'cast', shoots: true, spell: true, stride: 0.55 },
  druide: { attack: 'cast', cast: 'cast', shoots: true, spell: true, stride: 0.55 }, druidin: { attack: 'cast', cast: 'cast', shoots: true, spell: true, stride: 0.55 }, erbin: { attack: 'cast', cast: 'cast', shoots: true, spell: true, stride: 0.55 },
  brockenhexe: { attack: 'cast', cast: 'cast', shoots: true, spell: true, gait: 'float' }, heidekoenigin: { attack: 'cast', cast: 'cast', shoots: true, spell: true, stride: 0.5 }, mittagsfrau: { attack: 'slash', cast: 'castL', stride: 0.6 },
  rattenfaenger: { attack: 'flute', cast: 'flute', shoots: true, spell: true, stride: 0.9 }, wode: { attack: 'thrust', cast: 'castL' }, hackelberg: { attack: 'thrust', cast: 'castL' }, totenjaeger: { attack: 'thrust', stride: 0.7 },
  zwergenkoenig: { attack: 'slash', cast: 'castL', arms: 0.4 }, lutki: { attack: 'slash', arms: 0.5 }, klabautermann: { attack: 'slash', arms: 0.5 }, wassermann: { attack: 'claw', cast: 'castL', arms: 0.3, stride: 0.85 },
  rusalka: { attack: 'cast', cast: 'cast', shoots: true, spell: true, stride: 0.5 }, wattjungfrau: { attack: 'cast', cast: 'cast', shoots: true, spell: true, stride: 0.5 },
  widukind: { attack: 'slash', arms: 0.5 }, kopfloser: { attack: 'slash', stride: 0.7 }, grossmeister: { attack: 'slash', cast: 'castL' }, gruftfuerst: { attack: 'slash', stride: 0.85 }, huenenkoenig: { attack: 'slash', arms: 0.5, stride: 0.85 }, ritter: { attack: 'slash', arms: 0.4 },
  musketier: { attack: 'gun', shoots: true, smoke: true, run: { 'weapon.x': 0.25 } }, hexenjaeger: { attack: 'slash', cast: 'castL', arms: 0.4 }, praedikant: { attack: 'castL', cast: 'castL', shoots: true, spell: true, stride: 0.55 },
  hexenrichter: { attack: 'cast', cast: 'castL', stride: 0.6 }, aschenhexe: { attack: 'castL', cast: 'castL', shoots: true, spell: true, stride: 0.7 }, galgenmann: { attack: 'claw', arms: 0.6 },
  grenadier: { attack: 'castL', cast: 'castL', shoots: true, arms: 0.7 }, pestarzt: { attack: 'castL', cast: 'castL', shoots: true, spell: true, stride: 0.6 }, kommandant: { attack: 'slash', cast: 'castL', arms: 0.4, stride: 0.8 }, marodeur: { attack: 'slash', arms: 0.7 }, mineur: { attack: 'claw', cast: 'castL', stride: 0.7 },
  // Mounts, animals, flyers
  leichenhund: { attack: 'bite' }, schwarzer_hund: { attack: 'bite' }, wodansrabe: { attack: 'bite', wings: [0.45, 0.7, 11] }, knochendrache: { attack: 'bite', stride: 0.5, wings: [0.22, 0.6, 5] }, schlangenkoenig: { attack: 'bite', cast: 'bite', shoots: true, spell: true },
  knochenreiter: { attack: 'thrust' }, reiterfuerst: { attack: 'slash', cast: 'castL' }, grabritter: { attack: 'slash' }, kuerassier: { attack: 'slash' }, wilder_jaeger: { attack: 'stab' },
  // Spirits, angels, engines
  geist: { attack: 'claw', gait: 'float' }, irrlicht: { attack: 'flare', cast: 'flare' }, totenlicht: { attack: 'flare', cast: 'flare' }, moorgeist: { attack: 'claw', gait: 'glide', arms: 0.4 }, blanker_hans: { attack: 'fist', cast: 'fist', shoots: true, spell: true, gait: 'glide' },
  cherub: { attack: 'slash', cast: 'castL', gait: 'float' }, seraph: { attack: 'cast', cast: 'cast', shoots: true, spell: true, gait: 'float' }, ophan: { attack: 'flare', cast: 'flare' },
  balliste: { attack: 'ballista', shoots: true }, knochenballiste: { attack: 'ballista', shoots: true }, feldschlange: { attack: 'cannon', shoots: true, smoke: true, ball: true }, leichenmoerser: { attack: 'mortar', shoots: true, smoke: true, ball: true }
};
// The same movement with the other hand.
RIG_CLIPS.castL = { hit: RIG_CLIPS.cast.hit, keys: RIG_CLIPS.cast.keys.map(([t, o]) => [t, Object.fromEntries(Object.entries(o).filter(([c]) => !c.startsWith('orb')).map(([c, v]) => [c.replace(/(R|L)\./, m => m === 'R.' ? 'L.' : 'R.'), /\.(y|z)$/.test(c) ? -v : v]))]) };
// Part of the figure -> bone (R/L at the end = side). Everything else: chest or hip by its height.
const RIG_PARTS = { Becken: 'hip', Rippen: 'chest', Kopf: 'head', Helm: 'head', Kappe: 'head', Oberarm: 'shoulder', Unterarm: 'elbow', Hand: 'wrist', Oberschenkel: 'leg', Schienbein: 'knee', Fuss: 'ankle',
  Schwert: 'wristR', Schild: 'wristL', Bogen: 'wristL', Pfeil: 'arrow', Armbrust: 'weapon', Schnur1: 'sling', Schnur2: 'sling', Geschoss: 'bullet', Schnurende: 'wristR', Vorrat: 'wristL', Trommel: 'chest', Schlegel: 'wrist',
  Oberarmplatte: 'shoulder', Schulter: 'shoulder', Unterarmplatte: 'elbow', Unteraermel: 'elbow', Ellenbogen: 'elbow', Beinplatte: 'leg', Kniekappe: 'knee', Schienbeinplatte: 'knee', Schuh: 'ankle', Brustpanzer: 'chest', Kragen: 'chest', Strick: 'hip', Scheide: 'hip', Pavese: 'chest', Anhaenger: 'chest', Tuch: 'chest', Fibel: 'chest', Haar: 'head', Bart: 'head', Barett: 'head', Hut: 'head', Krone: 'head', Wickel: 'knee',
  Gabel: 'wristR', Hellebarde: 'wristR', Kreuz: 'wristR', Flasche: 'wristR', Spaten: 'wristR', Sax: 'wristR', Sichel: 'wristR', Speer: 'wristR', Axt: 'wristR', Buch: 'wristL', Kraeuter: 'wristL', StabL: 'wristL', Korb: 'wristL', Rauchfass: 'lantern',
  Stabschaedel: 'wristR', Schnallenschaedel: 'hip', Guertel: 'hip', KragenInnen: 'chest',
  Nacken: 'chest', Zaehne: 'head', Schlinge: 'chest', Torf: 'chest', Tang: 'chest', Tau: 'chest', Haken: 'wristR', Richtschwert: 'wristR', Kapuze: 'head', Mundtuch: 'head', Glocke: 'wristL', Rosenkranz: 'wristL', Amulett: 'wristL', Amtskette: 'chest', Zipfel: 'head', Flicken: 'shoulder', Naht: 'chest', Knotenschnur: 'wristL',
  Floete: 'wristR', Rabe: 'chest', Augenklappe: 'head', Horn: 'hip', Muetze: 'head', Pfeife: 'head', Netz: 'chest', Seerosen: 'head', Muscheln: 'chest', Schlick: 'hip', Schaedel: 'wristL', Keule: 'wristR',
  Leib: 'body', Haupt: 'neck', Schweif: 'tail', Hoerner: 'neck', Sattel: 'body', Zaum: 'neck', Schabracke: 'body', Rossstirn: 'neck', Fluegel: 'wing', Unterfluegel: 'wing', Klaue: 'body',
  Nebelfaden: 'hip', SchwertFlamme: 'wristR', Loewe: 'head', Ochse: 'head', Adler: 'head', Strahlenkranz: 'head', Kopffluegel: 'chest', Fussfluegel: 'hip', Welle: 'hip', Gischt: 'hip', Schilf: 'chest', Schilfgras: 'hip', Flammen: 'hip', Kerze: 'body', Augen: 'body',
  Gestell: 'body', Schaft: 'body', Seilbuendel: 'body', Lafette: 'body', Bogenarm: 'arm', Bolzen: 'bolt', Rohr: 'barrel', Fuellung: 'barrel', Totenarm: 'barrel', Totenhand: 'barrel',
  Fackel: 'wristL', FackelFlamme: 'wristL', Kugel: 'wristL', Glut: 'wristL', Hacke: 'wristR', Hammer: 'wristR', Pike: 'wristR', Stab: 'wristR', Knochenstab: 'wristR', Sargdeckel: 'wristL', Buechse: 'weapon', Nebel: 'orb', Kette: 'lantern', Laterne: 'lantern' };
// Cloth that bends with several bones (Rig.cloth).
const RIG_CLOTH = { Rock: 'shirt', Strang: 'cord', Hals: 'neck', Gugel: 'hood', Haube: 'hood', Sehne: 'string', Kittel: 'shirt', Kettenhemd: 'shirt', Robe: 'shirt', AermelR: 'sleeveR', AermelL: 'sleeveL', Schurz: 'shirt', Kasel: 'shirt', Rumpf: 'shirt', Schleier: 'hood', BeinlingR: 'stockingR', BeinlingL: 'stockingL', HoseR: 'hoseR', HoseL: 'hoseL', Umhang: 'cape' };
