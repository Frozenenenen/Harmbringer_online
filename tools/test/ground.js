// Prüft für alle Orte, ob 3D-Gebäude am Hang über dem Boden schweben: Der Sockel jedes Modells muss bis unter die tiefste Ecke reichen.
// Kleine Spalten bis 1,5 Einheiten (Mühlenschwanz, Steine) zählen nicht. Aufruf: node tools/test/ground.js [-v]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..', '..'), TD = process.env.THREE_DIR || '/home/claude/mrdoob/three.js', V = process.argv.includes('-v');
const models = {}; const load = key => models[key] || (models[key] = (() => { let d; const window = { HARMBRINGER_MODEL_IN: x => { d = x; } }; new Function('window', fs.readFileSync(path.join(REPO, 'data/models', key + '.js'), 'utf8'))(window);
  const b = Buffer.from(d.pos, 'base64'), p = []; for (let i = 0; i + 5 < b.length; i += 6) p.push([b.readInt16LE(i) / 32767, b.readInt16LE(i + 2) / 32767, b.readInt16LE(i + 4) / 32767]);
  // Lowest point of the model in 16 directions near its rim.
  const out = []; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, c = Math.cos(a), s = Math.sin(a), low = p.filter(v => v[1] < 0.03); let best = null; for (const v of low) { const t = v[0] * c + v[2] * s; if (!best || t > best[3] + 1e-3 || Math.abs(t - best[3]) < 1e-3 && v[1] < best[1]) best = [...v, t]; } if (best) out.push(best.slice(0, 3)); } return out; })());
(async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await br.newPage({ viewport: { width: 640, height: 360 } });
  await pg.route(/^https:/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); if (!m) return r.abort(); r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(TD, m[1].split('?')[0]), 'utf8') }); });
  await pg.route('**/index.html', r => { let h = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8').replace(/,\s*"integrity": \{[^}]*\}/, ''); const i = h.lastIndexOf('</script>'); h = h.slice(0, i) + '\nwindow.__T = { game, SaveGame, Sfx, Campaign, startGame, Settlements, DATA };\n' + h.slice(i); h = h.replace(/function frame\(now\) \{\s*requestAnimationFrame\(frame\);/, 'window.__frame = n => frame(n); function frame(now) {'); r.fulfill({ contentType: 'text/html', body: h }); });
  await pg.goto('file://' + REPO + '/index.html'); await pg.waitForFunction(() => window.__T && window.__T.game.view && window.__T.game.view.terrain, null, { timeout: 90000 });
  const items = await pg.evaluate(() => { const T = window.__T; T.SaveGame.save = () => {}; T.Sfx.muted = true; T.startGame(T.Campaign.create()); T.Settlements.drawSprites(new Set());
    return T.DATA.nodes.flatMap((n, i) => T.Settlements.items[i].list.filter(o => o.model).map(o => ({ id: n.id, key: o.model.key, x: o.x, y: o.y - o.sink * o.size, z: o.z, s: o.size * o.fit, yaw: o.yaw, tilt: o.tilt || 0, roll: o.roll || 0 }))); });
  const pts = items.flatMap(o => { const c = Math.cos(o.yaw), s = Math.sin(o.yaw); return load(o.key).map(v => [o.x + (c * v[0] + s * v[2]) * o.s, o.z + (-s * v[0] + c * v[2]) * o.s, o.y + (v[1] + v[0] * o.tilt + v[2] * o.roll) * o.s]); });
  const gap = await pg.evaluate(P => P.map(([x, z, y]) => y - window.__T.game.world.groundAt(x, z)), pts); await br.close();
  let k = 0; const bad = [], kinds = {}; for (const o of items) { const n = load(o.key).length, g = Math.max(...gap.slice(k, k + n)); k += n; if (g > 1.5) { bad.push([+g.toFixed(2), o.id, o.key, +(g / o.s).toFixed(2)]); const q = o.key.replace(/_.$/, ''); kinds[q] = Math.max(kinds[q] || 0, +(g / o.s).toFixed(2)); } }
  bad.sort((a, b) => b[0] - a[0]); console.log(`schwebend: ${bad.length} von ${items.length}`, V ? kinds : ''); for (const b of bad.slice(0, V ? 40 : 10)) console.log('  ', ...b); process.exitCode = bad.length ? 1 : 0;
})();
