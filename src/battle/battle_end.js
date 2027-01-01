// Battle, part 5: fallen leaders, withdrawal, retreat and the result of a battle.
Object.assign(Battle, {
  // A commander fell: stacks over the command budget lose their leadership (the last ones first).
  checkLeaderless(fallen) {
    const b = game.battle, alive = this.alive('player');
    const budget = (b.expedition ? EXPEDITION.commandLimit : Campaign.commandLimit());
    let used = alive.reduce((s, x) => s + Math.max(0, x.def.commandPoints || 0) * stackCount(x), 0)
      - alive.reduce((s, x) => s + Math.max(0, -(x.def.commandPoints || 0)) * stackCount(x), 0) * (b.expedition ? 0 : 1);
    const lost = [];
    for (const x of [...alive].reverse()) {
      if (used <= budget) break;
      if (x.type === 'lich' || (x.def.commandPoints || 0) <= 0 || x.status.LEADERLESS) continue;
      x.status.LEADERLESS = { turns: 999, value: 2 }; BattleView.updateHp(x); lost.push(x.def.name);
      used -= x.def.commandPoints * stackCount(x);
    }
    if (lost.length) this.log(`${fallen.def.name} ist gefallen – führerlos: ${lost.join(', ')} (−2 Initiative, kein Konter, Zerfall).`, 'hit');
  },
  // Living player stacks back to campaign units; `loss` share of each stack (not Lich or commanders)
  // stays behind. Remembers how many of each stack got away (b.kept, for the losses list).
  // A leader of the undead fell: remember him (he rises after the battle if any undead survive) and
  // put out his aura unless another living leader carries the same one.
  leaderDown(u) {
    const b = game.battle;
    if (risesAgain(u)) (b.fallenLeaders = b.fallenLeaders || []).push({ type: u.type, n: Math.max(1, u.startCount || 1) });
    const key = u.def.aura;
    if (!key || !AURAS[key] || !(b.auras || []).includes(key)) return;
    if (this.alive('player').some(x => x !== u && x.def.aura === key)) return;
    for (const [k, v] of Object.entries(AURAS[key].fx)) b.fx[k] = (b.fx[k] || 0) - v;
    b.auras = b.auras.filter(a => a !== key);
    this.log(`Die Aura ${AURAS[key].name} erlischt mit ${u.type === 'lich' ? 'dem Lich' : u.def.name}.`, 'hit');
  },
  // Fallen leaders stand up again with half of their life when the battle is over and at least one
  // of their undead is left (victory or retreat). Returns campaign entries for the army.
  risen(left) {
    const b = game.battle, list = (b.fallenLeaders || []).filter(f => f.type !== 'lich' || !Affliction.on('brittle') || b.node.finale);
    if (!list.length || !left.length) return [];
    return list.flatMap(f => Array.from({ length: f.n }, () => ({ type: f.type, hp: Math.max(1, Math.round(DATA.units[f.type].hp * 0.5)) })));
  },
  risenText(list) {
    if (!list.length) return '';
    const names = [...new Set(list.map(x => x.type === 'lich' ? 'der Lich' : DATA.units[x.type].name))];
    return `<p class="good"><b>Wieder auferstanden:</b> ${esc(names.join(', '))} ${list.length > 1 ? 'erheben' : 'erhebt'} sich nach dem Kampf mit halben Lebenspunkten.</p>`;
  },
  survivors(loss) {
    const b = game.battle; b.kept = new Map();
    return this.alive('player').flatMap(u => {
      if (u.type === 'lich') { b.kept.set(u, 1); return [{ type: 'lich', hp: this.lichCampaignHp(u) }]; }
      const n0 = stackCount(u), lost = COMMANDER_TYPES.includes(u.type) || u.type === b.leader ? 0 : Math.round(n0 * loss), n = n0 - lost;
      b.kept.set(u, n);
      if (n <= 0) return [];
      // The wounded front creature is the one that stays behind first.
      const baseHp = DATA.units[u.type].hp, back = x => Math.max(1, Math.round(x / u.def.hp * baseHp));
      const top = lost ? u.def.hp : u.hp - (n0 - 1) * u.def.hp;
      return Array.from({ length: n }, (_, i) => ({ type: u.type, hp: back(i < n - 1 ? u.def.hp : top) }));
    });
  },
  // At the start: explain the problem and offer the lossless withdrawal right there.
  offerWithdraw(title, text) {
    const b = game.battle;
    if (b.node.encounter) return;
    setTimeout(() => { if (game.battle !== b || b.over || b.contact) return;
      UI.modal(`${/Mauer|Stadt/.test(title) ? Art.banner('belagerung') : ''}<h2>${esc(title)}</h2><p>${esc(text)}</p><p class="small">Jetzt abziehen kostet nichts: Die ganze Armee verlässt das Feld und bleibt vor ${esc(b.node.name)} stehen. Sobald gekämpft wurde, kostet ein Rückzug ein Viertel der Truppen.</p>`,
        [{ label: 'Abziehen (ohne Verluste)', primary: true, action: () => this.finish('withdraw') }, { label: 'Weiterkämpfen', action: () => {} }]); }, 900);
  },
  // Enemies that no player unit can ever reach or shoot (water, cliffs), ignoring other units.
  unreachableEnemies() {
    const b = game.battle, f = b.field, en = b.units.filter(u => u.side === 'enemy' && u.alive);
    // Gates and palisades can be broken by anybody, walls by siege units: count them as passable.
    const siege = b.units.some(u => u.side === 'player' && u.alive && isSiege(u));
    f.passBreakable = info => info.kind === 'gate' || info.kind === 'palisade' || siege;
    let reach;
    try { reach = b.units.filter(u => u.side === 'player' && u.alive).map(u => ({ u, tiles: [...Pathfinding.search(f, u, 9999, true).cost.keys()].map(i => f.tiles[i]) })); }
    finally { f.passBreakable = null; }
    return en.filter(e => !reach.some(({ u, tiles }) => tiles.some(t => hexDistance(t.q, t.r, e.q, e.r) <= Math.max(1, u.def.range))));
  },
  // Withdrawal without losses: before any blow was struck, or when no enemy can be reached at all.
  canWithdraw() {
    const b = game.battle; if (!b || b.over || b.node.encounter) return false;
    if (!b.contact) return true;
    const en = b.units.filter(u => u.side === 'enemy' && u.alive);
    return en.length > 0 && this.unreachableEnemies().length === en.length;
  },
  retreat() {
    const b = game.battle;
    if (!b || b.over || b.retreatPending) return;
    if (this.canWithdraw()) {
      UI.modal(`<h2>Abziehen?</h2><p>${b.contact ? 'Kein Gegner ist erreichbar.' : 'Noch wurde kein Schlag geführt.'} Die ganze Armee zieht geordnet ab und bleibt vor ${esc(b.node.name)} stehen. Keine Verluste, keine Beute; die Zeit des Kampfes vergeht.</p>`,
        [{ label: 'Abziehen', primary: true, action: () => this.finish('withdraw') }, { label: 'Weiterkämpfen', action: () => {} }]);
      return;
    }
    b.retreatPending = true;
    this.log(b.leaderFallen ? 'Rückzug befohlen. Er gelingt zu Beginn des nächsten eigenen Zugs.' : 'Rückzug befohlen. Er gelingt zu Beginn des nächsten Zugs des Lichs.', 'hit');
    UI.toast(b.leaderFallen ? 'Rückzug befohlen – zu Beginn des nächsten eigenen Zugs.' : 'Rückzug befohlen – zu Beginn des nächsten Lich-Zugs.');
  },
  // Battle ends: victory, defeat or retreat. Updates the campaign and shows a summary.
  finish(result) {
    const b = game.battle, c = game.campaign, node = b.node;
    if (b.over) return;
    b.over = true;
    c.battles++;
    if (result === 'victory' || result === 'defeat') Sfx.fanfare(result === 'victory');
    UI.news(`${result === 'victory' ? 'Sieg' : result === 'retreat' ? 'Rückzug' : result === 'withdraw' ? 'Abzug' : 'Niederlage'}: ${node.name}${node.encounter ? ' (unterwegs)' : ''} nach ${b.round} ${b.round === 1 ? 'Runde' : 'Runden'}.`, 'battle');
    let html = '', endNow = false;
    if (b.bell && !node.encounter && c.threat[node.faction] !== undefined) c.threat[node.faction] = Math.min(100, c.threat[node.faction] + STEALTH.bellThreat);
    // Coop: the guest's army fights for the guest's stores (loot goes to him).
    const coopLoot = Coop.role !== 'guest' && b.expedition && b.expedition.id === 'coop' && c.coop;
    const swapRes = () => { if (coopLoot) { const t = c.resources; c.resources = c.coop.res; c.coop.res = t; } };
    swapRes();
    // Time scale: a round lasts BATTLE_HOURS_PER_ROUND hours (time of day turns every 3 rounds = 6 h).
    const hours = b.round * BATTLE_HOURS_PER_ROUND, battleDays = Math.floor(hours / 24);
    if (result === 'victory') {
      const fx = Campaign.effects(), { loot, plundered } = this.victoryLoot(b, c, node, fx), recycled = this.recycleFallen(b, loot);
      const won = this.conquer(b, c, node, loot, plundered), pantheonText = this.regionHtml(c, node, plundered, won), ancestorText = this.ancestorHtml(b, c, node), found = this.specialHtml(c, node);
      const { healed, healShare } = this.healSurvivors(b, c, fx);
      html = this.victoryHtml(b, node, { loot, recycled, healed, healShare, found, ancestorText, pantheonText });
      if (loot.knowledge > 0) html += Knowledge.victoryHtml(loot.knowledge);      // what knowledge is for, plainly
      // Show the end screen only once (the campaign may go on afterwards).
      if (node.finale && !c.won) { c.won = true; c.endingOpen = true; endNow = true; }
      // Fallen leaders stand up again (at least one undead is left after a victory).
      const risen = this.risen(c.army);
      if (risen.length) { c.army = [...risen, ...c.army]; html += this.risenText(risen); }
    } else html = this.leaveField(result, b, c, node);
    html += Affliction.leaveBehind(b, c);
    if (c.march && result !== 'victory' && result !== 'withdraw') c.march.legs = c.march.legs.filter(l => l.id !== (b.expedition ? b.expedition.id : 'lich'));
    if (b.expedition) {
      // Write the result back to the expedition and restore the Lich army.
      const e = b.expedition, sv = this.saved;
      e.army = c.army;
      if ((result === 'victory' || result === 'withdraw') && !node.encounter) e.nodeId = node.id;
      c.army = sv.army; c.nodeId = sv.nodeId; c.prevNodeId = sv.prevNodeId; c.travel = sv.travel;
      if (!e.army.length) { c.expeditions = Expeditions.list().filter(x => x !== e); if (UI.activeArmy === e.id) UI.activeArmy = 'lich'; }
      this.saved = null;
    }
    html += Deeds.html(b, Deeds.record(b)) + this.lossesHtml(b, result);
    html += Unlock.check();      // barrow parts that open with this battle (unlock.js)
    swapRes();
    Campaign.advanceHours(hours);
    html += `<p class="small">Der Kampf dauerte ${b.round} ${b.round === 1 ? 'Runde' : 'Runden'} (etwa ${hours} Stunden). Jetzt: ${Campaign.clockString(c.dayCount, Campaign.hour())}.</p>`;
    Campaign.healAtPhylactery();
    Glory.check();
    SaveGame.save();
    setTimeout(() => {
      UI.modal((html.startsWith('<div class="mPic"') ? '' : Art.banner(result === 'victory' ? 'sieg' : result === 'defeat' && !b.expedition ? 'niederlage' : 'rueckzug')) + html, [{ label: 'Weiter', primary: true, action: () => { this.exit(); if (endNow) UI.showEnd(); else if (c.travel) resumeTravel(); else if (c.march) Expeditions.go(true); } }]);
    }, 700);
  },
  // Back to the world map.
  exit() {
    const coopRounds = Coop.inBattle && game.battle ? game.battle.round : null;
    const tr = game.view.tiles;
    const root = game.view.battleRoot;
    while (root.children.length) removeWithLabels(root.children[0]);
    game.battle = null;
    Weather.reset();
    tr.floorOverride = null; tr.heightOverride = null; tr.dimOutside = null; tr.locked = false;
    game.view.cam.setMapBounds();
    const n = Campaign.armyNode();
    game.view.cam.lookAtTile(n.q, n.r);
    const cam = game.view.cam, old = cam.before;
    if (old) { cam.distance = old.distance; cam.yaw = old.yaw; cam.pitch = old.pitch; } else cam.distance = cam.wish('world') || CAM.startZoom;
    tr.update(n.q, n.r, true);
    WorldView.setVisible(true);
    WorldView.placeArmy();
    WorldView.refresh();
    game.mode = 'world';
    UI.enterWorld();
    UI.selectNode(n.id);
    if (coopRounds !== null) Coop.battleDone(coopRounds);
  },
});
