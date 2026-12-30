// Echte Grafik: Bildschirmfotos von Weltkarte und Kampf mit echtem three.js r160 (Software-Rendering, langsam).
// Braucht eine Kopie von three.js r160: THREE_DIR=<Ordner> (git clone --branch r160 https://github.com/mrdoob/three.js).
// Aufruf: THREE_DIR=... node tools/test/real.js <Ausgabeordner> welt|kampf [Ort] [Entfernung,…] [card|pewter]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const REPO = (process.env.REPO||'/home/claude/harmbringer_online'), TD = process.env.THREE_DIR || '/home/claude/mrdoob/three.js', OUT = process.argv[2] || '.', MODE = process.argv[3] || 'welt', AT = process.argv[4] || 'undeloh', DS = (process.argv[5] || '60,160,400').split(',').map(Number), STYLE = process.argv[6] || 'card';
(async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await br.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 600)); });
  await pg.addInitScript(a => { window.__armee = a; }, (process.env.ARMEE || 'skelett bogner').split(' ')); await pg.addInitScript(s => { localStorage.setItem('hb_figures', s);  }, STYLE); if (process.env.TOT) await pg.addInitScript(() => { window.__dead = true; });      // TOT=1: the place belongs to the undead
  await pg.route(/^https:/, r => { const u = r.request().url(), m = u.match(/three@0\.160\.0\/(.*)$/); if (!m) return r.abort(); r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(TD, m[1].split('?')[0]), 'utf8') }); });
  await pg.route('**/index.html', r => { let h = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8').replace(/,\s*"integrity": \{[^}]*\}/, ''); const i = h.lastIndexOf('</script>');
    h = h.slice(0, i) + '\nwindow.__T = { Battle, DATA, NODE_BY_ID, game, Narrator, UI, SaveGame, Sfx, Campaign, startGame, Fow, Settlements, WorldModels, OBJECT_KINDS, UnitBook, Rig, THREE, FigureStyle };\n' + h.slice(i);
    // Draw only on demand: the software renderer is far too slow for a running loop.
    h = h.replace(/function frame\(now\) \{\s*requestAnimationFrame\(frame\);/, 'window.__frame = n => frame(n); function frame(now) {'); r.fulfill({ contentType: 'text/html', body: h }); });
  await pg.goto('file://' + REPO + '/index.html'); await pg.waitForFunction(() => window.__T && window.__T.game.view && window.__T.game.view.terrain, null, { timeout: 90000 }); await pg.waitForTimeout(1500);
  await pg.evaluate(async ([MODE, AT, OFF]) => { const T = window.__T, { game, DATA } = T; T.Narrator.hint = T.Narrator.say = T.Narrator.speak = () => {}; T.SaveGame.save = () => {}; T.Sfx.muted = true; window.__forceArrival = 'SURPRISE'; window.__fillNow = true; window.__off = OFF;
    T.startGame(T.Campaign.create()); T.UI.closeModal(); T.Fow.off = true; const c = game.campaign; c.debugNoFog = true; document.getElementById('modal').classList.add('hidden');
    if (MODE === 'kampf') { const mk = (t, n) => Array(n).fill(0).map(() => ({ type: t, hp: DATA.units[t].hp })); c.army = [{ type: 'lich', hp: 60 }, ...window.__armee.flatMap(t => mk(t, 6))]; c.nodeId = AT; await T.Battle.start(T.NODE_BY_ID[AT]); }
    else { const n = T.NODE_BY_ID[AT]; if (window.__dead) { c.owners[AT] = 'UNDEAD'; T.Settlements.sync(); } game.view.cam.lookAtTile(n.q + (window.__off || [6, 3])[0], n.r + (window.__off || [6, 3])[1]); }
  }, [MODE, AT, process.env.OFF ? process.env.OFF.split(',').map(Number) : null]);
  for (const spec of process.env.BUCH.split(' ')) { const [t, m, at, name] = spec.split(':');
    const R = await pg.evaluate(async ([t, m, at]) => { const T = window.__T, B = T.UnitBook, THREE = T.THREE; B.known = () => true; T.UI.closeModal(); B.spin = 0; const raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; B.open(t);
      for (let i = 0; i < 80 && !(B.now && B.now.body); i++) await new Promise(r => setTimeout(r, 250)); const S = B.now; S.held = 1e9; B.draw(S, 1); if (m && m !== 'idle') { B.move(m); if (S.u.view.rig && S.u.view.rig.clip) S.u.view.rig.clip.t = +at; if (S.u.view.rig) S.u.view.rig.from = null; }
      for (let k = 1; k < 3; k++) { S.held = 1e9; B.draw(S, 1 + k * .01 * (m === 'walk' ? +at * 10 : 1)); } window.requestAnimationFrame = raf;
      const b64 = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
      const png = x => { if (!x || !x.image) return null; const c = document.createElement('canvas'), im = x.image; c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/png').split(',')[1]; };
      S.body.updateMatrixWorld(true); const out = [], v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); let lod = null; S.body.traverse(o => { if (o.isLOD && !lod) lod = o; });
      S.body.traverse(o => { if (!o.isMesh || !o.geometry.attributes.position) return; for (let p = o; p; p = p.parent) if (p.parent && p.parent.isLOD && p.parent.levels[0].object !== p) return;
        const g = o.geometry, n = g.attributes.position.count, P = new Float32Array(n * 3), U = new Float32Array(n * 2), C = new Uint8Array(n * 4), idx = g.index ? Uint32Array.from(g.index.array) : Uint32Array.from({ length: n }, (_, i) => i);
        const map = o.material.map; if (map) map.updateMatrix && map.updateMatrix();
        for (let i = 0; i < n; i++) { v.fromBufferAttribute(g.attributes.position, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); P.set([v.x, v.y, v.z], i * 3); if (g.attributes.uv) U.set([g.attributes.uv.getX(i), g.attributes.uv.getY(i)], i * 2); const q = g.attributes.color, k = q ? [q.getX(i), q.getY(i), q.getZ(i)] : [1, 1, 1]; C.set([k[0] * 255, k[1] * 255, k[2] * 255, 255], i * 4); }
        out.push({ name: o.name, n, tris: idx.length / 3, pos: b64(P), uv: b64(U), col: b64(C), idx: b64(idx), color: o.material.color.toArray(), rough: o.material.roughness, metal: o.material.metalness, emissive: o.material.emissive ? o.material.emissive.toArray() : [0,0,0], opacity: o.material.opacity, map: png(o.material.map), normal: png(o.material.normalMap), skinned: !!o.isSkinnedMesh, glow: !!(o.parent && o.parent.userData.glow) }); });
      return { high: S.high, out }; }, [t, m, at]);
    fs.writeFileSync('/tmp/ue/fig/' + (name || t) + '.json', JSON.stringify(R)); console.log(name || t, R.high.toFixed(2), R.out.map(o => [o.n, o.tris, !!o.map, !!o.normal, o.opacity].join('/')).join(' | ')); }
  console.log('errs', errs.slice(0, 5)); await br.close(); return;
  if (process.env.NUR) await pg.addStyleTag({ content: 'body * { visibility: hidden !important; } canvas { visibility: visible !important; }' });      // NUR=1: only the world, no windows
  if (MODE === 'kampf') console.log(await pg.evaluate(M => { const T = window.__T, b = T.game.battle, u = b.units.find(x => x.type === 'lich'), v = T.game.view; T.game.view.battleRoot.traverse(o => { if (o.isCSS2DObject) o.visible = false; }); v.cam.lookAtTile(...(M ? [b.field.cq, b.field.cr] : [u.q, u.r])); if (M) { for (const x of b.units) if (x.view) { x.view.group.visible = true; x.view.body.rotation.y = v.cam.yaw + .3; } } window.__u = u; u.view.body.rotation.y = v.cam.yaw + (window.__turn || 0); return JSON.stringify([u.q, u.r, v.cam.yaw, v.cam.pitch, Object.keys(v.cam)]); }, !!process.env.MITTE));
  for (const d of DS) {
    const ms = await pg.evaluate(async ([d, YAW]) => { const T = window.__T; T.game.view.cam.distance = d; if (YAW != null) T.game.view.cam.yaw = YAW; let t = 0; for (let k = 0; k < 6; k++) { t = performance.now(); window.__frame(performance.now()); if (k === 1) await new Promise(r => setTimeout(r, 2500)); } const g = T.game.view.renderer.info.render; return { d, calls: g.calls, tris: g.triangles }; }, [d, process.env.YAW ? +process.env.YAW : null]);
    console.log(JSON.stringify(ms)); await pg.screenshot({ path: path.join(OUT, `${MODE}_${AT}_${d}.png`), timeout: 90000 });
  }
  console.log('errs', errs.slice(0, 6)); await br.close();
})();
