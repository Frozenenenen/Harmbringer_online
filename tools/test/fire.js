// Feuer im Kampf (Kevin, 30.12.2026): Anzünden nur neben einer Flamme, Heu/Holz/Karren/Fachwerkhaus brennen,
// Schaden, Ausbreitung, Asche, Rauch nimmt die Sicht, Wachen kommen nachsehen, Schwache fliehen.
// Aufruf: NODE_PATH=$(npm root -g) node tools/test/fire.js
const { open } = require('./harness');
(async () => {
  const { br, pg, errs, quiet } = await open({}); await quiet();
  await pg.evaluate(() => { const T = window.__T; T.Story.on = T.Story.gain = T.Story.beforeBattle = async () => {}; });
  const res = await pg.evaluate(async () => {
    const T = window.__T, { Battle, DATA, NODE_BY_ID, game, Fire, Abilities, Combat } = T, D = DATA.units, fehler = [], out = {};
    T.startGame(T.Campaign.create()); const c = game.campaign, mk = o => [{ type: 'lich', hp: 60 }, ...Object.entries(o).flatMap(([t, n]) => Array(n).fill(0).map(() => ({ type: t, hp: D[t].hp })))];
    const fight = async (node, hour) => { window.__forceArrival = 'SURPRISE'; c.hour = hour; c.army = mk({ ghul: 6, skelett: 4 }); c.nodeId = node; await Battle.start(NODE_BY_ID[node]); return game.battle; };
    const put = (b, u, t) => { b.field.get(u.q, u.r).unit = null; u.q = t.q; u.r = t.r; t.unit = u; };
    // A village with hay: find a burnable thing and a free tile beside it.
    let b = null, prop = null, spot = null;
    for (const n of ['undeloh', 'wilsede', 'egestorf', 'bispingen', 'hanstedt', 'soltau', 'amelinghausen']) {
      if (!NODE_BY_ID[n]) continue; b = await fight(n, 12); const f = b.field;
      prop = f.props.find(p => DATA.units && ['heuhaufen', 'holzstapel', 'karren'].includes(p.kind));
      if (prop) spot = f.tilesWithin(prop.tiles[0].q, prop.tiles[0].r, 1).find(t => !t.solid && !t.unit && f.walkable(t) && t.building === null);
      if (prop && spot) { out.ort = n; break; } T.Battle.exit(); b = null;
    }
    if (!b) return { out, fehler: ['kein Ort mit Heu, Holz oder Karren gefunden'] };
    const f = b.field, g = b.units.find(u => u.side === 'player' && u.type === 'ghul'); put(b, g, spot); g.hasAttacked = false;
    // By day without a flame: nothing to light from.
    b.torchesDown = [];
    if (Abilities.actives(g).some(([id]) => id === 'Ignite')) fehler.push('Anzünden ohne Flamme möglich');
    // A dropped torch next to him: now he may.
    b.torchesDown.push({ q: spot.q, r: spot.r, h: 0.3 });
    const act = Abilities.actives(g).find(([id]) => id === 'Ignite'); out.anzuenden = !!act;
    if (!act) fehler.push('neben einer Flamme fehlt „Anzünden“');
    const tiles = Abilities.validTiles(g, 'Ignite'); if (!tiles.includes(prop.tiles[0]) && !tiles.some(t => prop.tiles.includes(t))) fehler.push('Ziel fehlt bei Anzünden');
    const ghost = b.units.find(u => u.side === 'player' && u.def.spectral); if (ghost && Fire.canIgnite(ghost)) fehler.push('Geister können anzünden');
    await Abilities.use(g, 'Ignite', tiles.find(t => prop.tiles.includes(t)));
    out.brennt = b.fire.size; if (!b.fire.size) fehler.push('nichts brennt nach Anzünden');
    if (!g.hasAttacked) fehler.push('Anzünden verbraucht den Angriff nicht');
    // Smoke: no sight through the burning tile.
    const t0 = prop.tiles[0], far = f.tilesWithin(t0.q, t0.r, 2).find(t => T.hexDistance(t.q, t.r, spot.q, spot.r) === 2 && T.hexLine(spot.q, spot.r, t.q, t.r).some(([q, r]) => q === t0.q && r === t0.r) && T.hexDistance(t.q, t.r, t0.q, t0.r) === 1);
    if (far && Combat.lineOfSight(f, spot, far).clear) fehler.push('Sicht geht durch den Rauch');
    // Rounds: the ghouls beside it get hurt, then it burns down and frees its tiles.
    const hp0 = g.hp; Fire.roundEnd(); out.schaden = hp0 - g.hp; if (!(g.hp < hp0)) fehler.push('kein Feuerschaden neben dem Brand');
    for (let i = 0; i < 5; i++) Fire.roundEnd();
    if (b.fire.has('p' + f.props.indexOf(prop))) fehler.push('brennt nach 6 Runden noch');
    if (prop.tiles.some(t => t.solid)) fehler.push('Asche sperrt noch Felder');
    out.verbrannt = b.burnt.size;
    // The weak flee: a cannon-fodder foe next to a new fire.
    const prop2 = f.props.find(p => p !== prop && ['heuhaufen', 'holzstapel', 'karren', 'bienenkoerbe'].includes(p.kind) && !b.burnt.has('p' + f.props.indexOf(p)));
    const weak = b.units.find(u => u.side === 'enemy' && u.alive && u.def.rank === 'CANNON_FODDER');
    if (prop2 && weak) {
      Fire.ignite(Fire.thing(prop2.tiles[0]), null); const near = f.tilesWithin(prop2.tiles[0].q, prop2.tiles[0].r, 1).find(t => !t.solid && !t.unit && f.walkable(t) && t.building === null);
      if (near) { put(b, weak, near); const reach = T.Pathfinding.reachable(f, weak); const fled = await Fire.flee(weak, reach); out.flucht = fled; if (!fled || Fire.near(weak.q, weak.r)) fehler.push('Schwache fliehen nicht vor dem Feuer'); }
    }
    // A timber house burns out and stays open.
    const hi = f.buildings.findIndex(B => B.tiles && DATA.buildings[B.key] && DATA.buildings[B.key].floor === 'WOOD_FLOOR');
    if (hi >= 0) { const B = f.buildings[hi]; Fire.ignite(Fire.thing(B.tiles[0]), null); for (let i = 0; i < 5 && !b.over; i++) Fire.roundEnd(); out.haus = DATA.buildings[B.key].name; if (!B.broken) fehler.push('Haus brennt nicht aus'); }
    // Nobody stays in the heat: a foe in the fire with nobody to strike from outside flees out of it.
    const prop3 = f.props.find(p => Fire.fresh(Fire.thing(p.tiles[0]))), foe = b.units.find(u => u.side === 'enemy' && u.alive && !u.def.flying && u.def.move >= 2);
    if (prop3 && foe) {
      Fire.ignite(Fire.thing(prop3.tiles[0]), null); const nt = f.tilesWithin(prop3.tiles[0].q, prop3.tiles[0].r, 1).find(t => !t.solid && !t.unit && f.walkable(t));
      if (nt) { put(b, foe, nt); foe.alert = 'alarmed'; foe.shouted = true; foe.hasMoved = foe.hasAttacked = false; await T.EnemyAI.takeTurn(foe);
        out.raus = !Fire.near(foe.q, foe.r); if (foe.alive && Fire.near(foe.q, foe.r)) fehler.push('Gegner bleibt im Feuer stehen'); }
    }
    const stone = f.buildings.findIndex(B => B.tiles && DATA.buildings[B.key] && DATA.buildings[B.key].floor === 'STONE_FLOOR'); if (stone >= 0 && Fire.thing(f.buildings[stone].tiles[0])) fehler.push('Steinhaus brennt');
    T.Battle.exit();
    // Fences, barrels or palisades on edges: burn through and leave a gap. Looked for in several places.
    out.kanten = {};
    for (const n of ['soltau', 'celle', 'uelzen', 'bispingen', 'hermannsburg', 'salzhausen', 'egestorf', 'amelinghausen', 'bevensen', 'winsen']) {
      if (!NODE_BY_ID[n] || (out.kanten.edge && out.kanten.palisade)) continue; const b2 = await fight(n, 12), f2 = b2.field;
      for (const kind of ['edge', 'palisade']) {
        if (out.kanten[kind]) continue; let hit = null;
        for (const t of f2.tiles) { if (!t || hit) continue; for (let d = 0; d < 6 && !hit; d++) { const x = Fire.edge(t, d); if (x && x.kind === kind && Fire.fresh(x)) hit = { x, t, d }; } }
        if (!hit) continue; Fire.ignite(hit.x, null); for (let i = 0; i < 4 && !b2.over && b2.fire.has(hit.x.key); i++) Fire.roundEnd();
        out.kanten[kind] = n; if (hit.t.edges[hit.d] !== 'OPEN') fehler.push(`${kind === 'edge' ? 'Deckung' : 'Palisade'} in ${n} brennt nicht durch`);
      }
      T.Battle.exit();
    }
    if (!out.kanten.edge) fehler.push('keine brennbare Deckung gefunden');
    delete window.__forceArrival;
    return { out, fehler };
  });
  console.log(JSON.stringify(res.out)); for (const f of res.fehler) console.log('FEHL ' + f);
  console.log('errs', errs.slice(0, 5)); await br.close(); process.exit(res.fehler.length || errs.length ? 1 : 0);
})();
