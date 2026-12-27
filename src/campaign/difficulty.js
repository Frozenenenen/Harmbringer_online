// Difficulty (data: difficulty). "normal" is the reference; "easy" switches mechanics off and lets
// the living fight carelessly, "hard" adds mechanics (relief after the bell, focus fire, archers
// who fall back, guards who all shout at once). Read through DIFF() everywhere.
const DIFF = () => Affliction.over(DATA.difficulty[(game.campaign && game.campaign.difficulty) || 'normal'] || DATA.difficulty.normal);
const Difficulty = {
  key() { return (game.campaign && DATA.difficulty[game.campaign.difficulty]) ? game.campaign.difficulty : 'normal'; },
  // Choose for a campaign; fresh = a new game (start stores follow the level).
  set(key, fresh) {
    const c = game.campaign; if (!c || !DATA.difficulty[key]) return;
    c.difficulty = key;
    if (fresh) Glory.begin(c);
    Glory.noteDifficulty(c, key);
    if (fresh) for (const k of Object.keys(c.resources)) c.resources[k] = Math.round((ECON.startResources[k] || 0) * (DATA.difficulty[key].startRes || 1));
    SaveGame.save(); UI.updateHeader();
  },
  // The three levels as cards; onPick(key) after the choice. year: a new game in that epoch, with afflictions to choose.
  choose(title, onPick, current, year = 0) {
    const cards = Object.entries(DATA.difficulty).map(([k, d]) => `<button class="diffCard ${k === current ? 'on' : ''}" data-diff="${k}"><b>${esc(d.name)}</b><span>${esc(d.text)}</span></button>`).join('');
    UI.modal(`<h2>${title}</h2><p class="small">Die Stufe ändert nicht nur Werte: Sie bestimmt, wie klug die Lebenden kämpfen und welche Regeln gelten. Sie lässt sich später im Menü ändern (gilt ab dem nächsten Kampf).</p>${year ? Glory.setupHtml(year) : ''}<div class="diffCards">${cards}</div>`,
      current ? [{ label: 'Abbrechen' }] : []);
    if (year) Glory.bindSetup();
    document.querySelectorAll('#modalBody [data-diff]').forEach(b => b.onclick = () => { UI.closeModal(); onPick(b.dataset.diff); });
  },
  // Hard: some rounds after the bell, relief from the next village arrives at the far edge of the field.
  relief(b) {
    const D = DIFF();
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

