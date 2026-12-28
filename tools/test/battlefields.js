// Prüft die Kampffelder aller Orte: Jeder Ort hat Häuser, jedes Haus ist durch seine Tür betretbar, Bäume und Dinge schließen nichts ein,
// die Türen der Modelle sitzen dort, wo die Regeln die Wand öffnen. Dazu: Ebstorf deckt die Karte auf. Aufruf: node tools/test/battlefields.js [-v]
const { open } = require('./harness.js'), V = process.argv.includes('-v');
(async () => {
  const { br, pg, errs, quiet } = await open(); await quiet();
  const r = await pg.evaluate(() => {
    const T = window.__T, { Battlefield, DATA, hexToWorld, Campaign, Fow, game } = T, bad = [], sum = {}, things = {}; T.SaveGame.save = () => {}; T.startGame(Campaign.create());
    const flood = (f, ok) => { const comp = new Map(); let n = 0; for (const s of f.tiles) { if (!ok(s) || comp.has(s)) continue; const q = [s]; comp.set(s, n); for (let h = 0; h < q.length; h++) for (let d = 0; d < 6; d++) { const m = f.neighborTile(q[h], d); if (ok(m) && !comp.has(m) && q[h].edges[d] === 'OPEN' && Math.abs(m.level - q[h].level) < 2) { comp.set(m, n); q.push(m); } } n++; } return comp; };
    for (const node of DATA.nodes) {
      if (node.type === 'PHYLACTERY' || !node.size) continue; const f = new Battlefield(node), houses = f.buildings.filter(b => b.key !== 'walltower'), S = sum[node.type] = sum[node.type] || { orte: 0, haeuser: 0, wenigstens: 99, dinge: 0 };
      S.orte++; S.haeuser += houses.length; S.dinge += f.props.length; S.wenigstens = Math.min(S.wenigstens, houses.length); for (const p of f.props) things[p.name] = (things[p.name] || 0) + 1;
      if (node.type !== 'MYTHIC' && houses.length < 2) bad.push(`${node.id}: nur ${houses.length} Häuser`);
      const free = flood(f, t => t && f.walkable(t)), bare = flood(f, t => t && (f.walkable(t) || (t.prop && T.DATA.floorTypes[t.floor].moveCost !== null)));
      // Two free tiles that were connected before the trees came must still be connected.
      const map = new Map(); for (const [t, c] of free) { const o = bare.get(t); if (map.has(o) && map.get(o) !== c) { bad.push(`${node.id}: Hindernisse trennen Felder (${t.q}, ${t.r})`); break; } map.set(o, c); }
      for (const b of houses) { if (!b.doors.length) continue; const ids = new Set(b.tiles.map(t => free.get(t))); if (ids.size > 1) bad.push(`${node.id}: ${b.name} innen geteilt`); if (!b.doors.some(d => free.get(d.n) === free.get(d.t) && [...free.values()].filter(c => c === free.get(d.n)).length > b.tiles.length)) bad.push(`${node.id}: ${b.name} nicht betretbar`);
        for (const D of b.plan.doors) if (!b.doors.some(d => { const p = hexToWorld(d.t.q, d.t.r); return Math.abs(D.wall === 'E' || D.wall === 'W' ? p.z - D.z : p.x - D.x) < 2.7; })) bad.push(`${node.id}: Tür des Modells von ${b.name} neben der Öffnung`); }
    }
    const known = () => DATA.nodes.filter(n => Campaign.isRevealed(n)).length / DATA.nodes.length; Fow.refresh(); const before = known(); game.campaign.owners.ebstorf = 'UNDEAD'; Fow.refresh(); const after = known(); if (after < 0.6 || before > 0.5) bad.push(`Ebstorf: ${before.toFixed(2)} -> ${after.toFixed(2)} der Orte bekannt`);
    return { bad, sum, things, ebstorf: [before, after].map(x => Math.round(x * 100) + ' %') };
  });
  await br.close(); for (const [k, s] of Object.entries(r.sum)) console.log(`${k}: ${s.orte} Orte, ${(s.haeuser / s.orte).toFixed(1)} Häuser (mindestens ${s.wenigstens}), ${(s.dinge / s.orte).toFixed(0)} Hindernisse`);
  if (V) console.log(r.things); console.log('bekannte Orte vor und nach Ebstorf:', r.ebstorf.join(' -> ')); console.log(r.bad.length + ' Fehler', errs); for (const b of r.bad.slice(0, 25)) console.log('  ', b); process.exitCode = r.bad.length || errs.length ? 1 : 0;
})();
