// Coop: two players on one map, orders of the guest, battles of the guest, merging results.
Object.assign(Coop, {
  // The guest's army: an expedition 'coop' led by a necromancer, with its own stores (c.coop.res).
  // The guest's army: his chosen commander with the same start as the Lich (army and stores).
  hasGuestArmy() { const c = game.campaign; return !!(c.coop && Expeditions.get('coop')); },
  ensureGuestArmy(leader) {
    const c = game.campaign;
    if (this.hasGuestArmy()) return;
    if (!COMMANDER_TYPES.includes(leader)) leader = 'nekromant';
    const r0 = Campaign.create().resources;
    c.coop = { res: { ...r0 }, leader: 'lich', code: this.code };
    const unit = t => ({ type: t, hp: DATA.units[t].hp });
    Expeditions.list().push({ id: 'coop', leader, coop: true, nodeId: PHYLACTERY.id, prevNodeId: null, order: null,
      army: [unit(leader), ...ECON.startArmy.filter(t => t !== 'lich').map(unit)] });
  },
  // Guest: choose the commander (all but the Lich).
  pick() {
    const card = t => { const d = DATA.units[t];
      return `<button class="pickCard" data-pick="${t}">${portraitHtml(t, d)}<b>${esc(d.name)}</b><span class="small">${d.hp} LP · ${d.damage} Schaden · ${d.move} Bewegung${d.range > 1 ? ' · Reichweite ' + d.range : ''}${d.flying ? ' · fliegt' : ''}${d.spectral ? ' · Geist' : ''}</span></button>`; };
    UI.modal(`<h2>Wähle deinen Kommandeur</h2><p class="small">Der Lich gehört deinem Mitspieler. Dein Kommandeur führt ein eigenes Heer (12 Ghule, 8 Skelette) mit denselben Startvorräten wie der Lich. Im Kampf hat er vierfache Lebenspunkte, Seelenschild und eine Leibwache.</p>
      <div class="pickGrid">${COMMANDER_TYPES.map(card).join('')}</div>`, []);
    document.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { UI.closeModal(); this.send({ t: 'cmd', op: 'pick', leader: b.dataset.pick }); UI.toast(`${DATA.units[b.dataset.pick].name} erhebt sich …`, 3, false); });
  },
  // Exchanges the Lich's side and the guest's side of the campaign (its own inverse). The guest always
  // looks at the world through this swap; the host swaps briefly to run a guest's command.
  swapSides(c) {
    const e = (c.expeditions || []).find(x => x.id === 'coop'); if (!e || !c.coop) return false;
    for (const k of ['army', 'nodeId', 'prevNodeId', 'order']) { const t = c[k]; c[k] = e[k]; e[k] = t; }
    { const t = c.resources; c.resources = c.coop.res; c.coop.res = t; }
    { const t = e.leader; e.leader = c.coop.leader || 'lich'; c.coop.leader = t; }
    return true;
  },
  // Host: run a command of the guest on the guest's side.
  exec(m) {
    const c = game.campaign;
    if (game.mode !== 'world') { (this.queue = this.queue || []).push(m); return; }
    if (m.op === 'pick') {
      if (this.hasGuestArmy()) return;
      this.ensureGuestArmy(m.leader); SaveGame.save(); this.push(); UI.renderArmies(); WorldView.placeArmy(); WorldView.refresh();
      UI.toast(`Koop: Dein Mitspieler führt ${DATA.units[Expeditions.get('coop').leader].name}.`, 6, 'world'); return;
    }
    if (m.op === 'go') { Expeditions.go(); return; }
    if (m.op === 'rest') { const h = Math.max(1, Math.min(48, m.hours | 0)); this.actor = 'guest'; try { Campaign.advanceHours(h); } finally { this.actor = null; }
      SaveGame.save(); UI.updateHeader(); WorldView.refresh(); return; }
    const keepOpen = Base.open; Base.open = () => {}; this.swapping = true; this.actor = 'guest';
    if (!this.swapSides(c)) { Base.open = keepOpen; this.swapping = false; return; }
    try {
      if (m.op === 'recruit' && DATA.units[m.type]) { const n = Recruitment.recruitMany(m.type, Math.max(0, Math.min(999, m.n | 0))); if (n) UI.toast(`Mitspieler: ${n}× ${DATA.units[m.type].name} erhoben.`, 3, 'info'); }
      else if (m.op === 'build' && DATA.baseBuildings[m.k]) Base.start(m.k);
      else if (m.op === 'upgrade') Upgrades.buy(m.id);
      else if (m.op === 'order') Expeditions.setOrder('lich', m.target && NODE_BY_ID[m.target] ? NODE_BY_ID[m.target] : null);
    } finally { this.swapSides(c); this.swapping = false; this.actor = null; Base.open = keepOpen; }
    SaveGame.save(); UI.updateHeader(); UI.renderArmies(); UI.renderInfo(); WorldView.placeArmy(); WorldView.refresh();
  },
  // --- Own clocks (stage 3). World time W = the latest of the players' clocks. An action of h hours
  // runs from its player's clock; the part that ends before W costs no world time (it ran alongside).
  now() { const c = game.campaign; return c.dayCount * 24 + Campaign.hour(); },
  active() { return this.role === 'host' && this.connected && !!(game.campaign && game.campaign.coop); },
  clocks() { const c = game.campaign, W = this.now(); return (c.coop.clock = c.coop.clock || { host: W, guest: W }); },
  // Whose action is running: a guest command, the armies of the current march, the battle's side.
  actors() {
    const c = game.campaign;
    if (this.actor) return [this.actor];
    if (game.battle) return [game.battle.expedition && game.battle.expedition.id === 'coop' ? 'guest' : 'host'];
    if (c.march && game.mode === 'travel') { const a = new Set(c.march.legs.filter(l => l.done < l.days).map(l => l.id === 'coop' ? 'guest' : 'host')); if (a.size) return [...a]; }
    return ['host'];
  },
  charge(h) {
    if (!this.active() || h <= 0) return h;
    const W = this.now(), clk = this.clocks();
    let end = W;
    for (const a of this.actors()) { clk[a] = Math.min(clk[a] ?? W, W) + h; end = Math.max(end, clk[a]); }
    return end - W;
  },
  // Hours a player is behind the world (time he can spend without moving it).
  credit(who) { const c = game.campaign; if (!c || !c.coop || !c.coop.clock) return 0; return Math.max(0, c.dayCount * 24 + Campaign.hour() - (c.coop.clock[who] ?? 0)); },
  // --- Battles of the guest (stage 4): fought on the guest's computer, the result goes to the host.
  async guestBattle(node, plan = null) {
    const c = game.campaign;
    if (this.inBattle || game.mode === 'battle') return;
    this.inBattle = true; this.battleBase = JSON.stringify(c);
    // His army fights as an expedition (no Lich); the battle's result ends up in exp.army / exp.nodeId.
    this.guestExp = { id: 'coop', coopSelf: true, leader: c.coop.leader || 'nekromant', army: c.army, nodeId: c.nodeId, prevNodeId: c.prevNodeId, order: null };
    try { await Battle.startBattle(node, this.guestExp, plan); }
    catch (e) { console.error(e); this.inBattle = false; }
    if (game.mode !== 'battle') this.inBattle = false;
  },
  battleDone(rounds) {
    const c = game.campaign, e = this.guestExp;
    this.inBattle = false;
    const after = JSON.parse(JSON.stringify(c));
    after.army = e.army; after.nodeId = e.nodeId; after.prevNodeId = e.prevNodeId;
    this.send({ t: 'result', base: this.battleBase, after: JSON.stringify(after), hours: rounds * BATTLE_HOURS_PER_ROUND });
    this.guestExp = null; this.battleBase = null;
    if (this.pendingSnap) { const j = this.pendingSnap; this.pendingSnap = null; this.applySnap(j); }
  },
  // Host: fold the changes of the guest's battle (before/after, guest's view) into the current world.
  merge(m) {
    const c = game.campaign, base = SaveGame.sanitize(JSON.parse(m.base)), after = SaveGame.sanitize(JSON.parse(m.after));
    if (!base || !after || !c.coop) return;
    const SKIP = new Set(['army', 'nodeId', 'prevNodeId', 'order', 'resources', 'coop', 'expeditions', 'travel', 'march', 'dayCount', 'hour', 'battles', 'news', 'newsUnread', 'debugCommand']);
    const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
    const fold = (host, b, a) => {
      for (const k of new Set([...Object.keys(b || {}), ...Object.keys(a || {})])) {
        const x = a ? a[k] : undefined, y = b ? b[k] : undefined;
        if (same(x, y)) continue;
        if (x === undefined) delete host[k];
        else if (typeof x === 'number' && typeof y === 'number') host[k] = (host[k] || 0) + (x - y);
        else if (Array.isArray(x)) host[k] = Array.isArray(host[k]) ? [...host[k], ...x.filter(v => !host[k].some(h => same(h, v)))] : x;
        else if (x && typeof x === 'object' && y && typeof y === 'object' && host[k] && typeof host[k] === 'object') fold(host[k], y, x);
        else host[k] = x;
      }
    };
    for (const k of Object.keys(after)) {
      if (SKIP.has(k) || same(after[k], base[k])) continue;
      if (c[k] && typeof c[k] === 'object' && !Array.isArray(c[k]) && base[k] && typeof base[k] === 'object') fold(c[k], base[k], after[k]);
      else if (typeof after[k] === 'number' && typeof base[k] === 'number') c[k] = (c[k] || 0) + (after[k] - base[k]);
      else if (Array.isArray(after[k])) fold(c, { [k]: base[k] }, { [k]: after[k] });
      else c[k] = after[k];
    }
    c.news = [...(c.news || []), ...(after.news || []).slice((base.news || []).length)];
    c.battles = (c.battles || 0) + 1;
    // The guest's army and stores.
    const e = Expeditions.get('coop');
    if (e) {
      if (after.army.length) { e.army = after.army; e.nodeId = after.nodeId; e.prevNodeId = after.prevNodeId; }
      else { e.army = [{ type: e.leader, hp: DATA.units[e.leader].hp }]; e.nodeId = PHYLACTERY.id; e.prevNodeId = null; UI.toast('Das Heer deines Mitspielers ist gefallen; sein Anführer erhebt sich im Hügelgrab neu.', 6, 'world'); }
    }
    c.coop.res = after.resources;
    this.actor = 'guest'; try { Campaign.advanceHours(Math.max(0, m.hours | 0)); } finally { this.actor = null; }
    SaveGame.save(); UI.updateHeader(); UI.renderArmies(); UI.renderInfo(); WorldView.placeArmy(); WorldView.refresh(); Blight.refresh && Blight.refresh();
  },
  // Guest: send a command; returns true when the guest is in a coop game (the caller then stops).
  cmd(m) { if (this.role !== 'guest') return false; this.send({ t: 'cmd', ...m }); return true; },
  isGuestArmy(id) { return this.role !== 'guest' && id === 'coop'; },   // also while the guest is away,
});
