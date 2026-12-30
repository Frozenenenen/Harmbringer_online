// =============================================================================
// Limbs of the detailed figures (tools/figures3d): every point knows its part (_teil), the figure knows its joints
// (extras.gelenke). Rig binds the parts to bones and moves them: running, attacks, hits, falling (rig_clips.js).
// =============================================================================
const Rig = {
  // Replaces the still meshes of a cloned figure by skinned ones; null if the figure has no joints.
  attach(u, body) {
    const meshes = []; body.traverse(o => { if (o.isMesh && o.userData.teile && o.userData.gelenke && o.geometry.attributes._teil) meshes.push(o); });
    if (!meshes.length || !RIG_UNITS[u.type]) return null;
    let root = meshes[0]; while (root.parent !== body && root.parent) root = root.parent;
    const J = {}; for (const [k, p] of Object.entries(meshes[0].userData.gelenke)) J[k] = new THREE.Vector3(...p);
    const rig = { u, cfg: RIG_UNITS[u.type], J, bones: {}, rest: {}, list: [], gait: 0, phase: 0, moving: false, pose: {}, from: null, clip: null };
    this.addBones(rig, meshes[0], root);
    body.updateMatrixWorld(true);
    const skeleton = rig.skeleton = new THREE.Skeleton(rig.list);
    meshes.forEach((m, i) => {
      const g = this.skin(rig, m), s = new THREE.SkinnedMesh(g, m.material); s.position.copy(m.position); s.quaternion.copy(m.quaternion); s.scale.copy(m.scale);
      s.castShadow = m.castShadow; s.receiveShadow = m.receiveShadow; Object.assign(s.userData, m.userData);
      if (!g.boundingSphere) g.computeBoundingSphere(); s.boundingSphere = g.boundingSphere.clone(); s.boundingSphere.radius *= 1.6;      // roomy: arms and weapons leave the resting shape
      m.parent.add(s); m.parent.remove(m); s.updateMatrixWorld(true); s.bind(skeleton, s.matrixWorld);
    });
    this.gaitRest(rig);
    return rig;
  },
  // Points of one part in metres of the figure.
  partPoints(mesh, name) {
    const g = mesh.geometry, t = g.attributes._teil, p = g.attributes.position, n = mesh.userData.teile.indexOf(name), out = [];
    if (n >= 0) for (let i = 0; i < t.count; i++) if (t.getX(i) === n) out.push(new THREE.Vector3().fromBufferAttribute(p, i).multiply(mesh.scale).add(mesh.position));
    return out;
  },
  addBones(rig, mesh, root) {
    const J = rig.J, at = (p, x, y, z) => p.clone().add(new THREE.Vector3(x, y, z));
    const add = (name, parent, p) => { const b = new THREE.Bone(), q = parent ? rig.rest[parent] : new THREE.Vector3(); b.position.copy(p).sub(q); b.userData.p0 = b.position.clone(); (parent ? rig.bones[parent] : root).add(b); rig.bones[name] = b; rig.rest[name] = p.clone(); rig.list.push(b); };
    this.addBeastBones(rig, mesh, add); const has = n => mesh.userData.teile.includes(n); if (mesh.userData.teile.some(n => /^Tier/.test(n))) add('pet', null, new THREE.Vector3());
    if (!J.hip) return this.addWings(rig, add);
    add('hip', J.leib ? 'body' : null, J.hip); add('chest', 'hip', at(J.hip, 0, 0.13, -0.03)); add('head', 'chest', at(J.head, 0, -0.07, -0.03));
    for (const s of 'RL') { add('leg' + s, 'hip', J['leg' + s]); add('knee' + s, 'leg' + s, J['knee' + s]); add('ankle' + s, 'knee' + s, J['ankle' + s]); add('shoulder' + s, 'chest', J['shoulder' + s]); add('elbow' + s, 'shoulder' + s, J['elbow' + s]); add('wrist' + s, 'elbow' + s, J['wrist' + s]); }
    this.addWings(rig, add);
    if (has('Armbrust') || has('Buechse')) add('weapon', 'chest', J.handR);
    if (J.laterne) add('lantern', J.laterne.distanceTo(J.handL) < J.laterne.distanceTo(J.handR) ? 'wristL' : 'wristR', J.laterne);
    if (has('Umhang')) add('cape', 'chest', new THREE.Vector3(0, J.shoulderR.y, -0.1));
    if (has('Nebel')) { add('orb', 'wristL', new THREE.Box3().setFromPoints(this.partPoints(mesh, 'Nebel')).getCenter(new THREE.Vector3())); rig.bones.orb.add(this.glow(rig.u, 0.13)); }
    if (has('Schnur1')) { add('sling', 'wristR', J.handR); const p = this.partPoints(mesh, 'Geschoss'), c = new THREE.Box3().setFromPoints(p).getCenter(new THREE.Vector3()); add('bullet', 'sling', c); }
    if (has('Sehne')) {      // the string runs from tip to tip over the hand: let go, its middle lies on the line between the tips
      const p = this.partPoints(mesh, 'Sehne'), a = p.reduce((m, v) => v.y > m.y ? v : m), b = p.reduce((m, v) => v.y < m.y ? v : m), n = p.reduce((m, v) => v.z < m.z ? v : m);
      const k = (a.y - n.y) / (a.y - b.y); rig.slack = a.clone().lerp(b, k).sub(n); rig.string = { top: a.y, mid: n.y, low: b.y }; add('string', 'wristL', n); add('arrow', 'string', n);
    }
  },
  // Bone and weight of every point, stored on the shared geometry (the same for all figures of a type).
  skin(rig, mesh) {
    const g = mesh.geometry; if (g.attributes.skinIndex) return g;
    const N = mesh.userData.teile, t = g.attributes._teil, p = g.attributes.position, id = n => rig.list.indexOf(rig.bones[n]), idx = new Uint8Array(t.count * 4), w = new Float32Array(t.count * 4);
    const y = i => p.getY(i) * mesh.scale.y + mesh.position.y, sum = N.map(() => [0, 0]); for (let i = 0; i < t.count; i++) { const s = sum[t.getX(i)]; s[0] += y(i); s[1]++; }
    const main = N.map((n, k) => { const side = /[RL]$/.test(n) ? n.slice(-1) : '', b = this.beastPart(rig, n) || RIG_PARTS[n] || (side && RIG_PARTS[n.slice(0, -1)] ? RIG_PARTS[n.slice(0, -1)] + side : sum[k][0] / Math.max(1, sum[k][1]) > 1.05 ? 'chest' : 'hip'); return rig.bones[b] ? b : rig.bones.chest ? 'chest' : 'body'; });
    const v = new THREE.Vector3(), own = g.attributes._knochen, share = g.attributes._gewicht, names = (mesh.userData.knochen || []).map(id);      // bodies of one piece bring their own shares
    for (let i = 0; i < t.count; i++) {
      if (own && share.getX(i) > 0) { for (let c = 0; c < 4; c++) { idx[i * 4 + c] = Math.max(0, names[own.getComponent(i, c)]); w[i * 4 + c] = share.getComponent(i, c); } continue; }
      const n = N[t.getX(i)]; v.fromBufferAttribute(p, i).multiply(mesh.scale).add(mesh.position);
      const W = RIG_CLOTH[n] ? this.cloth(rig, RIG_CLOTH[n], v) : [[main[t.getX(i)], 1]]; W.forEach(([b, k], c) => { idx[i * 4 + c] = id(b); w[i * 4 + c] = k; });
    }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(idx, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); return g;
  },
  // Cloth: bones and shares (at most four, sum 1) for a point of the figure at rest.
  cloth(rig, kind, v) {
    const R = rig.rest, step = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, two = (a, b, k) => [[a, 1 - k], [b, k]];
    if (kind === 'hood') return two('head', 'chest', step(R.head.y + 0.02, R.head.y - 0.07, v.y));
    if (kind === 'string') { const S = rig.string; return two('string', 'wristL', Math.min(1, Math.max(0, v.y > S.mid ? (v.y - S.mid) / (S.top - S.mid) : (S.mid - v.y) / (S.mid - S.low)))); }
    if (kind === 'cord') return two('cord', v.x < 0 ? 'armR' : 'armL', Math.min(1, Math.abs(v.x) / rig.tip));
    if (kind === 'neck') return R.neck ? two('body', 'neck', step(R.neck.y - 0.05, R.neck.y + 0.2, v.y)) : [['chest', 1]];      // serpent, or the stump of the headless
    if (kind === 'cape') return two('chest', 'cape', step(R.cape.y, R.cape.y - 0.4, v.y));
    if (kind.startsWith('hose')) return two('leg' + kind.slice(-1), 'hip', step(R.hip.y - 0.02, R.hip.y + 0.08, v.y));
    if (kind.startsWith('sleeve') || kind.startsWith('stocking')) {      // bends at the elbow or knee
      const s = kind.slice(-1), arm = kind[1] === 'l'; if (!arm && v.y > R.hip.y - 0.02) return two('leg' + s, 'hip', step(R.hip.y - 0.02, R.hip.y + 0.08, v.y));
      const [A, B, C] = arm ? ['shoulder', 'elbow', 'wrist'] : ['leg', 'knee', 'ankle'], S = R[A + s], E = R[B + s], W = R[C + s], d = W.clone().sub(E).normalize().add(E.clone().sub(S).normalize()).normalize();
      return two(A + s, B + s, step(-0.04, 0.04, v.clone().sub(E).dot(d)));
    }
    const up = step(R.hip.y + 0.08, R.hip.y + 0.26, v.y), leg = 0.72 * step(R.hip.y + 0.02, R.hip.y - 0.22, v.y), left = step(-0.07, 0.07, v.x);      // shirt or robe: chest, hip, legs
    return [['chest', up], ['hip', (1 - up) * (1 - leg)], ['legR', (1 - up) * leg * (1 - left)], ['legL', (1 - up) * leg * left]];
  },
  // How far the legs stand forward at rest: running needs the angles measured from straight down.
  gaitRest(rig) {
    const J = rig.J; rig.legs = {}; this.beastRest(rig); if (!J.hip) return;
    for (const s of 'RL') { const a = J['leg' + s], b = J['knee' + s], c = J['ankle' + s], f = Math.atan2(b.z - a.z, a.y - b.y), g = Math.atan2(c.z - b.z, b.y - c.y); rig.legs[s] = { f, flex: f - g }; }
  },
  // Plays a clip; resolves at its decisive moment (blow, shot). The clip runs on by itself.
  play(u, name) {
    const rig = u.view && u.view.rig, c = RIG_CLIPS[name]; if (!rig || !c) return Promise.resolve();
    const T = c.keys[c.keys.length - 1][0], run = { name, t: 0 }; rig.from = { pose: { ...rig.pose, 'sling.y': (rig.pose['sling.y'] || 0) % (2 * Math.PI) }, k: 0 }; rig.clip = run;
    tween(T, k => { run.t = k * T; if (rig.clip === run) rig.from = run.t < 0.1 ? { pose: rig.from ? rig.from.pose : {}, k: run.t / 0.1 } : null; }).then(() => { if (rig.clip === run && name !== 'collapse') rig.clip = null; });
    return tween(c.hit, () => {});
  },
  sample(c, t) {
    const K = c.keys; let i = 1; while (i < K.length - 1 && K[i][0] < t) i++;
    const [t0, a] = K[i - 1], [t1, b] = K[i]; let k = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))); k = k * k * (3 - 2 * k);
    return this.mix(a, b, k);
  },
  mix(a, b, k) { const o = {}; for (const c of new Set([...Object.keys(a), ...Object.keys(b)])) o[c] = (a[c] || 0) * (1 - k) + (b[c] || 0) * k; return o; },
  // Running: one step per tile, legs swing around straight down, the body leans forward and bobs.
  run(rig) {
    const other = this.beastRun(rig); if (other) return other;
    const st = rig.cfg.stride || 1, o = { 'chest.x': 0.2, 'head.x': -0.15, 'hip.py': (-0.05 + 0.06 * Math.abs(Math.cos(rig.phase))) * st, 'chest.y': 0.22 * Math.sin(rig.phase), ...rig.cfg.run };
    for (const s of 'RL') {
      const ph = rig.phase + (s === 'L' ? Math.PI : 0), r = rig.legs[s], leg = r.f - 0.78 * st * Math.sin(ph) - 0.08 * st, knee = 0.3 * st + 1.15 * st * Math.max(0, Math.cos(ph)) - r.flex;
      o['leg' + s + '.x'] = leg; o['knee' + s + '.x'] = knee; o['ankle' + s + '.x'] = -0.45 * (leg + knee);
      if (rig.cfg.arms) o['shoulder' + s + '.x'] = 0.55 * rig.cfg.arms * Math.sin(ph);
    }
    return o;
  },
  idle(rig, t) {
    const p = rig.u.id * 1.7, o = { 'chest.x': 0.02 * Math.sin(t * 1.5 + p), 'chest.y': 0.03 * Math.sin(t * 0.6 + p), 'head.y': 0.16 * Math.sin(t * 0.43 + p) * Math.max(0, Math.sin(t * 0.21 + p)), 'head.x': 0.03 * Math.sin(t * 1.1 + p) };
    if (rig.cfg.drums) { const h = x => -0.32 * Math.pow(Math.max(0, Math.sin(x)), 2); o['elbowR.x'] = h(t * 4 + p); o['elbowL.x'] = h(t * 4 + p + Math.PI); }
    return o;
  },
  // Cape, lantern and fog never hang still.
  sway(rig, o, t) {
    const p = rig.u.id * 1.7, g = rig.gait, B = rig.bones; if (B.cape) { o['cape.x'] = (o['cape.x'] || 0) + 0.04 * Math.sin(t * 1.3 + p) + 0.03 + g * (0.45 + 0.12 * Math.sin(rig.phase * 2)); o['cape.z'] = 0.03 * Math.sin(t * 0.9 + p); }
    if (B.lantern) { o['lantern.x'] = 0.09 * Math.sin(t * 1.9 + p) + g * 0.5 * Math.sin(rig.phase); o['lantern.z'] = 0.07 * Math.sin(t * 1.5 + p); }
    if (B.orb) { o['orb.y'] = t * 1.4 % (2 * Math.PI); o['orb.py'] = 0.012 * Math.sin(t * 2 + p); }
  },
  update(u, t, dt) {
    const rig = u.view.rig; rig.gait = Math.min(1, Math.max(0, rig.gait + (rig.moving ? 1 : -1) * dt * 9));
    let o = rig.clip ? this.sample(RIG_CLIPS[rig.clip.name], rig.clip.t) : this.idle(rig, t);
    if (rig.from) o = this.mix(rig.from.pose, o, rig.from.k);
    if (rig.gait > 0) o = this.mix(o, this.run(rig), rig.gait);
    o = this.still(rig, o); this.sway(rig, o, t); this.beastSway(rig, o, t);
    this.apply(rig, o);
  },
  apply(rig, o) {
    rig.pose = o; const B = rig.bones, v = c => o[c] || 0;
    for (const n in B) { const b = B[n], p = b.userData.p0; b.rotation.set(v(n + '.x'), v(n + '.y'), v(n + '.z')); b.position.set(p.x + v(n + '.px'), p.y + v(n + '.py'), p.z + v(n + '.pz')); b.scale.setScalar(Math.max(0.001, 1 + v(n + '.s'))); }
    if (B.string) B.string.position.addScaledVector(rig.slack, v('string.k'));
    if (rig.rest.wristR) for (const s of 'RL') {      // a hand that has somewhere to be: the arm follows
      const d = new THREE.Vector3(v('aim' + s + '.px'), v('aim' + s + '.py'), v('aim' + s + '.pz')); if (s === 'R' && rig.slack) d.addScaledVector(rig.slack, v('aimR.k'));
      const w = rig.rest['wrist' + s].clone(); let turn = null;
      if (B.weapon) { turn = B.weapon.quaternion; const h = rig.rest.weapon; w.sub(h).applyQuaternion(turn).add(h).add(new THREE.Vector3().subVectors(B.weapon.position, B.weapon.userData.p0)); }
      if (turn || d.lengthSq() > 1e-8) this.reach(rig, s, w.add(d), turn);
    }
  },
  // Two-bone arm: brings the wrist to `w` (figure at rest, moving with the chest); the hand keeps its direction or takes `turn`.
  reach(rig, s, w, turn) {
    const S = rig.rest['shoulder' + s], E = rig.rest['elbow' + s], W = rig.rest['wrist' + s], a = E.distanceTo(S), b = W.distanceTo(E), z = w.clone().sub(S), L = Math.min(z.length(), (a + b) * 0.999), dir = z.normalize();
    const x = (a * a - b * b + L * L) / (2 * L), side = E.clone().sub(S); side.addScaledVector(dir, -side.dot(dir)); if (side.lengthSq() < 1e-6) side.set(0, -1, 0); side.normalize();
    const e = S.clone().addScaledVector(dir, x).addScaledVector(side, Math.sqrt(Math.max(0, a * a - x * x))), t = S.clone().addScaledVector(dir, L), unit = (p, q) => p.clone().sub(q).normalize();
    const up = new THREE.Quaternion().setFromUnitVectors(unit(E, S), unit(e, S)), fore = new THREE.Quaternion().setFromUnitVectors(unit(W, E), unit(t, e)), B = rig.bones;
    B['shoulder' + s].quaternion.copy(up); B['elbow' + s].quaternion.copy(up.clone().invert().multiply(fore)); B['wrist' + s].quaternion.copy(fore.invert()); if (turn) B['wrist' + s].quaternion.multiply(turn);
  },
  // Soft light of magic around the thing in the hand and in flight.
  glow(u, r) {
    const color = POWER_COLORS[u.def.power] || 0xffffff, g = new THREE.Group(); g.userData.glow = true;
    for (const [k, o] of [[0.7, 0.5], [1, 0.28], [1.35, 0.14]]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * k, 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false })); m.raycast = () => {}; g.add(m); }
    return g;
  },
  // Powder smoke in front of the muzzle.
  smoke(u) {
    const p = u.view.group.position, a = u.view.body.rotation.y, f = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
    for (let i = 0; i < 7; i++) {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), new THREE.MeshLambertMaterial({ color: 0xd8d4cc, transparent: true, opacity: 0.8, depthWrite: false })), s = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5), o = p.clone().addScaledVector(f, 1.8).add(new THREE.Vector3(0, 2.6, 0));
      game.view.battleRoot.add(m); tween(0.9 + Math.random() * 0.6, k => { m.position.copy(o).addScaledVector(f, 1.6 * Math.sqrt(k) * (0.4 + i / 6)).addScaledVector(s, k * 1.4); m.scale.setScalar(0.5 + 2.2 * Math.sqrt(k)); m.material.opacity = 0.8 * (1 - k); }).then(() => { game.view.battleRoot.remove(m); m.geometry.dispose(); m.material.dispose(); });
    }
  },
  // What flies: arrows and bolts lie in their direction, stones are round.
  missile(u) {
    if (u.view.rig.cfg.spell) return this.glow(u, 0.42);
    if (u.view.rig.cfg.ball || u.type === 'schleuderer') return new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), new THREE.MeshLambertMaterial({ color: 0xd8d2c0 }));
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.25, 5).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xc9b48c })); m.userData.points = true; return m;
  }
};
