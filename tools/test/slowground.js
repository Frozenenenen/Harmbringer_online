// Wie viel Fläche bremst auf den Kampffeldern? Anteil je Bodenart über alle Orte und Hinterhalte.
// Aufruf: NODE_PATH=$(npm root -g) node tools/test/slowground.js
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..', '..');
(async () => {
  const br = await chromium.launch(), pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.route('https://cdn.jsdelivr.net/**', r => { const u = r.request().url(); r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(__dirname, u.includes('CSS2D') ? 'css2d.js' : u.includes('GLTFLoader') ? 'gltf.js' : 'three.js'), 'utf8') }); });
  await pg.route('**/index.html', r => { let h = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8').replace(/,\s*"integrity": \{[^}]*\}/, ''); const i = h.lastIndexOf('</script>');
    r.fulfill({ contentType: 'text/html', body: h.slice(0, i) + '\nwindow.__T = { Battlefield, DATA, NODE_BY_ID, game };\n' + h.slice(i) }); });
  await pg.goto('file://' + REPO + '/index.html'); await pg.waitForTimeout(5000);
  const r = await pg.evaluate(() => { const { Battlefield, DATA, NODE_BY_ID } = window.__T, F = DATA.floorTypes, sum = {}, rows = [];
    for (const n of Object.values(NODE_BY_ID)) { if (!n.size) continue; const f = new Battlefield(n); let slow = 0, dry = 0, N = 0, blocked = 0, big = 0; const seen = new Set();
      const isSlow = t => t && F[t.floor].moveCost > 1;
      for (const t of f.tiles) { if (!t) continue; N++; sum[t.floor] = (sum[t.floor] || 0) + 1; if (F[t.floor].moveCost === null) blocked++; if (isSlow(t)) { slow++; if (!F[t.floor].water) dry++; } }
      for (const t of f.tiles) { if (!isSlow(t) || seen.has(t)) continue; const st = [t]; seen.add(t); let c = 0; while (st.length) { const x = st.pop(); c++; for (let d = 0; d < 6; d++) { const m = f.neighborTile(x, d); if (isSlow(m) && !seen.has(m)) { seen.add(m); st.push(m); } } } big = Math.max(big, c); }
      rows.push({ id: n.id, slow: slow / N, dry: dry / N, blocked: blocked / N, big }); }
    const tot = Object.values(sum).reduce((a, b) => a + b, 0), q = (k, p) => { const a = rows.map(r => r[k]).sort((x, y) => x - y); return +a[Math.floor(a.length * p)].toFixed(2); };
    return { orte: rows.length, bremst: { mittel: +(rows.reduce((a, r) => a + r.slow, 0) / rows.length).toFixed(3), median: q('slow', .5), p90: q('slow', .9) }, ohneWasser: +(rows.reduce((a, r) => a + r.dry, 0) / rows.length).toFixed(3),
      groessterFleck: { median: q('big', .5), p90: q('big', .9) }, boden: Object.fromEntries(Object.entries(sum).map(([k, v]) => [k + ' (' + F[k].moveCost + ')', (100 * v / tot).toFixed(1) + ' %'])), schlimmste: rows.sort((a, b) => b.slow - a.slow).slice(0, 12).map(r => r.id + ' ' + Math.round(100 * r.slow) + '%') }; });
  console.log(JSON.stringify(r, null, 1)); console.log('errs', errs); await br.close();
})();
