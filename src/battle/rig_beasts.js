// =============================================================================
// Rig for everything that is not a walking human: animals, riders, flyers, the snake, floating spirits, engines of war.
// The joints decide: vbein/hbein = four legs, together with a hip = rider on a mount, rad = wheels, fluegel = wings.
// cfg.gait: 'float' (hangs in the air, cloth trails behind) or 'glide' (slides along the ground).
// =============================================================================
Object.assign(Rig, {
  LEGS: [['fore', 'vbein', 'vknie', 0], ['hind', 'hbein', 'hknie', Math.PI * 0.95]],
  // Animal or engine: the root of its bones is `body`; a rider sits on it.
  addBeastBones(rig, mesh, add) {
    const J = rig.J; if (!J.leib) return;
    add('body', null, J.leib);
    if (J.hals) { add('neck', 'body', J.hals); if (J.haupt) add('head', 'neck', J.haupt); }
    if (J.schweif) add('tail', 'body', J.schweif);
    if (J.rohr) add('barrel', 'body', J.rohr);
    for (const [b, a, k] of this.LEGS) for (const s of 'RL') if (J[a + s]) { add(b + s, 'body', J[a + s]); add(b + 'Knee' + s, b + s, J[k + s]); }
    for (const n of Object.keys(J)) if (/^rad/.test(n)) add((/^rad\d/.test(n) ? 'ring' : 'wheel') + n.slice(3), 'body', J[n]);
    if (J.strang) { add('cord', 'body', J.strang); add('bolt', 'body', J.bolzen); for (const s of 'RL') add('arm' + s, 'body', J['bogenarm' + s]); rig.tip = Math.max(...this.partPoints(mesh, 'Strang').map(p => Math.abs(p.x))); }
  },
  addWings(rig, add) { for (const s of 'RL') if (rig.J['fluegel' + s]) add('wing' + s, rig.bones.chest ? 'chest' : 'body', rig.J['fluegel' + s]); },
  // Part name -> bone, where the name alone does not say it (RIG_PARTS).
  beastPart(rig, n) {
    const leg = /^([VH])Bein([RL])([12])$/.exec(n); if (leg) return (leg[1] === 'V' ? 'fore' : 'hind') + (leg[3] === '2' ? 'Knee' : '') + leg[2];
    if (/^Rad/.test(n)) return (/^Rad\d/.test(n) ? 'ring' : 'wheel') + n.slice(3);
    if (n === 'Haupt' && rig.J.hals && rig.J.haupt) return 'head';
    return /^Tier/.test(n) ? 'pet' : null;
  },
  // Rest angles of the four legs; `mean` is the natural slant that stays while running.
  beastRest(rig) {
    const J = rig.J; if (!J.vbeinR) return; rig.paws = {};
    for (const [b, a, k] of this.LEGS) {
      const f = {}; for (const s of 'RL') { const p = J[a + s], q = J[k + s]; f[s] = Math.atan2(q.z - p.z, p.y - q.y); }
      for (const s of 'RL') rig.paws[b + s] = f[s] - (f.R + f.L) / 2;
    }
  },
  // Gallop: hind legs push after the fore legs, the body rocks.
  gallop(rig) {
    const ph = rig.phase, k = rig.cfg.stride || 1, o = { 'body.x': 0.09 * k * Math.sin(ph + 0.5), 'body.py': 0.07 * k * Math.abs(Math.sin(ph)), 'neck.x': -0.12 * k * Math.sin(ph + 0.9), 'tail.x': 0.35 * k };
    for (const [b, , , shift] of this.LEGS) for (const s of 'RL') {
      const q = ph + shift + (s === 'L' ? 0.7 : 0); o[b + s + '.x'] = rig.paws[b + s] - 0.75 * k * Math.sin(q); o[b + 'Knee' + s + '.x'] = (b === 'fore' ? 1.1 : 0.7) * k * Math.max(0, Math.cos(q)) - rig.paws[b + s] * 0.6;
    }
    return o;
  },
  // Running pose of everything without human legs; null = human steps.
  beastRun(rig) {
    const J = rig.J, g = rig.cfg.gait;
    if (J.vbeinR) return { ...this.gallop(rig), ...(J.hip ? { 'chest.x': 0.18 + 0.07 * Math.sin(rig.phase + 0.9), 'head.x': -0.1 } : {}), ...rig.cfg.run };
    if (g || !J.hip) return { 'chest.x': g === 'float' ? 0.28 : 0.12, 'head.x': g === 'float' ? -0.2 : -0.05, 'body.x': J.leib && !J.radR && !J.radR1 && !J.strang && !J.hals ? 0.25 : 0, 'neck.x': J.haupt ? 0.25 : 0, 'body.z': J.haupt && J.hals ? 0.05 * Math.sin(rig.phase * 2) : 0, ...rig.cfg.run };
    return null;
  },
  // Riders and floating beings do not step: clips made for walkers lose their leg channels.
  still(rig, o) { if (!rig.cfg.gait && !(rig.J.vbeinR && rig.J.hip)) return o; const r = {}; for (const c in o) if (!/^(leg|knee|ankle|hip)/.test(c)) r[c] = o[c]; return r; },
  // Wings, tails, wheels, rings, flames: always in motion.
  beastSway(rig, o, t) {
    const B = rig.bones, p = rig.u.id * 1.7, g = rig.gait, add = (c, v) => { o[c] = (o[c] || 0) + v; };
    if (B.wingL) { const [a, b, w] = rig.cfg.wings || [0.06, 0.3, 5], z = (a + (b - a) * g) * (Math.sin(t * (w * (0.45 + 0.55 * Math.max(g, a > 0.3 ? 1 : 0))) + p) + 0.15); add('wingL.z', z); add('wingR.z', -z); }
    if (B.tail) { add('tail.y', 0.22 * Math.sin(t * 1.7 + p)); add('tail.z', 0.08 * Math.sin(t * 1.1 + p)); }
    if (B.neck) { add('neck.y', 0.09 * Math.sin(t * 0.5 + p)); add('neck.x', 0.035 * Math.sin(t * 1.3 + p)); }
    if (B.ring1) { o['ring1.y'] = t * 0.8 % (2 * Math.PI); o['ring2.y'] = -t * 1.25 % (2 * Math.PI); }
    if (B.wheelR || B.wheelR1) for (const n in B) if (n.startsWith('wheel')) o[n + '.x'] = rig.phase * 1.3 % (2 * Math.PI);
    if (B.pet) { add('pet.py', g * 0.07 * Math.abs(Math.sin(rig.phase * 1.5))); add('pet.x', g * 0.08 * Math.sin(rig.phase * 1.5)); }
    if (rig.cfg.gait && B.legR) { const x = (rig.cfg.gait === 'float' ? 1 : 0.25) * (0.05 * Math.sin(t * 1.2 + p) + g * 0.42); o['legR.x'] = x; o['legL.x'] = x + 0.03 * Math.sin(t * 1.6 + p); }
  }
});
