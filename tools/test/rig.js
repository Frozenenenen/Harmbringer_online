// Bewegliche Gliedmaßen: Passen Gelenke, Teile und Bewegungen jeder Figur in RIG_UNITS zusammen? Aufruf: node tools/test/rig.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..'), read = f => fs.readFileSync(path.join(R, f), 'utf8');
const { RIG_CLIPS, RIG_UNITS, RIG_PARTS, RIG_CLOTH } = new Function(read('src/battle/rig_clips.js') + ';return { RIG_CLIPS, RIG_UNITS, RIG_PARTS, RIG_CLOTH };')();
let bad = 0; const note = t => { bad++; console.log('  ' + t); };
const OPEN = ['musketier', 'hexenjaeger', 'praedikant', 'hexenrichter', 'aschenhexe', 'galgenmann', 'grenadier', 'pestarzt', 'kommandant', 'kuerassier', 'marodeur', 'mineur'];      // still to be built (1571, 1671)
const BONES = ['hip', 'chest', 'head', 'weapon', 'sling', 'bullet', 'string', 'arrow', 'cape', 'lantern', 'orb', 'aimR', 'aimL', 'body', 'neck', 'tail', 'barrel', 'cord', 'bolt', ...'RL'.split('').flatMap(s => ['leg', 'knee', 'ankle', 'shoulder', 'elbow', 'wrist', 'fore', 'foreKnee', 'hind', 'hindKnee', 'wing', 'arm'].map(b => b + s))];
const channels = (o, where) => { for (const [c, v] of Object.entries(o)) { const [b, a] = c.split('.'); if (!BONES.includes(b) || !/^(x|y|z|px|py|pz|s|k)$/.test(a) || !Number.isFinite(v)) note(`${where}: unbekannter Kanal ${c}`); } };
for (const [n, c] of Object.entries(RIG_CLIPS)) {
  c.keys.forEach(([t, o], i) => { channels(o, n); if (i && t <= c.keys[i - 1][0]) note(`${n}: Zeiten nicht aufsteigend bei ${t}`); });
  if (c.keys[0][0] !== 0 || c.hit > c.keys[c.keys.length - 1][0]) note(`${n}: Anfang oder Treffer außerhalb`);
  const end = c.keys[c.keys.length - 1][1]; if (n !== 'collapse' && Object.entries(end).some(([k, v]) => k !== 'sling.y' || Math.abs(v / (2 * Math.PI) - Math.round(v / (2 * Math.PI))) > 0.001)) note(`${n}: endet nicht in Ruhe`);
}
for (const [u, cfg] of Object.entries(RIG_UNITS)) {
  if (!RIG_CLIPS[cfg.attack] || (cfg.cast && !RIG_CLIPS[cfg.cast])) note(`${u}: Bewegung fehlt`); channels(cfg.run || {}, u);
  if (!fs.existsSync(path.join(R, `data/pewter/${u}.js`))) { if (OPEN.includes(u)) console.log(`  offen: ${u} hat noch keine Figur`); else note(`${u}: Figur fehlt`); continue; }
  const window = {}; new Function('window', read(`data/pewter/${u}.js`))(window); const d = window.HARMBRINGER_PEWTER[u]; let first;
  (d.lod || [d]).forEach((b, i) => {
    const g = Buffer.from(b, 'base64'), j = JSON.parse(g.subarray(20, 20 + g.readUInt32LE(12))), m = j.meshes[0], x = m.extras || {};
    if (!x.teile || !x.gelenke || m.primitives[0].attributes._TEIL === undefined) return note(`${u} Stufe ${i}: keine Teile oder Gelenke`);
    const J = x.gelenke; if (!J.hip && !J.leib) note(`${u}: weder Hüfte noch Leib`);
    if (J.vbeinR) for (const s of 'RL') for (const k of ['vbein', 'vknie', 'hbein', 'hknie']) if (!J[k + s]) note(`${u}: Gelenk ${k + s} fehlt`);
    if (J.hip) for (const s of 'RL') for (const k of ['shoulder', 'elbow', 'wrist', 'leg', 'knee', 'ankle', 'hand']) if (!x.gelenke[k + s]) note(`${u}: Gelenk ${k + s} fehlt`);
    first = first || x.teile.join(); if (x.teile.join() !== first) note(`${u} Stufe ${i}: andere Teile als Stufe 0`);
    for (const [p, bone] of [['Bogen', 'Sehne'], ['Schnur1', 'Geschoss']]) if (x.teile.includes(p) && !x.teile.includes(bone)) note(`${u}: ${bone} fehlt`);
  });
  const loose = ['Gurt', 'Kragen', 'Riemen', 'Koecher', 'Tasche', 'Tascheninhalt', 'Koerper', 'Wurzel'];      // chest or hip, by height; Koerper: one skin with weights of its own
  for (const p of (first || '').split(',').filter(Boolean)) if (!RIG_PARTS[p] && !RIG_PARTS[p.replace(/[RL]$/, '')] && !RIG_CLOTH[p] && !loose.includes(p) && !/^(Pulver|Tier|Binde|Schaedel\d|Rad([RL]\d?|\d)$|[VH]Bein[RL][12]$)/.test(p)) note(`${u}: Teil ${p} unbekannt`);
}
console.log(Object.keys(RIG_UNITS).length, 'Figuren mit Gliedmaßen,', bad, 'Mängel'); process.exit(bad ? 1 : 0);
