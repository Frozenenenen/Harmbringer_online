// Detailstufen der Figuren: Hat jede Stufe (mittel, fern; die feinste bleibt lokal) höchstens so viele Dreiecke wie erlaubt? Aufruf: node tools/test/lod.js
const fs = require('fs'), path = require('path'), DIR = path.join(__dirname, '..', '..', 'data', 'pewter'), MAX = [10000, 8000], MOUNTED = [12500, 8500], LEAVES = { 'heidekoenigin.js': [11500, 11500], 'moorgeist.js': [18000, 18000] };      // riders and the dragon: more to show; hundreds of loose leaves cannot be reduced further
let bad = 0; const window = {}; const note = t => { bad++; console.log('  ' + t); };
for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.js'))) {
  new Function('window', fs.readFileSync(path.join(DIR, f), 'utf8'))(window); const d = window.HARMBRINGER_PEWTER[f.slice(0, -3)], lod = d.lod || [d];
  const tris = lod.map(b => { const g = Buffer.from(b, 'base64'), j = JSON.parse(g.subarray(20, 20 + g.readUInt32LE(12))); return j.meshes.reduce((s, m) => s + m.primitives.reduce((a, p) => a + j.accessors[p.indices].count / 3, 0), 0); });
  const max = LEAVES[f] || (/"vbeinR"/.test(Buffer.from(lod[0], 'base64').subarray(0, 9000).toString('latin1')) ? MOUNTED : MAX);
  if (d.lod) { console.log(f, tris.join(' / '), 'Dreiecke ab Kameraabstand', d.at.join(' / ')); tris.forEach((n, i) => n > max[i] && note(`${f} Stufe ${i}: ${n} Dreiecke, erlaubt ${max[i]}`)); if (lod.length !== 2 || d.at.length !== 2 || d.at[0] !== 0 || !(d.from < d.at[1])) note(f + ': Stufen unvollständig oder feinste Stufe nicht ausgelagert (tools/add_figures.py)'); }
  else if (tris[0] > 8000) note(`${f}: ${tris[0]} Dreiecke ohne Detailstufen`);
}
console.log(bad, 'Mängel'); process.exit(bad ? 1 : 0);
