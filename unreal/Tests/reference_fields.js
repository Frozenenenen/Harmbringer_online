// Writes what the browser version makes of every battlefield, for comparison with the C++ core (Tests/run.sh).
const { open } = require('../Tools/browser'), fs = require('fs');
(async () => {
  const { br, pg, errs, quiet } = await open(); await quiet();
  const text = await pg.evaluate(() => {
    const T = window.__T, { game, DATA, Battlefield, Pathfinding, Combat, Affliction, hexDistance } = T, out = [], n6 = x => Math.round(x * 1e6), bit = x => x ? 1 : 0, E = T.EDGE_NAMES ? Object.keys(T.EDGE_NAMES) : [];
    const unit = (id, type, side, t, hp) => { const def = DATA.units[type], u = { id, type, def, side, faction: '', hp: hp || def.hp * 3, q: t.q, r: t.r, alive: true, reload: 0, status: {} }; t.unit = u; return u; };
    const types = ['skelett', 'geist', 'knochendrache', 'wasserleiche', 'fleischriese', 'bogner', 'priester', 'armbrust'].filter(t => DATA.units[t]);
    const dump = (node, tag) => {
      const f = new Battlefield(node); out.push(`# ${node.id} ${tag} ${f.size}`);
      for (const t of f.tiles) out.push(!t ? '-' : [T.FLOOR_INDEX[t.floor], t.level, n6(t.y), t.edges.map(e => E.indexOf(e)).join(''), t.building ?? -1, [t.solid, t.low, t.walkway, t.tower, t.stair, t.gate].map(bit).join('')].join(' '));
      for (const b of f.buildings) out.push(`b ${b.key} ${b.tiles.length} ${b.doors.length} ${n6(b.look || 0)}`);
      for (const p of f.props) out.push(`p ${p.kind} ${p.tiles.length} ${[p.x, p.y, p.z, p.size, p.look, p.yaw].map(n6).join(' ')}`);
      const info = f.edgeInfo ? [...f.edgeInfo.entries()].map(([k, v]) => [...k.split('|').map(Number), v.kind, v.hp]).sort((a, b) => a[0] - b[0] || a[1] - b[1]) : []; for (const i of info) out.push('e ' + i.join(' '));
      // Ways and attacks: every type starts on some free tile, others stand around.
      const rng = T.makeRng(f.seed + 5), free = f.tiles.filter(t => t && f.walkable(t) && !f.isWater(t)), spots = [], units = []; if (free.length < 20) return;
      for (let i = 0; i < 16; i++) { const t = free[Math.floor(rng() * free.length)]; if (!t.unit) { spots.push(t); units.push(unit(i, types[i % types.length], i % 3 ? 'player' : 'enemy', t, 1 + Math.floor(rng() * 90))); } }
      for (const u of units) { const s = Pathfinding.reachable(f, u, u.def.move + 3); out.push(`w ${u.type} ${s.tiles.length} ${s.tiles.map(t => f.index(t) + ':' + s.cost.get(f.index(t)) + ':' + (s.prev.get(f.index(t)) ?? -1)).join(' ')}`); }
      for (const u of units) for (const v of units) { const from = f.get(u.q, u.r), c = Combat.canAttack(f, u, from, v), l = Combat.lineOfSight(f, from, f.get(v.q, v.r)), near = v.alive && u !== v;
        out.push(`a ${bit(c.ok)}${bit(c.cover)}${bit(c.window)} ${bit(l.clear)}${bit(l.cover)} ${near ? Combat.expected(f, u, from, v, !!c.cover) : 0}`); }
    };
    const old = game.campaign; game.campaign = { afflictions: [] }; for (const n of DATA.nodes) dump(n, 'normal');
    for (let i = 0; i < 40; i++) dump({ id: 'hinterhalt_' + i, encounter: true, size: 16, q: 300 + i * 37, r: 500 + (i * 53) % 700, type: 'ENCOUNTER', faction: 'WELFEN' }, 'encounter');
    game.campaign = { afflictions: ['hallowed'] }; for (const n of DATA.nodes) if (n.type !== 'MYTHIC') dump(n, 'hallowed');
    game.campaign = old;
    return out.join('\n') + '\n';
  });
  fs.writeFileSync(process.argv[2], text); await br.close(); if (errs.length) { console.log(errs); process.exit(1); }
})();
