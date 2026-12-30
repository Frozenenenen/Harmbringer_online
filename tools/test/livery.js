// Wappen und Trachten: Hat jede Fraktion beider Epochen ein Wappen, passen die Teile in LIVERY zu den Figuren, stehen Flaggen
// auf Karte und Kampffeld, wechseln sie mit dem Besitzer? Aufruf: node tools/test/livery.js
const { open, REPO } = require('./harness.js'), fs = require('fs'), path = require('path');
(async () => {
  const { br, pg, errs, quiet } = await open(); await quiet(); let bad = 0; const note = t => { bad++; console.log('  ' + t); };
  const r = await pg.evaluate(async () => {
    const T = window.__T, { DATA, Heraldry, HERALDRY, CHARGES, CHARGE_PATHS, LIVERY, Settlements, game } = T, out = { miss: [], parts: Object.fromEntries(Object.entries(LIVERY).map(([u, p]) => [u, Object.keys(p)])) };
    for (const f of Object.keys(DATA.factions)) if (!Heraldry.of(f)) out.miss.push('Fraktion ohne Wappen: ' + f);
    const era = window.HARMBRINGER_ERAS && window.HARMBRINGER_ERAS[1471]; for (const f of Object.keys((era && era.factions) || {})) if (!HERALDRY[Heraldry.NAMES[f]]) out.miss.push('1471 ohne Wappen: ' + f); for (const k of Object.values((era && era.art) || {})) if (!HERALDRY[k]) out.miss.push('1471 ohne Wappen: ' + k);
    for (const [k, H] of Object.entries(HERALDRY)) { if (H.charge !== 'nettle' && !CHARGES[H.charge]) out.miss.push(k + ': Zeichen fehlt'); const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); Heraldry.draw(g, 64, 64, k, true); const n = g.getImageData(0, 0, 64, 64).data.filter((v, i) => i % 4 === 3 && v > 128).length; if (n < 300 || n > 3400) out.miss.push(`${k}: Zeichen deckt ${n} von 4096 Punkten`); }
    T.startGame(T.Campaign.create()); T.UI.closeModal(); T.Fow.off = true; const c = game.campaign; c.debugNoFog = true; T.WorldView && T.WorldView.refresh && T.WorldView.refresh();
    const id = DATA.nodes.find(n => n.faction === 'HANSE').id; out.before = Settlements.flagOf[id]; c.owners[id] = 'UNDEAD'; T.WorldView.refresh(); out.after = Settlements.flagOf[id]; out.meshes = Settlements.flags.length;
    c.army = [{ type: 'lich', hp: 60 }]; const at = DATA.nodes.find(n => n.faction === 'GUELPHS' && n.type === 'WORLDLY'); c.nodeId = at.id; let flags = 0; const F = Heraldry.flag; Heraldry.flag = function (...a) { flags++; return F.apply(this, a); }; await T.Battle.start(at); out.battle = flags; return out;
  });
  r.miss.forEach(note); if (r.after !== 'UNDEAD') note(`Flagge wechselt nicht mit dem Besitzer: ${r.before} -> ${r.after}`); if (r.meshes < 5) note('zu wenige Flaggen auf der Karte: ' + r.meshes); if (r.battle < 2) note('keine Flaggen auf dem Kampffeld');
  let painted = 0;      // painted bodies: one skin, faction colours by hue (LIVERY_BODY)
  for (const [u, P] of Object.entries(r.parts)) { if (!fs.existsSync(path.join(REPO, `data/pewter/${u}.js`))) { console.log(`  offen: ${u} hat noch keine Figur`); continue; } const window = {}; new Function('window', fs.readFileSync(path.join(REPO, `data/pewter/${u}.js`), 'utf8'))(window); const b = Buffer.from(window.HARMBRINGER_PEWTER[u].lod[0], 'base64'), N = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12))).meshes[0].extras.teile; if (N.includes('Koerper')) { painted++; continue; } for (const p of P) if (!N.includes(p) && !N.includes(p + 'R')) note(`${u}: Teil ${p} gibt es nicht`); }
  console.log(`${r.meshes - 1} Wappen auf der Karte, ${r.battle} Flaggen im Kampf, ${painted} bemalte Figuren mit Fraktionsfarben, ${bad} Mängel`); console.log('errs', errs); await br.close(); process.exit(bad || errs.length ? 1 : 0);
})();
