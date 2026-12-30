// Unit portraits from the painted figures: opens the real game with three.js r160 (software rendering), puts every figure on the
// stage of the unit book (colours of its faction) and writes data/portraits.js. Needs THREE_DIR (see tools/test/real.js).
// Usage: THREE_DIR=... node tools/render_portraits_painted.js [sheet.jpg]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), REPO = path.join(__dirname, '..'), TD = process.env.THREE_DIR || '/home/claude/mrdoob/three.js', OUT = path.join(REPO, 'data', 'portraits.js');
// A new browser for every ten figures: their textures fill the memory.
const some = async (from, count) => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await br.newPage({ viewport: { width: 1200, height: 800 } }); pg.on('pageerror', e => console.log(e.message));
  await pg.addInitScript(() => { localStorage.setItem('hb_figStyle', 'pewter'); localStorage.setItem('harmbringer_save_v1', JSON.stringify({ era: 1671, ngLevel: 1 })); });
  await pg.route(/^https:/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); if (!m) return r.abort(); r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(TD, m[1].split('?')[0]), 'utf8') }); });
  await pg.route('**/index.html', r => { let h = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8').replace(/,\s*"integrity": \{[^}]*\}/, ''); const i = h.lastIndexOf('</script>'); h = h.slice(0, i) + '\nwindow.__T = { DATA, UnitBook, Figures, FigureStyle, THREE };\n' + h.slice(i); r.fulfill({ contentType: 'text/html', body: h.replace(/function frame\(now\) \{\s*requestAnimationFrame\(frame\);/, 'function frame(now) {') }); });
  await pg.goto('file://' + REPO + '/index.html'); await pg.waitForFunction(() => window.__T, null, { timeout: 90000 }); await pg.waitForTimeout(1000);
  const made = await pg.evaluate(async ([from, count]) => {
    const { DATA, UnitBook: B, Figures, FigureStyle, THREE } = window.__T, S0 = 192, out = {}, cv = document.createElement('canvas'), re = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); re.setSize(S0 * 2, S0 * 2, false);
    const list = Object.keys(DATA.units); if (from >= list.length) return null;
    for (const type of list.slice(from, from + count)) {
      await FigureStyle.load(type, 'pewter'); if (!FigureStyle.pewter[type]) continue;
      const sc = new THREE.Scene(), S = { type, sc, disc: { scale: { set() {} } } }, key = new THREE.DirectionalLight(0xfff0d8, 2.6), rim = new THREE.DirectionalLight(0x9fc0ff, 1.2); key.position.set(3, 4, 5); rim.position.set(-4, 3, -4); sc.add(key, rim, new THREE.HemisphereLight(0xdde6f0, 0x6a5f48, 1.7)); B.place(S);
      const b = S.body; b.position.y = 0; let J = null; b.traverse(o => { if (o.isLOD) o.levels.forEach((l, i) => { l.object.visible = i === 0; }); if (o.isLOD) o.autoUpdate = false; J = J || o.userData.gelenke; });
      const man = J && J.head && !J.vbeinR; b.rotation.y = man ? -0.42 : 0.75; sc.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(b, true), c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()), k = 1 / 1.8; let h = Math.max(size.x, size.y) * 0.54, y = c.y, x = c.x;
      if (man) { const top = (J.head[1] + 0.34) * k, H = J.head[1] * k; h = H * 0.33; y = top - h * 0.92; x = 0; }      // people: head and chest
      const cam = new THREE.OrthographicCamera(-h, h, h, -h, -20, 20); cam.position.set(x, y + 0.12, c.z + 1); cam.lookAt(x, y, c.z); re.render(sc, cam);
      const s = document.createElement('canvas'); s.width = s.height = S0; const g = s.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, S0, S0); out[type] = s.toDataURL('image/webp', 0.82);
    }
    return out;
  }, [from, count]);
  await br.close(); return made;
};
(async () => {
  const made = {}; for (let i = 0; ; i += 10) { const m = await some(i, 10); if (!m) break; Object.assign(made, m); }
  const old = {}; new Function('window', fs.readFileSync(OUT, 'utf8'))(old); const all = { ...old.HARMBRINGER_PORTRAITS, ...made };
  fs.writeFileSync(OUT, '// Unit portraits from the painted figures (tools/render_portraits_painted.js), data URIs for file://.\nwindow.HARMBRINGER_PORTRAITS = {' + Object.entries(all).map(([k, v]) => `"${k}": "${v}"`).join(',\n') + '};\n'); console.log(Object.keys(made).length, 'Bilder,', fs.statSync(OUT).size >> 10, 'KB');
  if (process.argv[2]) { const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1200, height: 800 } }); await pg.setContent('<body style="margin:0;background:#6d6454;width:1200px">' + Object.values(made).map(v => `<img src="${v}" width=100 height=100>`).join('')); await pg.waitForTimeout(500); await pg.screenshot({ path: process.argv[2], type: 'jpeg', quality: 85 }); await br.close(); }
})();
