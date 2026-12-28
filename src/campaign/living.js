// How the living fight and keep watch (data: living), with the chosen afflictions laid over it.
// There are no levels of difficulty: who wants it harder takes afflictions (glory.js).
const LIVING = () => Affliction.over(DATA.living);
const Relief = {
  // Some rounds after the bell, relief from the next village arrives at the far edge of the field.
  check(b) {
    const D = LIVING();
    if (!D.watch.relief || !b.bell || b.relieved || b.node.encounter) return;
    if (b.reliefAt === undefined) { b.reliefAt = b.round + D.watch.relief; Battle.log(`Die Glocke ruft Hilfe herbei: Entsatz trifft in ${D.watch.relief} Runden ein.`, 'hit'); return; }
    if (b.round < b.reliefAt) return;
    b.relieved = true;
    const f = b.field, pl = Battle.alive('player'); if (!pl.length) return;
    const counts = {}; for (const t of Campaign.garrisonFor(b.node)) if (DATA.units[t].rank !== 'UNIQUE' && DATA.units[t].rank !== 'MACHINE') counts[t] = (counts[t] || 0) + 1;
    const top = Object.entries(counts).sort((x, y) => y[1] - x[1])[0]; if (!top) return;
    // Far from the undead, at the rim of the field.
    const near = t => Math.min(...pl.map(p => hexDistance(t.q, t.r, p.q, p.r)));
    const tile = f.tiles.filter(t => t && !t.unit && t.building === null && f.walkable(t) && !f.isWater(t) && hexDistance(t.q, t.r, f.cq, f.cr) >= f.size / 2 - 3).sort((x, y) => near(y) - near(x))[0];
    if (!tile) return;
    const k = Math.max(2, Math.round(top[1] * D.watch.reliefShare));
    const st = Battle.makeStack(top[0], 'enemy', b.node.faction, Array(k).fill(DATA.units[top[0]].hp));
    if (b.doctrine) Doctrine.applyTo(st, b.doctrine, b.node.faction);
    Abilities.init(st); st.summoned = true; st.nextTick = (b.lastTick || 0) + turnTicks(st.def);
    b.units.push(st); Battle.putUnit(st, tile); BattleView.createUnit(st); game.tokensShown = null;
    Battle.log(`Entsatz! ${k}× ${st.def.name} erreichen das Feld.`, 'hit'); UI.toast('Entsatz trifft ein!', 4, false); Sfx.horn(); UI.updateBattle();
  }
};

